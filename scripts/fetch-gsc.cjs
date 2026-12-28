#!/usr/bin/env node

/**
 * TLBC Google Search Console Query & URL Inspection Engine
 * Authenticates using the existing Service Account JWT without external dependencies.
 *
 * Usage:
 *   node scripts/fetch-gsc.cjs [days]              # Search performance dashboard (default: 28 days)
 *   node scripts/fetch-gsc.cjs inspect <url...>    # Live URL Inspection API check on 1+ URLs
 *   node scripts/fetch-gsc.cjs check-recent [N]    # Inspect all URLs from the last N submitted batches (default: 2)
 *   node scripts/fetch-gsc.cjs audit [--limit N]   # Audit public/sitemap.xml via URL Inspection API (saves scratch/gsc-audit-latest.json)
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const KEY_PATH = '/Users/thomas/Desktop/The Long Book Club Project/Web Docs/Important Keys/the-long-book-club-6661a0407573.json';
const PREFERRED_SITES = [
    'https://thelongbookclub.com/',
    'sc-domain:thelongbookclub.com'
];

const REPO_ROOT = path.resolve(__dirname, '..');
const SITEMAP_PATH = path.join(REPO_ROOT, 'public', 'sitemap.xml');
const TRACKER_PATH = path.join(REPO_ROOT, 'scripts', 'indexing-tracker.json');
const AUDIT_OUTPUT_PATH = path.join(REPO_ROOT, 'scratch', 'gsc-audit-latest.json');

async function getAccessToken(key) {
    const now = Math.floor(Date.now() / 1000);
    const header = { alg: 'RS256', typ: 'JWT' };
    const claimSet = {
        iss: key.client_email,
        scope: 'https://www.googleapis.com/auth/webmasters.readonly',
        aud: 'https://oauth2.googleapis.com/token',
        exp: now + 3600,
        iat: now
    };

    const b64Header = Buffer.from(JSON.stringify(header)).toString('base64url');
    const b64ClaimSet = Buffer.from(JSON.stringify(claimSet)).toString('base64url');
    const signInput = `${b64Header}.${b64ClaimSet}`;

    const signer = crypto.createSign('RSA-SHA256');
    signer.update(signInput);
    const signature = signer.sign(key.private_key, 'base64url');

    const jwt = `${signInput}.${signature}`;

    const res = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
            assertion: jwt
        })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(`Token exchange failed: ${JSON.stringify(data)}`);
    return data.access_token;
}

async function gscFetch(token, url, options = {}) {
    const res = await fetch(url, {
        ...options,
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            ...(options.headers || {})
        }
    });

    const text = await res.text();
    let data = {};
    try {
        data = text ? JSON.parse(text) : {};
    } catch {
        data = { raw: text };
    }

    if (!res.ok) {
        const msg = data?.error?.message || text || `HTTP ${res.status}`;
        const err = new Error(`GSC API error (${res.status}): ${msg}`);
        err.status = res.status;
        err.details = data;
        throw err;
    }
    return data;
}

async function resolveSite(token) {
    const data = await gscFetch(token, 'https://www.googleapis.com/webmasters/v3/sites');
    const entries = data.siteEntry || [];
    if (entries.length === 0) {
        throw new Error(
            'No verified Search Console properties visible to this service account yet. ' +
            'Confirm tlbc-analytics-reader@the-long-book-club.iam.gserviceaccount.com was added under GSC → Settings → Users and permissions (Full).'
        );
    }

    for (const pref of PREFERRED_SITES) {
        const match = entries.find(e => e.siteUrl === pref);
        if (match) return { site: match, allSites: entries };
    }
    return { site: entries[0], allSites: entries };
}

async function querySearchAnalytics(token, siteUrl, body) {
    const encoded = encodeURIComponent(siteUrl);
    return gscFetch(
        token,
        `https://www.googleapis.com/webmasters/v3/sites/${encoded}/searchAnalytics/query`,
        { method: 'POST', body: JSON.stringify(body) }
    );
}

async function listSitemaps(token, siteUrl) {
    const encoded = encodeURIComponent(siteUrl);
    return gscFetch(
        token,
        `https://www.googleapis.com/webmasters/v3/sites/${encoded}/sitemaps`
    );
}

async function inspectUrl(token, siteUrl, inspectionUrl, attempt = 1) {
    try {
        const data = await gscFetch(
            token,
            'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',
            {
                method: 'POST',
                body: JSON.stringify({
                    inspectionUrl,
                    siteUrl,
                    languageCode: 'en-US'
                })
            }
        );
        const idx = data.inspectionResult?.indexStatusResult || {};
        return {
            url: inspectionUrl,
            verdict: idx.verdict || 'UNKNOWN',
            coverageState: idx.coverageState || 'Unknown',
            indexingState: idx.indexingState || '',
            robotsTxtState: idx.robotsTxtState || '',
            pageFetchState: idx.pageFetchState || '',
            lastCrawlTime: idx.lastCrawlTime || null,
            googleCanonical: idx.googleCanonical || null,
            userCanonical: idx.userCanonical || null,
            referringUrls: idx.referringUrls || [],
            error: null
        };
    } catch (err) {
        if ((err.status === 429 || err.status >= 500) && attempt <= 4) {
            await new Promise(r => setTimeout(r, 1500 * attempt));
            return inspectUrl(token, siteUrl, inspectionUrl, attempt + 1);
        }
        return {
            url: inspectionUrl,
            verdict: 'ERROR',
            coverageState: err.message,
            lastCrawlTime: null,
            error: err.message
        };
    }
}

async function inspectBatch(token, siteUrl, urls, concurrency = 5, showProgress = false) {
    const results = new Array(urls.length);
    let cursor = 0;
    let completed = 0;

    async function worker() {
        while (cursor < urls.length) {
            const idx = cursor++;
            const url = urls[idx];
            results[idx] = await inspectUrl(token, siteUrl, url);
            completed++;
            if (showProgress && (completed % 25 === 0 || completed === urls.length)) {
                process.stderr.write(`\r   Inspected ${completed}/${urls.length} URLs...`);
            }
        }
    }

    const workers = Array.from({ length: Math.min(concurrency, urls.length) }, () => worker());
    await Promise.all(workers);
    if (showProgress) process.stderr.write('\n');
    return results;
}

function isoDateDaysAgo(daysAgo) {
    const d = new Date();
    d.setUTCHours(0, 0, 0, 0);
    d.setUTCDate(d.getUTCDate() - daysAgo);
    return d.toISOString().slice(0, 10);
}

function fmtPct(ratio) {
    return `${(ratio * 100).toFixed(1)}%`;
}

function fmtPctChange(curr, prev) {
    if (!prev) return curr > 0 ? ' (new)' : '';
    const pct = ((curr - prev) / prev) * 100;
    const sign = pct >= 0 ? '+' : '';
    return ` (${sign}${pct.toFixed(0)}% vs prior)`;
}

function truncate(str, maxLen) {
    if (!str) return '';
    return str.length > maxLen ? `${str.slice(0, maxLen - 1)}…` : str;
}

function shortPath(fullUrl) {
    return fullUrl.replace(/^https?:\/\/thelongbookclub\.com/, '') || '/';
}

function shortDate(iso) {
    return iso ? iso.slice(0, 10) : 'never';
}

function printInspectionTable(results) {
    const DIV = '='.repeat(92);
    const SUB = '-'.repeat(92);

    const byState = {};
    for (const r of results) {
        const key = r.coverageState || r.verdict;
        byState[key] = (byState[key] || 0) + 1;
    }

    console.log(`\nSummary (${results.length} URLs inspected):`);
    for (const [state, count] of Object.entries(byState).sort((a, b) => b[1] - a[1])) {
        const icon = state === 'Submitted and indexed' ? '✅' : (state.includes('indexed') ? '⏳' : '⚠️');
        console.log(`  ${icon} ${state}: ${count}`);
    }

    console.log(`\n${SUB}`);
    console.log('Status'.padEnd(36) + 'Last Crawl'.padEnd(13) + 'Path');
    console.log(SUB);
    for (const r of results) {
        const icon = r.coverageState === 'Submitted and indexed' ? '✅' : (r.verdict === 'ERROR' ? '❌' : '⏳');
        const label = `${icon} ${truncate(r.coverageState, 32)}`;
        console.log(
            label.padEnd(36) +
            shortDate(r.lastCrawlTime).padEnd(13) +
            shortPath(r.url)
        );
    }
    console.log(`${DIV}\n`);
}

async function runDashboard(token, site, allSites, days) {
    // GSC web search data lags ~2 days behind current UTC date
    const lag = 2;
    const endCurr = isoDateDaysAgo(lag);
    const startCurr = isoDateDaysAgo(lag + days - 1);
    const endPrev = isoDateDaysAgo(lag + days);
    const startPrev = isoDateDaysAgo(lag + days * 2 - 1);

    const [
        sitemapsRes,
        webCurrRes,
        webPrevRes,
        discoverRes,
        imageRes,
        queriesRes,
        pagesRes,
        strikingRes,
        countriesRes,
        devicesRes
    ] = await Promise.all([
        listSitemaps(token, site.siteUrl).catch(e => ({ error: e.message })),
        querySearchAnalytics(token, site.siteUrl, {
            startDate: startCurr,
            endDate: endCurr,
            searchType: 'web',
            rowLimit: 1
        }),
        querySearchAnalytics(token, site.siteUrl, {
            startDate: startPrev,
            endDate: endPrev,
            searchType: 'web',
            rowLimit: 1
        }),
        querySearchAnalytics(token, site.siteUrl, {
            startDate: startCurr,
            endDate: endCurr,
            searchType: 'discover',
            rowLimit: 1
        }).catch(() => ({ rows: [] })),
        querySearchAnalytics(token, site.siteUrl, {
            startDate: startCurr,
            endDate: endCurr,
            searchType: 'image',
            rowLimit: 1
        }).catch(() => ({ rows: [] })),
        querySearchAnalytics(token, site.siteUrl, {
            startDate: startCurr,
            endDate: endCurr,
            searchType: 'web',
            dimensions: ['query'],
            rowLimit: 20
        }),
        querySearchAnalytics(token, site.siteUrl, {
            startDate: startCurr,
            endDate: endCurr,
            searchType: 'web',
            dimensions: ['page'],
            rowLimit: 20
        }),
        querySearchAnalytics(token, site.siteUrl, {
            startDate: startCurr,
            endDate: endCurr,
            searchType: 'web',
            dimensions: ['query', 'page'],
            rowLimit: 500
        }),
        querySearchAnalytics(token, site.siteUrl, {
            startDate: startCurr,
            endDate: endCurr,
            searchType: 'web',
            dimensions: ['country'],
            rowLimit: 8
        }),
        querySearchAnalytics(token, site.siteUrl, {
            startDate: startCurr,
            endDate: endCurr,
            searchType: 'web',
            dimensions: ['device'],
            rowLimit: 5
        })
    ]);

    const DIV = '='.repeat(82);
    const SUB = '-'.repeat(82);

    console.log(`\n🔍 The Long Book Club — Google Search Console Report (${startCurr} → ${endCurr}, ${days}d)`);
    console.log(`Property: ${site.siteUrl} (${site.permissionLevel})`);
    if (allSites.length > 1) {
        console.log(`Other accessible properties: ${allSites.filter(s => s.siteUrl !== site.siteUrl).map(s => s.siteUrl).join(', ')}`);
    }
    console.log(DIV);

    // 1. Web Search Summary
    const curr = webCurrRes.rows?.[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 };
    const prev = webPrevRes.rows?.[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 };
    const disc = discoverRes.rows?.[0];
    const img = imageRes.rows?.[0];

    console.log(`\n📈 WEB SEARCH SUMMARY (vs prior ${days}d: ${startPrev} → ${endPrev})`);
    console.log(SUB);
    console.log(`🖱️  Clicks:       ${curr.clicks.toLocaleString()}${fmtPctChange(curr.clicks, prev.clicks)}`);
    console.log(`👁️  Impressions:  ${curr.impressions.toLocaleString()}${fmtPctChange(curr.impressions, prev.impressions)}`);
    console.log(`🎯 Avg CTR:      ${fmtPct(curr.ctr)} (prior: ${fmtPct(prev.ctr)})`);
    console.log(`📍 Avg Position: ${curr.position ? curr.position.toFixed(1) : '—'} (prior: ${prev.position ? prev.position.toFixed(1) : '—'})`);
    if (disc && (disc.clicks > 0 || disc.impressions > 0)) {
        console.log(`✨ Google Discover: ${disc.clicks.toLocaleString()} clicks | ${disc.impressions.toLocaleString()} impressions | ${fmtPct(disc.ctr)} CTR`);
    }
    if (img && (img.clicks > 0 || img.impressions > 0)) {
        console.log(`🖼️  Image Search:    ${img.clicks.toLocaleString()} clicks | ${img.impressions.toLocaleString()} impressions`);
    }

    // 2. Sitemaps
    console.log(`\n🗺️  SITEMAPS`);
    console.log(SUB);
    if (sitemapsRes.error) {
        console.log(`⚠️  Could not fetch sitemaps: ${sitemapsRes.error}`);
    } else if (sitemapsRes.sitemap && sitemapsRes.sitemap.length > 0) {
        for (const sm of sitemapsRes.sitemap) {
            const contents = (sm.contents || [])
                .map(c => `${c.type}: ${c.submitted ?? '?'} submitted`)
                .join(', ');
            console.log(`• ${sm.path}`);
            console.log(`  Last downloaded: ${shortDate(sm.lastDownloaded)} | Errors: ${sm.errors || 0} | Warnings: ${sm.warnings || 0}${contents ? ` | ${contents}` : ''}`);
        }
    } else {
        console.log('No sitemaps registered.');
    }

    // 3. Top Queries
    console.log(`\n🔎 TOP 20 WEB QUERIES`);
    console.log(SUB);
    console.log('Query'.padEnd(44) + 'Clicks'.padEnd(9) + 'Impr'.padEnd(10) + 'CTR'.padEnd(9) + 'Pos');
    console.log(SUB);
    for (const r of queriesRes.rows || []) {
        console.log(
            truncate(r.keys[0], 43).padEnd(44) +
            String(r.clicks).padEnd(9) +
            String(r.impressions).padEnd(10) +
            fmtPct(r.ctr).padEnd(9) +
            r.position.toFixed(1)
        );
    }

    // 4. Top Pages
    console.log(`\n📄 TOP 20 WEB PAGES`);
    console.log(SUB);
    console.log('Page'.padEnd(48) + 'Clicks'.padEnd(8) + 'Impr'.padEnd(9) + 'CTR'.padEnd(8) + 'Pos');
    console.log(SUB);
    for (const r of pagesRes.rows || []) {
        console.log(
            truncate(shortPath(r.keys[0]), 47).padEnd(48) +
            String(r.clicks).padEnd(8) +
            String(r.impressions).padEnd(9) +
            fmtPct(r.ctr).padEnd(8) +
            r.position.toFixed(1)
        );
    }

    // 5. Striking Distance Queries (Positions 5 - 20 with strong impressions)
    const striking = (strikingRes.rows || [])
        .filter(r => r.position >= 5 && r.position <= 20 && r.impressions >= 15)
        .sort((a, b) => b.impressions - a.impressions)
        .slice(0, 15);

    console.log(`\n🎯 STRIKING DISTANCE OPPORTUNITIES (Pos 5–20, sorted by impressions)`);
    console.log(SUB);
    if (striking.length > 0) {
        console.log('Query'.padEnd(36) + 'Pos'.padEnd(7) + 'Impr'.padEnd(8) + 'Clicks'.padEnd(8) + 'Page');
        console.log(SUB);
        for (const r of striking) {
            console.log(
                truncate(r.keys[0], 35).padEnd(36) +
                r.position.toFixed(1).padEnd(7) +
                String(r.impressions).padEnd(8) +
                String(r.clicks).padEnd(8) +
                truncate(shortPath(r.keys[1]), 23)
            );
        }
    } else {
        console.log('No qualifying striking-distance queries in this window.');
    }

    // 6. Countries & Devices
    console.log(`\n🌍 TOP COUNTRIES & 📱 DEVICES (Web Search)`);
    console.log(SUB);
    const countryLine = (countriesRes.rows || [])
        .map(r => `${r.keys[0].toUpperCase()}: ${r.clicks}c / ${r.impressions}i`)
        .join('  |  ');
    const deviceLine = (devicesRes.rows || [])
        .map(r => `${r.keys[0].toLowerCase()}: ${r.clicks}c (${r.impressions}i, pos ${r.position.toFixed(1)})`)
        .join('  |  ');
    if (countryLine) console.log(`Countries: ${countryLine}`);
    if (deviceLine) console.log(`Devices:   ${deviceLine}`);
    console.log(`${DIV}\n`);
}

function readSitemapUrls() {
    if (!fs.existsSync(SITEMAP_PATH)) {
        throw new Error(`Sitemap not found at ${SITEMAP_PATH}`);
    }
    const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
    const matches = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)];
    return matches.map(m => m[1].trim());
}

async function runAudit(token, site, limitArg) {
    const allUrls = readSitemapUrls();
    const urls = limitArg ? allUrls.slice(0, limitArg) : allUrls;

    console.log(`\n🔎 Auditing ${urls.length} of ${allUrls.length} sitemap URLs via GSC URL Inspection API...`);
    console.log(`   (Google quota: 2,000 inspections/day per property)`);

    const results = await inspectBatch(token, site.siteUrl, urls, 15, true);

    fs.mkdirSync(path.dirname(AUDIT_OUTPUT_PATH), { recursive: true });
    const summaryCounts = {};
    for (const r of results) {
        const key = r.coverageState || r.verdict;
        summaryCounts[key] = (summaryCounts[key] || 0) + 1;
    }

    const unindexed = results.filter(r => r.coverageState !== 'Submitted and indexed');

    const payload = {
        auditedAt: new Date().toISOString(),
        siteUrl: site.siteUrl,
        totalSitemapUrls: allUrls.length,
        totalInspected: results.length,
        summaryCounts,
        unindexedCount: unindexed.length,
        unindexed,
        results
    };
    fs.writeFileSync(AUDIT_OUTPUT_PATH, JSON.stringify(payload, null, 2));

    console.log(`\n📊 LIVE GSC AUDIT SUMMARY (${results.length} inspected)`);
    console.log('='.repeat(78));
    for (const [state, count] of Object.entries(summaryCounts).sort((a, b) => b[1] - a[1])) {
        const icon = state === 'Submitted and indexed' ? '✅' : (state.includes('not indexed') ? '⏳' : '⚠️');
        console.log(`  ${icon} ${state}: ${count}`);
    }
    console.log(`\n💾 Full results saved to scratch/gsc-audit-latest.json`);

    if (unindexed.length > 0) {
        console.log(`\n📌 Unindexed URLs (showing up to 25 of ${unindexed.length}):`);
        console.log('-'.repeat(78));
        for (const r of unindexed.slice(0, 25)) {
            console.log(`  • [${truncate(r.coverageState, 34)}] ${r.url}`);
        }
    } else {
        console.log('\n🎉 Every inspected URL is Submitted and indexed!');
    }
    console.log('');
}

async function main() {
    if (!fs.existsSync(KEY_PATH)) {
        console.error(`❌ Key file missing at ${KEY_PATH}`);
        process.exit(1);
    }

    const key = JSON.parse(fs.readFileSync(KEY_PATH, 'utf8'));
    const token = await getAccessToken(key);
    const { site, allSites } = await resolveSite(token);

    const args = process.argv.slice(2);
    const cmd = args[0];

    if (cmd === 'inspect') {
        const urls = args.slice(1);
        if (urls.length === 0) {
            console.error('Usage: node scripts/fetch-gsc.cjs inspect <url1> [url2 ...]');
            process.exit(1);
        }
        console.log(`\n🔎 Inspecting ${urls.length} URL(s) on ${site.siteUrl}...`);
        const results = await inspectBatch(token, site.siteUrl, urls, 5, false);
        printInspectionTable(results);
        return;
    }

    if (cmd === 'check-recent') {
        const n = args[1] ? parseInt(args[1], 10) : 2;
        const tracker = JSON.parse(fs.readFileSync(TRACKER_PATH, 'utf8'));
        const recent = (tracker.submittedLog || []).slice(-n);
        const urlSet = new Set();
        for (const b of recent) {
            for (const u of b.urls || []) urlSet.add(u);
        }
        const urls = [...urlSet];
        console.log(`\n🔎 Checking ${urls.length} unique URLs from the last ${recent.length} submitted batches:`);
        for (const b of recent) console.log(`   • ${b.date}: ${b.label}`);
        const results = await inspectBatch(token, site.siteUrl, urls, 5, true);
        printInspectionTable(results);
        return;
    }

    if (cmd === 'audit') {
        const limitIdx = args.indexOf('--limit');
        const limit = limitIdx !== -1 ? parseInt(args[limitIdx + 1], 10) : null;
        await runAudit(token, site, Number.isFinite(limit) ? limit : null);
        return;
    }

    const days = cmd ? parseInt(cmd, 10) : 28;
    if (Number.isNaN(days) || days < 1) {
        console.error('Usage: node scripts/fetch-gsc.cjs [days | inspect <urls...> | check-recent [N] | audit [--limit N]]');
        process.exit(1);
    }

    await runDashboard(token, site, allSites, days);
}

main().catch(err => {
    console.error(`\n❌ GSC Error: ${err.message}\n`);
    process.exit(1);
});
