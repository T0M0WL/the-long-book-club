const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const SITEMAP_PATH = path.join(ROOT_DIR, 'public/sitemap.xml');
const BOOKS_PATH = path.join(ROOT_DIR, 'src/data/books.ts');
const COLLECTIONS_PATH = path.join(ROOT_DIR, 'src/data/collections.ts');
const JOURNAL_PATH = path.join(ROOT_DIR, 'src/data/journal.ts');
const LEDGER_NEWS_PATH = path.join(ROOT_DIR, 'src/data/ledgerNews.json');
const LEDGER_BACKLOG_PATH = path.join(ROOT_DIR, 'src/data/ledgerBacklog.json');

const BASE_URL = 'https://thelongbookclub.com';

const DAY_LABELS = ['SUN', 'MON', 'TUES', 'WED', 'THURS', 'FRI', 'SAT'];
const MONTH_LABELS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEPT', 'OCT', 'NOV', 'DEC'];

function getUkTodayIso(date = new Date()) {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Europe/London',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(date);
}

function getOrdinalSuffix(day) {
    if (day >= 11 && day <= 13) return 'th';
    switch (day % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
    }
}

function formatDateString(isoDate) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
    if (!match) {
        throw new Error(`Invalid ISO date for formatDateString: "${isoDate}"`);
    }
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const utcDate = new Date(Date.UTC(year, month, day));
    const dayLabel = DAY_LABELS[utcDate.getUTCDay()];
    const monthLabel = MONTH_LABELS[month];
    return `${dayLabel} ${monthLabel} ${day}${getOrdinalSuffix(day)} | ${year}`;
}

function extractField(block, fieldName) {
    const regex = new RegExp(`["']?${fieldName}["']?\\s*:\\s*(['"\`])((?:\\\\.|(?!\\1)[\\s\\S])*?)\\1`, 'm');
    const match = block.match(regex);
    if (!match) return '';
    return match[2]
        .replace(/\\(['"`])/g, '$1')
        .replace(/\\n/g, '\n')
        .replace(/\\t/g, '\t')
        .trim();
}

function parseBooks() {
    const raw = fs.readFileSync(BOOKS_PATH, 'utf8');
    const startIdx = raw.indexOf('export const baseBooks: Book[] = [');
    const endIdx = raw.indexOf('export const seriesBySlug');
    const section = raw.slice(
        startIdx !== -1 ? startIdx : 0,
        endIdx !== -1 ? endIdx : raw.length
    );

    const blocks = section.split(/\n    \{/).slice(1);
    const books = [];
    for (const rawBlock of blocks) {
        const block = rawBlock.split(/\n    \}/)[0];
        const slug = extractField(block, 'slug');
        const title = extractField(block, 'title');
        if (!slug || !title) continue;
        books.push({
            id: extractField(block, 'id'),
            title,
            author: extractField(block, 'author'),
            narrator: extractField(block, 'narrator'),
            length: extractField(block, 'length'),
            slug
        });
    }
    return books;
}

function parseCollections() {
    const raw = fs.readFileSync(COLLECTIONS_PATH, 'utf8');
    const startIdx = raw.indexOf('export const collections: Collection[] = [');
    const section = startIdx !== -1 ? raw.slice(startIdx) : raw;
    const blocks = section.split(/\n    \{/).slice(1);
    const collections = [];
    for (const rawBlock of blocks) {
        const block = rawBlock.split(/\n    \}/)[0];
        const slug = extractField(block, 'slug');
        const title = extractField(block, 'title');
        if (!slug || !title) continue;
        const bookIdsMatch = block.match(/bookIds:\s*\[([^\]]+)\]/m);
        const bookCount = bookIdsMatch
            ? bookIdsMatch[1].replace(/['"\s]/g, '').split(',').filter(Boolean).length
            : 0;
        collections.push({ title, slug, bookCount });
    }
    return collections;
}

function parseJournalPosts() {
    if (!fs.existsSync(JOURNAL_PATH)) return [];
    const raw = fs.readFileSync(JOURNAL_PATH, 'utf8');
    const activeSection = raw.split('export const journalPosts: JournalPost[] =')[1] || raw;
    const blocks = activeSection.split(/\bid:\s*['"]/m).slice(1);
    const posts = [];
    for (const rawBlock of blocks) {
        const metaPart = rawBlock.split(/\n\s+content:/)[0];
        const slug = extractField(metaPart, 'slug');
        const title = extractField(metaPart, 'title');
        if (!slug || !title) continue;
        posts.push({ title, slug });
    }
    return posts;
}

function loadJsonArray(filePath) {
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, 'utf8').trim();
    if (!raw) return [];
    return JSON.parse(raw);
}

function loadSitemapUrls() {
    if (!fs.existsSync(SITEMAP_PATH)) {
        execSync('node scripts/generate-sitemap.cjs', { cwd: ROOT_DIR, stdio: 'inherit' });
    }
    const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
    const validUrls = new Set();
    const locRegex = /<loc>([^<]+)<\/loc>/g;
    let match;
    while ((match = locRegex.exec(xml)) !== null) {
        const loc = match[1].trim();
        if (loc.startsWith(BASE_URL)) {
            const pathOnly = loc.slice(BASE_URL.length) || '/';
            validUrls.add(pathOnly);
        }
    }
    return validUrls;
}

function slugLabelFromPath(urlPath, prefix) {
    return urlPath
        .slice(prefix.length)
        .replace(/\/$/, '');
}

function buildCatalogIndex() {
    const validUrls = loadSitemapUrls();
    const books = parseBooks();
    const collections = parseCollections();
    const journal = parseJournalPosts();
    const ledgerNews = loadJsonArray(LEDGER_NEWS_PATH);
    const ledgerBacklog = loadJsonArray(LEDGER_BACKLOG_PATH);

    const authorUrls = [];
    const narratorUrls = [];
    const genreUrls = [];
    for (const urlPath of validUrls) {
        if (urlPath.startsWith('/author/')) authorUrls.push(urlPath);
        else if (urlPath.startsWith('/narrator/') && urlPath !== '/narrators/') narratorUrls.push(urlPath);
        else if (urlPath.startsWith('/genre/')) genreUrls.push(urlPath);
    }
    authorUrls.sort();
    narratorUrls.sort();
    genreUrls.sort();

    const collectionsList = collections
        .filter(c => validUrls.has(`/collections/${c.slug}/`))
        .map(c => `- ${c.title} (${c.bookCount} books) -> /collections/${c.slug}/`)
        .join('\n');

    const journalList = journal
        .filter(j => validUrls.has(`/journal/${j.slug}/`))
        .map(j => `- ${j.title} -> /journal/${j.slug}/`)
        .join('\n');

    const genreList = genreUrls.map(u => slugLabelFromPath(u, '/genre/')).join(', ');
    const authorList = authorUrls.map(u => slugLabelFromPath(u, '/author/')).join(', ');
    const narratorList = narratorUrls.map(u => slugLabelFromPath(u, '/narrator/')).join(', ');

    const bookSlugs = books
        .filter(b => validUrls.has(`/book/${b.slug}/`))
        .map(b => b.slug)
        .join(', ');

    const existingLedgerList = [
        ...ledgerNews.slice(0, 40).map(item => `[LIVE ${item.publishedDate || ''}] ${item.id}: ${item.headline}`),
        ...ledgerBacklog.map(item => `[BACKLOG] ${item.id}: ${item.headline}`)
    ].join('\n');

    const promptCatalog = [
        '### VALID INTERNAL HUBS',
        '- Core Hubs: /long-book-finder/, /collections/, /authors/, /narrators/, /narrators/leaderboard/, /journal/, /ledger/',
        '',
        '### CURATED COLLECTIONS',
        collectionsList,
        '',
        '### JOURNAL ESSAYS',
        journalList,
        '',
        '### QUALIFYING GENRE SLUGS (use exact path /genre/<slug>/)',
        genreList,
        '',
        '### QUALIFYING AUTHOR SLUGS (use exact path /author/<slug>/)',
        authorList,
        '',
        '### QUALIFYING NARRATOR SLUGS (use exact path /narrator/<slug>/ or /narrators/leaderboard/)',
        narratorList,
        '',
        `### LIVE BOOK SLUGS (${books.length} books — use exact path /book/<slug>/)`,
        bookSlugs,
        '',
        '### EXISTING & QUEUED LEDGER ITEMS (DO NOT REPEAT)',
        existingLedgerList
    ].join('\n');

    return {
        validUrls,
        books,
        collections,
        journal,
        ledgerNews,
        ledgerBacklog,
        authorUrls,
        narratorUrls,
        genreUrls,
        promptCatalog
    };
}

if (require.main === module) {
    const idx = buildCatalogIndex();
    if (process.argv.includes('--summary')) {
        console.log('Catalog Index Summary:');
        console.log(`- Valid sitemap URLs: ${idx.validUrls.size}`);
        console.log(`- Books: ${idx.books.length}`);
        console.log(`- Collections: ${idx.collections.length}`);
        console.log(`- Journal posts: ${idx.journal.length}`);
        console.log(`- Author hubs: ${idx.authorUrls.length}`);
        console.log(`- Narrator hubs: ${idx.narratorUrls.length}`);
        console.log(`- Genre hubs: ${idx.genreUrls.length}`);
        console.log(`- Ledger live: ${idx.ledgerNews.length}, backlog: ${idx.ledgerBacklog.length}`);
        console.log(`- Prompt catalog size: ${idx.promptCatalog.length.toLocaleString()} chars`);
    } else {
        console.log(JSON.stringify({
            validUrlsCount: idx.validUrls.size,
            booksCount: idx.books.length,
            collectionsCount: idx.collections.length,
            journalCount: idx.journal.length,
            ledgerLiveCount: idx.ledgerNews.length,
            ledgerBacklogCount: idx.ledgerBacklog.length
        }, null, 2));
    }
}

module.exports = {
    buildCatalogIndex,
    formatDateString,
    getUkTodayIso
};
