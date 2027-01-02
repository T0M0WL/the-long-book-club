import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { generateWithGemini, extractJsonFromText } from './gemini-client.mjs';

const require = createRequire(import.meta.url);
const { buildCatalogIndex, formatDateString, getUkTodayIso } = require('./build-catalog-index.cjs');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const LEDGER_NEWS_PATH = path.join(ROOT_DIR, 'src/data/ledgerNews.json');
const LEDGER_BACKLOG_PATH = path.join(ROOT_DIR, 'src/data/ledgerBacklog.json');
const LEDGER_DRAFTS_PATH = path.join(ROOT_DIR, 'src/data/ledgerDrafts.json');
const TREND_SIGNALS_PATH = path.join(ROOT_DIR, 'editorial/trend-signals.json');

const ALLOWED_TAGS = new Set([
    'NEW RELEASE',
    'SCREEN ADAPTATION',
    'ADAPTATION WATCH',
    'STAGE & SCREEN',
    'SERIES NEWS',
    'SERIES FINALE',
    'SERIES SPOTLIGHT',
    'UPCOMING FINALE',
    'INDUSTRY SHIFT',
    'AWARDS RESULT',
    'AWARDS WATCH',
    'AUDIO TECH',
    'AUDIO NEWS',
    'CREDIT HACK',
    'IN MEMORIAM',
    'CULTURAL MOMENT',
    'CURATOR SPOTLIGHT'
]);

function normalizeInternalLink(rawHref) {
    const clean = String(rawHref || '').trim();
    if (!clean.startsWith('/')) return clean;
    const [base, hashPart] = clean.split('#');
    const [pathOnly, queryPart] = base.split('?');
    const withSlash = pathOnly.endsWith('/') ? pathOnly : `${pathOnly}/`;
    const querySuffix = queryPart ? `?${queryPart}` : '';
    const hashSuffix = hashPart ? `#${hashPart}` : '';
    return `${withSlash}${querySuffix}${hashSuffix}`;
}

function sanitizeParagraph(paragraph, validUrls, warnings, storyId) {
    // Strip markdown bold/italics (**...** or *...*) while keeping inline links intact
    let cleaned = String(paragraph || '')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/\*([^*]+)\*/g, '$1')
        .replace(/\s+/g, ' ')
        .trim();

    cleaned = cleaned.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
        const trimmedLabel = label.trim();
        const normalized = normalizeInternalLink(href);
        if (!normalized.startsWith('/')) {
            // Keep inline links strictly internal to TLBC funnel
            warnings.push(`[${storyId}] Removed non-internal inline link (${normalized}) from paragraph.`);
            return trimmedLabel;
        }
        const pathOnly = normalized.split('#')[0].split('?')[0];
        if (!validUrls.has(pathOnly)) {
            warnings.push(`[${storyId}] Stripped unverified internal inline link "${normalized}" (kept label "${trimmedLabel}").`);
            return trimmedLabel;
        }
        return `[${trimmedLabel}](${normalized})`;
    });

    return cleaned;
}

function sanitizeCtaLink(rawCtaLink, validUrls, warnings, storyId) {
    const normalized = normalizeInternalLink(rawCtaLink);
    if (normalized.startsWith('/')) {
        const pathOnly = normalized.split('#')[0].split('?')[0];
        if (validUrls.has(pathOnly)) {
            return normalized;
        }
    }
    warnings.push(`[${storyId}] Replaced invalid ctaLink "${rawCtaLink}" with fallback "/long-book-finder/".`);
    return '/long-book-finder/';
}

function slugifyId(raw) {
    return String(raw || '')
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/--+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 72);
}

function isNearDuplicateHeadline(candidateHeadline, existingHeadlines) {
    const normalize = s => String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 3);
    const wordsA = new Set(normalize(candidateHeadline));
    if (wordsA.size < 3) return false;
    for (const existing of existingHeadlines) {
        const wordsB = new Set(normalize(existing));
        let overlap = 0;
        for (const w of wordsA) {
            if (wordsB.has(w)) overlap++;
        }
        if (overlap / Math.min(wordsA.size, wordsB.size) >= 0.7) {
            return true;
        }
    }
    return false;
}

function writeGithubOutput(key, value) {
    const outFile = process.env.GITHUB_OUTPUT;
    if (!outFile) return;
    fs.appendFileSync(outFile, `${key}=${value}\n`);
}

function subtractDaysIso(isoDate, days) {
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    dt.setUTCDate(dt.getUTCDate() - days);
    return dt.toISOString().slice(0, 10);
}

/**
 * Returns the stale year string (e.g. "2024") if a source URL clearly points to an
 * archived prior-year article/upload path (2020..(currentYear-1)), otherwise null.
 */
function detectStaleYearInUrl(url, currentYear) {
    const clean = String(url || '');
    // Skip opaque redirect URLs whose base64 tokens may randomly contain digits
    if (/vertexaisearch\.cloud\.google\.com\/grounding-api-redirect/i.test(clean)) {
        return null;
    }
    const matches = clean.match(/(?:\/|[-_.=])(20[2-9]\d)(?=[\/\-_.=&?#]|$)/g) || [];
    for (const raw of matches) {
        const year = Number(raw.slice(1));
        if (year >= 2020 && year < currentYear) {
            return String(year);
        }
    }
    return null;
}

function loadJsonArray(filePath) {
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, 'utf8').trim();
    return raw ? JSON.parse(raw) : [];
}

function loadDraftStore(filePath) {
    if (!fs.existsSync(filePath)) return { drafts: [], dismissedIds: [] };
    const raw = fs.readFileSync(filePath, 'utf8').trim();
    if (!raw) return { drafts: [], dismissedIds: [] };
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return { drafts: parsed, dismissedIds: [] };
    return {
        drafts: Array.isArray(parsed.drafts) ? parsed.drafts : [],
        dismissedIds: Array.isArray(parsed.dismissedIds) ? parsed.dismissedIds : []
    };
}

function buildPrBody({ today, model, liveAdded, backlogAdded, sourceDatesById, trendSignals, groundingSources, warnings, searchQueries }) {
    const lines = [
        `## Daily Long Book Ledger Scout — ${today}`,
        '',
        `Drafted with **\`${model}\`** (Google Search Grounding). Nothing goes live until you review, edit if needed, and tap **Merge**.`,
        ''
    ];

    if (liveAdded.length === 0 && backlogAdded.length === 0) {
        lines.push('> No brand-new stories passed deduplication and freshness checks today. Only new editorial trend signals were logged.');
        lines.push('');
    }

    const renderStory = (item, bucketLabel) => {
        lines.push(`### [${bucketLabel}] ${item.categoryTag} — ${item.headline}`);
        lines.push(`- **ID:** \`${item.id}\``);
        const srcDate = sourceDatesById && sourceDatesById.get(item.id);
        if (srcDate) lines.push(`- **Verified Source Date:** \`${srcDate}\``);
        if (item.expiresAfter) lines.push(`- **Expires After:** \`${item.expiresAfter}\``);
        lines.push(`- **Subhead:** ${item.subHeadline}`);
        lines.push(`- **Copy:** ${item.paragraph}`);
        lines.push(`- **CTA:** ${item.ctaText} (\`${item.ctaLink}\`)`);
        if (Array.isArray(item.sources) && item.sources.length > 0) {
            lines.push(`- **Story Sources:** ${item.sources.map(u => `<${u}>`).join(' · ')}`);
        }
        lines.push('');
    };

    liveAdded.forEach(item => renderStory(item, 'LIVE TODAY'));
    backlogAdded.forEach(item => renderStory(item, 'BACKLOG QUEUE'));

    if (warnings.length > 0) {
        lines.push('### Link & Formatting Guardrails Triggered');
        warnings.forEach(w => lines.push(`- ⚠️ ${w}`));
        lines.push('');
    }

    if (trendSignals) {
        lines.push('### Background Editorial Brain Signals Logged');
        if (trendSignals.rapidAlerts?.length) {
            lines.push('**⚡ Rapid-Response Alerts (Series News / Tributes / Cultural Spikes):**');
            trendSignals.rapidAlerts.forEach(a => {
                lines.push(`- \`${String(a.type || 'alert').toUpperCase()}\` **${a.subject}** — ${a.actionHint}`);
            });
        }
        if (trendSignals.adaptationCommissions?.length) {
            lines.push('**🎬 TV & Film Commissions / Adaptation Watch:**');
            trendSignals.adaptationCommissions.forEach(a => {
                lines.push(`- **${a.title}** by ${a.author || 'Unknown'} (${a.platformOrStudio || 'Studio TBA'} · ${a.stage || 'Development'}${a.window ? ` · ${a.window}` : ''})`);
            });
        }
        if (trendSignals.missingBooks?.length) {
            lines.push('**Missing 10+ Hour Books Spotted:**');
            trendSignals.missingBooks.forEach(b => {
                lines.push(`- **${b.title}** by ${b.author || 'Unknown'} (${b.narrator || 'TBA'}, ${b.approxLength || 'check runtime'}) — ${b.reason}`);
            });
        }
        if (trendSignals.risingSubgenres?.length) {
            lines.push(`- **Rising Subgenres:** ${trendSignals.risingSubgenres.join(' · ')}`);
        }
        if (trendSignals.industryTopics?.length) {
            lines.push(`- **Industry Angles:** ${trendSignals.industryTopics.join(' · ')}`);
        }
        lines.push('');
    }

    if (groundingSources.length > 0) {
        lines.push('<details>');
        lines.push(`<summary>Google Search Grounding Sources (${groundingSources.length})</summary>`);
        lines.push('');
        groundingSources.slice(0, 15).forEach(s => lines.push(`- [${s.title}](${s.uri})`));
        if (searchQueries.length > 0) {
            lines.push('');
            lines.push(`Queries used: ${searchQueries.map(q => `\`${q}\``).join(', ')}`);
        }
        lines.push('</details>');
        lines.push('');
    }

    lines.push('---');
    lines.push('**Quick Phone Workflow:** Check the source links above → edit `src/data/ledgerNews.json` or `src/data/ledgerBacklog.json` in this PR if you want to tweak wording or move a story between live/backlog → tap **Merge pull request**. Hostinger updates automatically in ~60 seconds.');

    return lines.join('\n');
}

async function run() {
    const isDryRun = process.argv.includes('--dry-run');
    const today = getUkTodayIso();
    const currentYear = Number(today.slice(0, 4));
    const maxAgeDays = Number(process.env.LEDGER_MAX_SOURCE_AGE_DAYS || 10);
    const minSourceDate = subtractDaysIso(today, maxAgeDays);
    const dateString = formatDateString(today);
    const catalog = buildCatalogIndex();

    const systemInstruction = `You are the warm, sharp, deeply read editorial host of The Long Book Club (thelongbookclub.com), a friendly independent book club and magazine for lovers of immersive 10+ to 280+ hour audiobooks.

Voice & Editorial Standards:
- Tone: Write like a knowledgeable, enthusiastic book-club host talking to fellow marathon listeners over coffee (think The Guardian Books desk or Literary Hub meets a brilliant indie bookshop newsletter). Smart and articulate, never overly slangy or gimmicky, and NEVER dry financial/trade-press prose.
- Speak directly to listeners ("you", "your listening queue", "your next credit") rather than industry executives. If a story is B2B publishing news (royalties, platform policy, new imprints), translate it straight into what it actually means for listeners' libraries, favourite authors, or credits.
- Write in crisp, warm British English (UK spelling: favourite, colour, humour, instalment, programme, per cent).
- BAN dry corporate/trade jargon: avoid phrases like "rights holders", "stakeholders", "pooled Member Value model", "engagement-based royalty structure", "multicast engineering", "utilized", "leveraging", or opening every story with "[Company] has unveiled...".
- Headlines & Subheads (Tantalising + SEO-Smart): Pair the core searchable keyword/entity (e.g. Audible, Spotify, Dune, AI, author/book/narrator name) with a genuine hook, question, or gentle intrigue that makes listeners want to read on—lightly curiosity-driven without crossing into cheap clickbait.
  * Too dry: "Audible Expands In-App AI Recaps Across ACX Audiobooks"
  * TLBC gold standard: "Lost the Plot Mid-Series? Audible's New AI Recaps Have Sparked an Author Backlash"
  * Too dry: "Audible Sets December 31 Ultimatum on ACX Royalties"
  * TLBC gold standard: "Could Some Indie Fantasy Audiobooks Vanish from Audible on January 1?"
  * Too dry: "Editis Launches Dedicated AI Voice Imprint for Non-Fiction"
  * TLBC gold standard: "Would You Listen to a 20-Hour History Read by AI? One Major Publisher Is Betting Yes"
  * TLBC gold standard: "Who Is Speaking? Audible Adds Live Character Guides" / "Dune: Part Three: Which Book Does It Actually Adapt?"
- Keep the Long Book Club angle front and centre: runtime value per credit, narrator craft, series stamina, adaptation timing, or how to stretch your monthly credit.
- Avoid AI clichés ("It's not X, it's Y", "Far more than X", "Not just X, but Y") and keep em-dashes very rare (prefer commas, colons, or clean full stops).
- IN MEMORIAM & TRIBUTE TONE: When reporting the passing of an author, beloved audiobook narrator/voice actor, or major historical/cultural/scientific figure, adopt a warm, dignified, reflective literary voice celebrating their craft, voice, and the definitive long audiobooks or biographies they leave behind. Never sound opportunistic, gossipy, or sensationalist.
- LEAKS, RUMOURS & EARLY COMMISSIONS: When covering early TV/film rights acquisitions, casting chatter, retailer pre-order listings, or credible series leaks/updates, explicitly attribute what is officially confirmed versus reported by credible trade outlets (Variety, Deadline, The Hollywood Reporter, Publishers Weekly, The Bookseller, official author blogs/newsletters, or verified ISBN/Audible listings). Never treat unverified social speculation as confirmed fact.
- NEVER use Markdown *italics* or **bold** inside story paragraphs. Plain text plus inline Markdown links [Anchor Text](/path/) ONLY.
- NEVER invent facts, release dates, award winners, runtimes, or narrator names. If Google Search cannot verify a detail, omit it.
- NEVER report prior-year articles (e.g. from ${currentYear - 2} or ${currentYear - 1}) as current news, even if the month name matches today's month. Always verify the exact publication YEAR (${currentYear}) on every source before drafting.
- NEVER invent internal URLs. Every single inline link and ctaLink MUST appear verbatim in the provided catalog.

Internal Linking & CTA Selection Rules (CRITICAL — Follow This Specificity Hierarchy):
1. Pick the MOST SPECIFIC exact-match destination for ctaLink — never default to a loosely related Collection or generic roundup when a sharper hub fits:
   a) Story focuses on a specific book (release, award win, screen adaptation, review) → ctaLink MUST be /book/<slug>/ if that book is in LIVE BOOK SLUGS.
   b) Story focuses on a specific author or narrator (casting, career news, multi-book deal, narration craft) → ctaLink MUST be /author/<slug>/ or /narrator/<slug>/ if they appear in our qualifying slugs.
   c) Story focuses on a specific subgenre, theme, or trope (e.g. vampires, witches, gothic, folk horror, steampunk, cozy crime, LitRPG, space opera) → Check BOTH CURATED COLLECTIONS (/collections/<slug>/) AND MAJOR GENRE HUBS (/genre/<slug>/) for an EXACT topical match:
      - If a Curated Collection matches the exact subgenre (e.g. /collections/litrpg-gamelit/ for LitRPG, /collections/cozy-fantasy/ for cozy fantasy), use that Collection as ctaLink.
      - If NO dedicated Collection matches the exact subgenre, ALWAYS choose the exact matching Major Genre Hub as ctaLink (e.g. /genre/vampires/ for a vampire story, /genre/witches/ for a witch story, /genre/gothic/ for gothic fiction) rather than stretching to an adjacent collection like /collections/dark-academia/. Weave the adjacent Collection in as a secondary inline link inside the paragraph instead!
   d) Story focuses on subscription deals, Audible credits, or Spotify hourly limits → ctaLink should point to the exact matching Journal guide (/journal/how-to-squeeze-every-drop-of-value-out-of-your-audible-credits-and-free-trials/, /journal/spotify-vs-audible-for-40-hour-audiobooks/, or /journal/the-single-credit-survival-kit-audiobooks-that-last-an-entire-month/).
   e) Broad catch-all hubs (/collections/best-long-books-2026/, /collections/longest-ever/, /narrators/leaderboard/, /long-book-finder/) → ONLY use as ctaLink when the story itself is genuinely broad (e.g. year-end best-of meta-lists, industry-wide market stats, general narrator industry trends).
2. Spread internal link equity cleanly: check RECENTLY USED CTAs and avoid repeating the same broad fallback hub across back-to-back stories whenever a sharper book, author, narrator, genre, or journal page matches the story.
3. Inline Paragraph Links (2–4 natural links per story):
   - Link every featured book, author, and narrator mentioned in the paragraph if they exist in our catalog.
   - Pair your primary ctaLink with 1 complementary topical hub inline (e.g. linking /collections/dark-academia/ or /genre/gothic/ inside a vampire story whose CTA points to /genre/vampires/) so readers and crawlers discover multiple layers of our archive.
   - Never link the same URL twice inside the same paragraph.`;

    const prompt = `Today's exact date (UK) is ${today} (Year: ${currentYear}).
CRITICAL FRESHNESS RULE: Every story you draft MUST be backed by a genuine news event, announcement, deal, or release published between ${minSourceDate} and ${today} (${currentYear}).
- Explicitly check the publication YEAR of every search result and reject anything from ${currentYear - 1} or earlier (do NOT mistake a ${currentYear - 2}/${currentYear - 1} article from the same month for current news).
- Do NOT use Wikipedia or undated evergreen pages as your sole news trigger.
- If nothing genuinely newsworthy happened in the last few days of ${currentYear} that isn't already covered, return "stories": [] rather than padding with old news.

Search the web for genuine audiobook, publishing, and cultural-listening news from the past 48–72 hours (${minSourceDate} to ${today}) across all 7 beats:
1. Platform shifts, deals & audio tech (Audible UK/US promos such as 99p/3-month, 2-for-1, or cash sales; Spotify Audiobooks; Libby/OverDrive; Apple Books; AI narration debates; publishing deals).
2. TV & film commissions, rights deals & screen adaptations (early studio/streamer book-rights acquisitions, series greenlights, showrunner/director attachments, casting announcements, teaser/trailer drops, and premiere dates for book series with strong audiobook appeal — use ADAPTATION WATCH for early commissions/casting and SCREEN ADAPTATION for trailers/premieres).
3. New series instalments, pre-order drops & credible author/series news or leaks (newly announced books in major sci-fi, fantasy, LitRPG, thriller, historical, or literary series; surprise Audible/ISBN pre-order listings; title, cover, or narrator reveals; release-date shifts; credible publisher/author progress updates or trade-reported leaks around long-awaited books — use SERIES NEWS, NEW RELEASE, or UPCOMING FINALE).
4. Major awards, bestsellers & seasonal lists (Audie Awards, Booker & International Booker, Pulitzer, Hugo, Nebula, Nobel Prize in Literature, Goodreads Choice, Oscars/BAFTAs/Emmys book-adaptation bumps, NYT/Guardian/NPR audio charts).
5. In Memoriam & legacy tributes (passing of notable authors, iconic audiobook narrators/voice actors, or towering historical, cultural, political, or scientific figures whose landmark audiobooks or definitive 10+ hour biographies spark reader tribute — use IN MEMORIAM with a dignified, appreciative tone, and placement: "live" when breaking today).
6. Real-world cultural, science & viral listening moments (major podcasts like The Rest Is History, Hardcore History, or Service95, celebrity book clubs, viral BookTok revivals, major science/space/world news, or milestone literary/historical anniversaries sparking demand for deep-dive long audiobooks — use CULTURAL MOMENT).
7. Standout 10+ hour audiobook releases, full-cast/GraphicAudio editions, series finales, and celebrated narrator signings.

Draft **up to 3** high-signal Ledger dispatches (return 0 stories if nothing genuinely newsworthy happened in the last 72 hours that isn't already covered).
Decide for each story:
- placement: "live" ONLY if it is urgent/breaking today (e.g. breaking In Memoriam tribute, drops today, expires soon, surprise major book/adaptation announcement, breaking award winner); otherwise "backlog" so our automated queue can drip-feed 2–3 stories/day on slower news days.
- timeliness: "breaking" or "evergreen"
- sourcePublishedDate: REQUIRED exact "YYYY-MM-DD" publication/announcement date of the news event (must be between ${minSourceDate} and ${today}).
- expiresAfter: optional "YYYY-MM-DD" cutoff if a deal/event expires soon (e.g. a promo end date or cinema release date), otherwise null.

Also extract **trendSignals** for our Weekly Editorial Radar:
- missingBooks: up to 4 buzzing 10+ hour audiobooks, biographies, or series spotted in the news that are NOT already in our LIVE BOOK CATALOG below.
- adaptationCommissions: up to 3 newly commissioned, acquired, cast, or dated TV/film adaptations of long books/series spotted this week.
- rapidAlerts: up to 3 actionable alerts for breaking series announcements/leaks, In Memoriam tributes where we should add books/biographies, viral podcast/news spikes, or sudden Audible deal windows.
- risingSubgenres: up to 3 rising subgenres/tropes worth watching.
- industryTopics: up to 3 industry or cultural angles that could inspire a deep-dive Journal essay.

STRICT OUTPUT SCHEMA (return pure JSON only, no commentary outside JSON):
{
  "stories": [
    {
      "id": "kebab-case-unique-id-${currentYear}",
      "placement": "live" | "backlog",
      "timeliness": "breaking" | "evergreen",
      "sourcePublishedDate": "YYYY-MM-DD",
      "expiresAfter": "YYYY-MM-DD" | null,
      "categoryTag": "NEW RELEASE" | "SCREEN ADAPTATION" | "ADAPTATION WATCH" | "STAGE & SCREEN" | "SERIES NEWS" | "SERIES FINALE" | "SERIES SPOTLIGHT" | "UPCOMING FINALE" | "INDUSTRY SHIFT" | "AWARDS RESULT" | "AWARDS WATCH" | "AUDIO TECH" | "AUDIO NEWS" | "CREDIT HACK" | "IN MEMORIAM" | "CULTURAL MOMENT" | "CURATOR SPOTLIGHT",
      "headline": "Tantalising, listener-first headline keeping the key SEO name/topic (6-13 words; question or gentle intrigue welcome, never dry press-release copy; keep IN MEMORIAM headlines warm and dignified)",
      "subHeadline": "Warm, intriguing 1-sentence standfirst with concrete listener stakes (10-18 words).",
      "paragraph": "80-120 words in warm, lively British book-club voice talking to marathon listeners, with 2-4 natural, distinct inline Markdown links [text](/exact-url/) strictly from the catalog below (linking mentioned books, authors, narrators, plus a complementary genre/collection hub). No italics/bold markdown, no corporate trade jargon.",
      "ctaText": "Descriptive internal link label matching the exact ctaLink destination and ending with →",
      "ctaLink": "/most-specific-exact-match-url-from-catalog/",
      "sources": ["https://verified-news-source-url/..."]
    }
  ],
  "trendSignals": {
    "missingBooks": [
      {
        "title": "Book Title",
        "author": "Author Name",
        "narrator": "Narrator Name or TBA",
        "approxLength": "e.g. 16h 20m or check runtime",
        "reason": "1 concise sentence explaining why it is trending"
      }
    ],
    "adaptationCommissions": [
      {
        "title": "Book or Series Title",
        "author": "Author Name",
        "platformOrStudio": "e.g. Apple TV+, Netflix, HBO, A24",
        "stage": "e.g. Rights Acquired, Series Commissioned, Casting Announced, Trailer Dropped",
        "window": "e.g. 2027, 2028, or TBA"
      }
    ],
    "rapidAlerts": [
      {
        "type": "series-news" | "in-memoriam" | "cultural-spike" | "deal-window",
        "subject": "Short subject (e.g. Author/Series/Figure/Event)",
        "actionHint": "1 concise sentence on what TLBC should add, update, or write next"
      }
    ],
    "risingSubgenres": ["Subgenre or trope"],
    "industryTopics": ["Broader audio industry or cultural talking point"]
  }
}

${catalog.promptCatalog}`;

    console.log(`🔎 Running Daily Ledger News Scout for ${today}...`);
    const result = await generateWithGemini({
        systemInstruction,
        prompt,
        useSearchGrounding: true,
        temperature: 0.55
    });

    const parsed = extractJsonFromText(result.text);
    const candidateStories = Array.isArray(parsed.stories) ? parsed.stories.slice(0, 3) : [];
    const trendSignals = parsed.trendSignals && typeof parsed.trendSignals === 'object' ? parsed.trendSignals : null;

    const existingNews = loadJsonArray(LEDGER_NEWS_PATH);
    const existingBacklog = loadJsonArray(LEDGER_BACKLOG_PATH);
    const existingDraftStore = loadDraftStore(LEDGER_DRAFTS_PATH);
    const draftRetentionCutoff = subtractDaysIso(today, 14);
    const retainedDrafts = existingDraftStore.drafts.filter(d => {
        if (!d || !d.id) return false;
        if (d.expiresAfter && d.expiresAfter < today) return false;
        if (d.addedAt && d.addedAt < draftRetentionCutoff) return false;
        return true;
    });
    const prunedDraftCount = existingDraftStore.drafts.length - retainedDrafts.length;

    const seenIds = new Set([
        ...existingNews.map(i => i.id),
        ...existingBacklog.map(i => i.id),
        ...retainedDrafts.map(i => i.id),
        ...existingDraftStore.dismissedIds
    ]);
    const existingHeadlines = [
        ...existingNews,
        ...existingBacklog,
        ...retainedDrafts
    ].map(i => i.headline);
    const warnings = [];

    const draftedAdded = [];
    const liveSuggested = [];
    const backlogSuggested = [];
    const sourceDatesById = new Map();

    for (const rawStory of candidateStories) {
        if (!rawStory || !rawStory.headline || !rawStory.paragraph) continue;

        let id = slugifyId(rawStory.id || rawStory.headline);
        if (!id) continue;

        // Hard freshness guardrail: verify sourcePublishedDate is within the last maxAgeDays
        const sourcePublishedDate = typeof rawStory.sourcePublishedDate === 'string'
            ? rawStory.sourcePublishedDate.trim()
            : '';
        if (!/^\d{4}-\d{2}-\d{2}$/.test(sourcePublishedDate)) {
            warnings.push(`Rejected "${rawStory.headline}" — missing/invalid sourcePublishedDate ("${sourcePublishedDate || 'none'}").`);
            continue;
        }
        if (sourcePublishedDate < minSourceDate || sourcePublishedDate > today) {
            warnings.push(`Rejected stale/out-of-window story "${rawStory.headline}" (sourcePublishedDate=${sourcePublishedDate}, window=${minSourceDate}..${today}).`);
            continue;
        }

        const rawSources = Array.isArray(rawStory.sources)
            ? rawStory.sources.filter(u => typeof u === 'string' && /^https?:\/\//i.test(u.trim())).map(u => u.trim())
            : [];
        const staleUrlMatch = rawSources.find(u => detectStaleYearInUrl(u, currentYear));
        if (staleUrlMatch) {
            const staleYear = detectStaleYearInUrl(staleUrlMatch, currentYear);
            warnings.push(`Rejected "${rawStory.headline}" — source URL contains prior year ${staleYear} (${staleUrlMatch}).`);
            continue;
        }

        if (seenIds.has(id)) {
            warnings.push(`Skipped duplicate or previously dismissed story id "${id}".`);
            continue;
        }
        if (isNearDuplicateHeadline(rawStory.headline, existingHeadlines)) {
            warnings.push(`Skipped near-duplicate headline "${rawStory.headline}".`);
            continue;
        }
        seenIds.add(id);
        existingHeadlines.push(rawStory.headline);
        sourceDatesById.set(id, sourcePublishedDate);

        const rawTag = String(rawStory.categoryTag || 'AUDIO NEWS').trim().toUpperCase();
        const categoryTag = ALLOWED_TAGS.has(rawTag) ? rawTag : 'AUDIO NEWS';
        const paragraph = sanitizeParagraph(rawStory.paragraph, catalog.validUrls, warnings, id);
        const ctaLink = sanitizeCtaLink(rawStory.ctaLink, catalog.validUrls, warnings, id);
        let ctaText = String(rawStory.ctaText || 'Explore on The Long Book Club →').trim();
        if (!ctaText.endsWith('→')) ctaText = `${ctaText.replace(/[.\s]+$/, '')} →`;

        const sources = rawSources;
        const expiresAfter = rawStory.expiresAfter && /^\d{4}-\d{2}-\d{2}$/.test(rawStory.expiresAfter)
            ? rawStory.expiresAfter
            : undefined;
        const suggestedPlacement = rawStory.placement === 'live' ? 'live' : 'backlog';

        const draftItem = {
            id,
            categoryTag,
            headline: String(rawStory.headline).trim(),
            subHeadline: String(rawStory.subHeadline || '').trim(),
            paragraph,
            ctaText,
            ctaLink,
            suggestedPlacement,
            timeliness: rawStory.timeliness === 'breaking' ? 'breaking' : 'evergreen',
            sourcePublishedDate,
            ...(expiresAfter ? { expiresAfter } : {}),
            addedAt: today,
            ...(sources.length > 0 ? { sources } : {})
        };

        draftedAdded.push(draftItem);
        if (suggestedPlacement === 'live') {
            liveSuggested.push(draftItem);
        } else {
            backlogSuggested.push(draftItem);
        }
    }

    // Filter out missingBooks that already exist in our catalog
    const catalogTitles = new Set(catalog.books.map(b => b.title.toLowerCase()));
    let cleanedTrendSignals = null;
    if (trendSignals) {
        const missingBooks = (Array.isArray(trendSignals.missingBooks) ? trendSignals.missingBooks : [])
            .filter(b => b && b.title && !catalogTitles.has(String(b.title).toLowerCase()))
            .slice(0, 4);
        const adaptationCommissions = (Array.isArray(trendSignals.adaptationCommissions) ? trendSignals.adaptationCommissions : [])
            .filter(a => a && a.title)
            .slice(0, 4);
        const rapidAlerts = (Array.isArray(trendSignals.rapidAlerts) ? trendSignals.rapidAlerts : [])
            .filter(a => a && a.subject && a.actionHint)
            .slice(0, 4);
        const risingSubgenres = (Array.isArray(trendSignals.risingSubgenres) ? trendSignals.risingSubgenres : []).slice(0, 4);
        const industryTopics = (Array.isArray(trendSignals.industryTopics) ? trendSignals.industryTopics : []).slice(0, 4);
        if (missingBooks.length || adaptationCommissions.length || rapidAlerts.length || risingSubgenres.length || industryTopics.length) {
            cleanedTrendSignals = {
                date: today,
                missingBooks,
                ...(adaptationCommissions.length ? { adaptationCommissions } : {}),
                ...(rapidAlerts.length ? { rapidAlerts } : {}),
                risingSubgenres,
                industryTopics
            };
        }
    }

    const totalStories = draftedAdded.length;
    const hasChanges = totalStories > 0 || prunedDraftCount > 0 || cleanedTrendSignals !== null;

    if (!isDryRun && hasChanges) {
        if (totalStories > 0 || prunedDraftCount > 0) {
            const updatedDraftStore = {
                drafts: [...draftedAdded, ...retainedDrafts],
                dismissedIds: existingDraftStore.dismissedIds.slice(0, 150)
            };
            fs.writeFileSync(LEDGER_DRAFTS_PATH, `${JSON.stringify(updatedDraftStore, null, 2)}\n`, 'utf8');
        }
        if (cleanedTrendSignals) {
            const cutoffDate = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
            const existingSignals = loadJsonArray(TREND_SIGNALS_PATH)
                .filter(entry => entry && entry.date && entry.date !== today && entry.date >= cutoffDate);
            const updatedSignals = [cleanedTrendSignals, ...existingSignals];
            fs.writeFileSync(TREND_SIGNALS_PATH, `${JSON.stringify(updatedSignals, null, 2)}\n`, 'utf8');
        }
    }

    const prBody = buildPrBody({
        today,
        model: result.model,
        liveAdded: liveSuggested,
        backlogAdded: backlogSuggested,
        sourceDatesById,
        trendSignals: cleanedTrendSignals,
        groundingSources: result.sources,
        warnings,
        searchQueries: result.webSearchQueries
    });

    const prBodyPath = process.env.PR_BODY_PATH || '/tmp/ledger-pr-body.md';
    fs.writeFileSync(prBodyPath, `${prBody}\n`, 'utf8');

    writeGithubOutput('STORY_COUNT', String(totalStories));
    writeGithubOutput('LIVE_COUNT', String(liveSuggested.length));
    writeGithubOutput('BACKLOG_COUNT', String(backlogSuggested.length));
    writeGithubOutput('HAS_CHANGES', hasChanges ? 'true' : 'false');
    writeGithubOutput('TODAY', today);

    console.log(`✅ Scout complete (${result.model}): ${totalStories} draft(s) queued in News Desk (${liveSuggested.length} live-suggested, ${backlogSuggested.length} backlog-suggested, pruned=${prunedDraftCount}), signals=${Boolean(cleanedTrendSignals)}.`);
    if (warnings.length > 0) {
        console.log('⚠️ Warnings:', warnings.join(' | '));
    }
    if (isDryRun) {
        console.log('\n--- DRY RUN PR PREVIEW ---\n');
        console.log(prBody);
    }
}

run().catch(err => {
    console.error('❌ Ledger Scout failed:', err.message || err);
    process.exit(1);
});
