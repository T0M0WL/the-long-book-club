import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { generateWithGemini } from './gemini-client.mjs';

const require = createRequire(import.meta.url);
const { buildCatalogIndex, getUkTodayIso } = require('./build-catalog-index.cjs');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const TREND_SIGNALS_PATH = path.join(ROOT_DIR, 'editorial/trend-signals.json');

function loadJsonArray(filePath) {
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, 'utf8').trim();
    return raw ? JSON.parse(raw) : [];
}

function writeGithubOutput(key, value) {
    const outFile = process.env.GITHUB_OUTPUT;
    if (!outFile) return;
    fs.appendFileSync(outFile, `${key}=${value}\n`);
}

async function run() {
    const isDryRun = process.argv.includes('--dry-run');
    const today = getUkTodayIso();
    const catalog = buildCatalogIndex();

    const cutoffDate = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const allSignals = loadJsonArray(TREND_SIGNALS_PATH);
    const recentSignals = allSignals.filter(entry => entry && entry.date && entry.date >= cutoffDate);
    const signalsForPrompt = recentSignals.length > 0 ? recentSignals : allSignals.slice(0, 7);

    const recentLedgerSummary = catalog.ledgerNews
        .slice(0, 20)
        .map(item => `- [${item.publishedDate}] (${item.categoryTag}) ${item.headline} -> ${item.ctaLink}`)
        .join('\n');

    const systemInstruction = `You are the Editorial Director & Content Strategist for The Long Book Club (thelongbookclub.com), a curated magazine for 10+ to 280+ hour audiobooks.
Editorial Philosophy:
- Baseline runtime rule: 10+ hours (or 7-10 hours only if Book 1 of a longer 10+ hour series / huge buzz).
- Prioritize online chatter, BookTok/Reddit buzz, adaptation momentum, and narrator craft over sterile star ratings.
- Weekly cadence alternates between a Curated Collection (8+ books, reusing existing catalog titles + adding new ones) and an in-depth Journal essay (built for Google Discover & SEO, linking internally to collections and books).
- Write in crisp, direct, actionable British English.`;

    const prompt = `Today is ${today} (Week of ${today}).
Review the accumulated trend signals from our Daily Ledger News Scout (including adaptation commissions and rapid-response alerts), our recent 20 Ledger stories, and our live catalog below. Also run targeted Google Searches on what is surging across audiobook communities right now (r/audiobooks, r/audible, r/Fantasy, BookTok, Audible UK/US charts, Spotify Audiobooks, newly commissioned/acquired TV & film book adaptations, newly announced series instalments or credible author/publisher leaks, major awards, literary/historical anniversaries, viral podcast reading waves, and dignified In Memoriam tributes for major authors, narrators, or public figures).

Produce a sharp, scannable **Weekly Editorial Radar** Markdown report with **exactly these four sections**:

## 1. Top 5 Missing 10+ Hour Audiobooks to Add
Rank the 5 highest-opportunity audiobooks, series, or definitive biographies NOT yet in our LIVE BOOK CATALOG below. For each, list:
- **Title & Author** — Narrator · Verified/Approx Runtime (note clearly if runtime still needs Audible UK confirmation)
- **Why Now:** 1–2 sentences on the current buzz, TV/film commission, series announcement, viral podcast/news trigger, or legacy tribute
- **Funnel Fit:** Which existing TLBC Collections and Creator hubs it immediately strengthens

## 2. 2 Curated Collection Pitches
Propose 2 fresh collection themes distinct from all ${catalog.collections.length} existing Curated Collections listed below. For each:
- **Working Title & Hook**
- **Existing Catalog Books Ready to Reuse:** List exact matching titles/slugs already in our LIVE BOOK CATALOG
- **New Books Needed to Hit 8+ Titles:** Suggest 3–5 qualifying 10+ hour additions

## 3. 2 Journal Essay Ideas (Google Discover & Search)
Propose 2 timely, essay-style deep dives sparked by the last fortnight's audiobook, adaptation, series-announcement, or cultural news (not repeating existing Journal essays). For each:
- **Headline & Discover Angle**
- **Core Argument & Listener Psychology** (why marathon listeners care right now)
- **Internal Funnel Links to Weave In** (exact existing /collections/..., /book/..., and /genre/... paths from the catalog below)

## 4. Horizon Watch & Rapid-Response Triggers (Next 4–8 Weeks + Breaking Radar)
Give Thomas a concise early-warning briefing across four quick sub-bullets (omit any bullet with no credible verified news):
- **🎬 New TV & Film Commissions / Casting:** Newly greenlit or acquired book-to-screen projects worth stocking early (distinguish confirmed trade news from credible reports).
- **📚 New Series Announcements & Credible Updates/Leaks:** Newly announced instalments, pre-order listings, cover/narrator reveals, or credible progress updates on major awaited series.
- **🗓️ Upcoming 4–8 Week Calendar Spikes:** Imminent premieres, literary/audio awards (Audie, Booker, Pulitzer, Hugo, Nobel), milestone book/historical anniversaries, or Audible/seasonal sale windows to prep *before* search volume peaks.
- **🕯️ Cultural Moments & Dignified Tribute Alerts:** Any breaking In Memoriam moments (authors, iconic narrators, towering cultural/historical figures) or major viral podcast/world-news reading waves where adding a definitive book/biography or linking an existing hub would serve listeners well.

---
### RECENT TREND SIGNALS (LAST 14 DAYS)
${JSON.stringify(signalsForPrompt, null, 2)}

### RECENT 20 LEDGER DISPATCHES
${recentLedgerSummary}

${catalog.promptCatalog}`;

    console.log(`📡 Generating Weekly Editorial Radar for ${today}...`);
    const result = await generateWithGemini({
        systemInstruction,
        prompt,
        useSearchGrounding: true,
        temperature: 0.5
    });

    const reportLines = [
        `# Weekly Editorial Radar — Week of ${today}`,
        '',
        `_Generated with \`${result.model}\` using ${signalsForPrompt.length} day(s) of logged trend signals + live ${catalog.books.length}-book catalog._`,
        '',
        result.text.trim()
    ];

    if (result.sources.length > 0) {
        reportLines.push('');
        reportLines.push('---');
        reportLines.push('<details>');
        reportLines.push(`<summary>Verified Web Sources (${result.sources.length})</summary>`);
        reportLines.push('');
        result.sources.slice(0, 15).forEach(s => reportLines.push(`- [${s.title}](${s.uri})`));
        reportLines.push('</details>');
    }

    reportLines.push('');
    reportLines.push('---');
    reportLines.push('**Next step:** Pick any book, collection pitch, or Journal angle above and tell Antigravity: *"Let\'s build Pitch #1 from this week\'s Editorial Radar."*');

    const body = `${reportLines.join('\n')}\n`;
    const outPath = process.env.RADAR_BODY_PATH || '/tmp/editorial-radar.md';
    fs.writeFileSync(outPath, body, 'utf8');

    writeGithubOutput('TODAY', today);
    writeGithubOutput('MODEL', result.model);

    console.log(`✅ Editorial Radar written to ${outPath} (${result.model}).`);
    if (isDryRun) {
        console.log('\n--- DRY RUN RADAR PREVIEW ---\n');
        console.log(body);
    }
}

run().catch(err => {
    console.error('❌ Weekly Editorial Radar failed:', err.message || err);
    process.exit(1);
});
