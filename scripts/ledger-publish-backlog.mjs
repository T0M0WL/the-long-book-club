import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { formatDateString, getUkTodayIso } = require('./build-catalog-index.cjs');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const LEDGER_NEWS_PATH = path.join(ROOT_DIR, 'src/data/ledgerNews.json');
const LEDGER_BACKLOG_PATH = path.join(ROOT_DIR, 'src/data/ledgerBacklog.json');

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

function run() {
    const isDryRun = process.argv.includes('--dry-run');
    const today = getUkTodayIso();
    const dateString = formatDateString(today);

    const liveNews = loadJsonArray(LEDGER_NEWS_PATH);
    const backlog = loadJsonArray(LEDGER_BACKLOG_PATH);

    const expiredIds = [];
    const validBacklog = [];
    for (const item of backlog) {
        if (item && item.expiresAfter && item.expiresAfter < today) {
            expiredIds.push(item.id);
        } else if (item) {
            validBacklog.push(item);
        }
    }

    const todayCount = liveNews.filter(item => item.publishedDate === today).length;
    const baseTarget = Number(process.env.LEDGER_DAILY_TARGET || 2);
    const busyTarget = Number(process.env.LEDGER_BUSY_TARGET || 3);
    const busyThreshold = Number(process.env.LEDGER_BUSY_THRESHOLD || 7);

    const dailyTarget = validBacklog.length >= busyThreshold ? busyTarget : baseTarget;
    const needed = Math.max(0, dailyTarget - todayCount);
    const toPublishCount = Math.min(needed, validBacklog.length);

    const promoted = [];
    const remainingBacklog = validBacklog.slice(toPublishCount);

    for (let i = 0; i < toPublishCount; i++) {
        const { timeliness: _t, expiresAfter: _e, addedAt: _a, ...baseItem } = validBacklog[i];
        promoted.push({
            ...baseItem,
            publishedDate: today,
            dateString
        });
    }

    const updatedNews = [...promoted, ...liveNews];
    const hasPruned = expiredIds.length > 0;
    const hasPublished = promoted.length > 0;

    if (!isDryRun && (hasPublished || hasPruned)) {
        fs.writeFileSync(LEDGER_NEWS_PATH, `${JSON.stringify(updatedNews, null, 2)}\n`, 'utf8');
        fs.writeFileSync(LEDGER_BACKLOG_PATH, `${JSON.stringify(remainingBacklog, null, 2)}\n`, 'utf8');
    }

    const headlines = promoted.map(p => p.headline).join(' | ');
    writeGithubOutput('PUBLISHED_COUNT', String(promoted.length));
    writeGithubOutput('PRUNED_COUNT', String(expiredIds.length));
    writeGithubOutput('TODAY', today);
    writeGithubOutput('PUBLISHED_HEADLINES', headlines);

    console.log(
        `📰 Backlog Publisher (${today}, ${dateString})${isDryRun ? ' [DRY RUN]' : ''}: ` +
        `todayCount=${todayCount}, target=${dailyTarget}, backlog=${validBacklog.length}, ` +
        `promoted=${promoted.length}, pruned=${expiredIds.length}.`
    );
    if (promoted.length > 0) {
        promoted.forEach(p => console.log(`   + Promoted: ${p.id} — "${p.headline}"`));
    }
    if (expiredIds.length > 0) {
        console.log(`   - Pruned expired backlog IDs: ${expiredIds.join(', ')}`);
    }
}

run();
