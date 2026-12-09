const fs = require('fs');
const path = require('path');
const { buildCatalogIndex } = require('./build-catalog-index.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const LEDGER_NEWS_PATH = path.join(ROOT_DIR, 'src/data/ledgerNews.json');
const LEDGER_BACKLOG_PATH = path.join(ROOT_DIR, 'src/data/ledgerBacklog.json');

const REQUIRED_LIVE_FIELDS = [
    'id',
    'categoryTag',
    'headline',
    'publishedDate',
    'dateString',
    'subHeadline',
    'paragraph',
    'ctaText',
    'ctaLink'
];

const REQUIRED_BACKLOG_FIELDS = [
    'id',
    'categoryTag',
    'headline',
    'subHeadline',
    'paragraph',
    'ctaText',
    'ctaLink'
];

function checkEncoding(filePath, label, errors) {
    const raw = fs.readFileSync(filePath, 'utf8');
    const lines = raw.split('\n');
    lines.forEach((line, idx) => {
        if (line.includes('\uFFFD')) {
            errors.push(`${label}:${idx + 1}: contains UTF-8 replacement character (U+FFFD)`);
        }
        const escapeRegex = /\\\\?u([0-9a-fA-F]{4})/g;
        let match;
        while ((match = escapeRegex.exec(line)) !== null) {
            const code = parseInt(match[1], 16);
            if (code >= 0x0080) {
                errors.push(`${label}:${idx + 1}: escaped Unicode literal "${match[0]}" (must be plain UTF-8)`);
            }
        }
    });
    return raw;
}

function validateInternalUrl(url, validUrls, context, errors) {
    if (!url || typeof url !== 'string') {
        errors.push(`${context}: empty URL`);
        return;
    }
    const clean = url.trim();
    if (!clean.startsWith('/')) return; // External URLs allowed when explicitly external
    const pathWithoutHash = clean.split('#')[0].split('?')[0];
    if (!pathWithoutHash.endsWith('/')) {
        errors.push(`${context}: internal link "${clean}" must end with a trailing slash "/"`);
        return;
    }
    if (!validUrls.has(pathWithoutHash)) {
        errors.push(`${context}: internal link "${clean}" does not exist in public/sitemap.xml`);
    }
}

function validateLedger() {
    const errors = [];
    const { validUrls } = buildCatalogIndex();
    const seenIds = new Set();

    const files = [
        { path: LEDGER_NEWS_PATH, label: 'ledgerNews.json', required: REQUIRED_LIVE_FIELDS, isLive: true },
        { path: LEDGER_BACKLOG_PATH, label: 'ledgerBacklog.json', required: REQUIRED_BACKLOG_FIELDS, isLive: false }
    ];

    let totalItems = 0;

    for (const file of files) {
        if (!fs.existsSync(file.path)) {
            errors.push(`${file.label}: file missing at ${file.path}`);
            continue;
        }

        const raw = checkEncoding(file.path, file.label, errors);
        let parsed;
        try {
            parsed = JSON.parse(raw);
        } catch (err) {
            errors.push(`${file.label}: invalid JSON (${err.message})`);
            continue;
        }

        if (!Array.isArray(parsed)) {
            errors.push(`${file.label}: root JSON value must be an array`);
            continue;
        }

        parsed.forEach((item, index) => {
            totalItems++;
            const ctx = `${file.label}[${index}] (${item && item.id ? item.id : 'no-id'})`;
            if (!item || typeof item !== 'object') {
                errors.push(`${ctx}: item must be an object`);
                return;
            }

            for (const field of file.required) {
                if (!item[field] || typeof item[field] !== 'string' || !item[field].trim()) {
                    errors.push(`${ctx}: missing or empty required field "${field}"`);
                }
            }

            if (item.id) {
                if (seenIds.has(item.id)) {
                    errors.push(`${ctx}: duplicate id "${item.id}" across Ledger files`);
                }
                seenIds.add(item.id);
            }

            if (file.isLive && item.publishedDate && !/^\d{4}-\d{2}-\d{2}$/.test(item.publishedDate)) {
                errors.push(`${ctx}: publishedDate "${item.publishedDate}" must be YYYY-MM-DD`);
            }

            if (item.expiresAfter && !/^\d{4}-\d{2}-\d{2}$/.test(item.expiresAfter)) {
                errors.push(`${ctx}: expiresAfter "${item.expiresAfter}" must be YYYY-MM-DD`);
            }

            if (item.ctaLink) {
                if (item.ctaLink.startsWith('/')) {
                    validateInternalUrl(item.ctaLink, validUrls, `${ctx}.ctaLink`, errors);
                } else if (!item.isExternal) {
                    errors.push(`${ctx}.ctaLink: external URL "${item.ctaLink}" requires isExternal: true`);
                }
            }

            if (item.paragraph) {
                const mdLinkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
                let match;
                while ((match = mdLinkRegex.exec(item.paragraph)) !== null) {
                    const href = match[2].trim();
                    if (href.startsWith('/')) {
                        validateInternalUrl(href, validUrls, `${ctx}.paragraph link [${match[1]}]`, errors);
                    }
                }
            }
        });
    }

    if (errors.length > 0) {
        console.error(`❌ Ledger validation failed with ${errors.length} issue(s):`);
        errors.forEach(e => console.error(`   - ${e}`));
        process.exit(1);
    }

    console.log(`✅ Ledger validation passed (${seenIds.size} unique stories across live & backlog, all internal links verified).`);
}

validateLedger();
