
const fs = require('fs');
const path = require('path');

const DIST_DIR = path.join(__dirname, '../dist');
const BOOKS_FILE = path.join(__dirname, '../src/data/books.ts');
const REVIEWS_FILE = path.join(__dirname, '../src/data/reviews.ts');
const JOURNAL_FILE = path.join(__dirname, '../src/data/journal.ts');
const LEDGER_FILE = path.join(__dirname, '../src/data/ledgerNews.json');
const LEDGER_ITEMS_PER_PAGE = 12;
const GENRE_DATA_FILE = path.join(__dirname, '../src/data/genreData.ts');
const COLLECTIONS_FILE = path.join(__dirname, '../src/data/collections.ts');
const TEMPLATE_FILE = path.join(DIST_DIR, 'index.html');
const BASE_URL = 'https://thelongbookclub.com';

/**
 * Extracts field values from a TypeScript block.
 * Enhanced to handle multi-line content for body injection.
 */
function extractField(content, fieldName, stripHtml = true) {
    const regex = new RegExp(`["']?${fieldName}["']?\\s*:\\s*(['"\`])((?:\\\\.|(?!\\1)[\\s\\S])*?)\\1`, 'm');
    const match = content.match(regex);
    if (!match) return null;
    
    let val = match[2];
    val = val.replace(/\\(['"`])/g, '$1')
             .replace(/\\n/g, '\n')
             .replace(/\\t/g, '\t');
             
    if (stripHtml) {
        return val.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    }
    return val.trim();
}

/**
 * Parses both array and single string formats for the genre field.
 */
function extractGenre(block) {
    const match = block.match(/genre:\s*(\[[^\]]+\]|'[^']+'|"[^"]+")/);
    if (!match) return ['Fiction'];
    const raw = match[1];
    if (raw.startsWith('[')) {
        return raw.replace(/[\[\]'"]/g, '').split(',').map(g => g.trim()).filter(Boolean);
    } else {
        return [raw.replace(/['"]/g, '').trim()];
    }
}

/**
 * Parses a standard string array from a TypeScript block.
 */
function extractArray(content, fieldName) {
    const match = content.match(/bookIds:\s*\[([^\]]+)\]/m);
    if (!match) return [];
    return match[1].replace(/['"\s]/g, '').split(',').filter(Boolean);
}

/**
 * Simple HTML escape
 */
function escapeHtml(text) {
    if (!text) return '';
    return text.replace(/&/g, '&amp;')
               .replace(/</g, '&lt;')
               .replace(/>/g, '&gt;')
               .replace(/"/g, '&quot;')
               .replace(/'/g, '&#039;');
}

/**
 * Ensures internal TLBC URLs always end with a trailing slash for Hostinger/Googlebot compatibility.
 */
function normalizeInternalUrl(url) {
    if (!url) return '';
    let clean = url.trim();
    const isInternal = clean.startsWith('/') || clean.startsWith(BASE_URL);
    if (isInternal && !clean.endsWith('/') && !clean.includes('?') && !clean.includes('#')) {
        clean += '/';
    }
    return clean;
}

/**
 * Safely formats review/journal body text into crawlable HTML paragraphs while preserving
 * both HTML <a href="..."> links and Markdown [text](url) links as real <a> tags.
 */
function formatRichTextHtml(text) {
    if (!text) return '';
    const customBlocks = [];

    // Capture companion card markdown: • ![alt](imgSrc) restText
    let processed = text.replace(/(?:^|\n|<br\s*\/?>)\s*•\s*!\[([^\]]*)\]\(([^)]+)\)\s*([^\n\r]+)/g, (_, alt, imgSrc, restText) => {
        const firstLinkMatch = restText.match(/\[[^\]]+\]\(([^)]+)\)/);
        const coverUrl = firstLinkMatch ? firstLinkMatch[1] : null;
        let processedRest = restText
            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
            .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer nofollow" style="color: var(--color-primary); text-decoration: underline;">$1</a>');

        const imgHtml = `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(alt)}" style="width: 68px; height: 68px; border-radius: 6px; box-shadow: 0 4px 12px rgba(0,0,0,0.14); object-fit: cover; display: block;" />`;
        const linkedCover = coverUrl
            ? `<a href="${escapeHtml(coverUrl)}" target="_blank" rel="noopener noreferrer nofollow" style="flex-shrink: 0; display: block;">${imgHtml}</a>`
            : `<div style="flex-shrink: 0;">${imgHtml}</div>`;

        const block = `<div class="companion-audiobook-card" style="display: flex; align-items: flex-start; gap: 14px; margin: 0.85rem 0; padding: 12px; background: rgba(0,0,0,0.025); border: 1px solid rgba(0,0,0,0.07); border-radius: 8px;">${linkedCover}<div style="flex: 1; min-width: 0; font-size: 0.88em; line-height: 1.55;">${processedRest}</div></div>`;
        const token = `%%TLBC_CUSTOM_${customBlocks.length}%%`;
        customBlocks.push(block);
        return token;
    });

    const links = [];

    // 1. Capture existing HTML <a href="...">label</a> tags
    processed = processed.replace(/<a\s+[^>]*href=(?:\\?["'])([^"'\s\\]+)(?:\\?["'])[^>]*>([\s\S]*?)<\/a>/gi, (_, url, label) => {
        const token = `%%TLBC_LINK_${links.length}%%`;
        const cleanLabel = label.replace(/<[^>]*>/g, '').trim();
        links.push(`<a href="${escapeHtml(normalizeInternalUrl(url))}">${escapeHtml(cleanLabel)}</a>`);
        return token;
    });

    // 2. Capture Markdown [label](url) links
    processed = processed.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
        const token = `%%TLBC_LINK_${links.length}%%`;
        links.push(`<a href="${escapeHtml(normalizeInternalUrl(url))}">${escapeHtml(label.trim())}</a>`);
        return token;
    });

    // 3. Escape remaining text safely
    processed = escapeHtml(processed);

    // 4. Convert basic Markdown bold **text** and italic *text* to HTML
    processed = processed.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    processed = processed.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '<em>$1</em>');

    // 5. Restore crawlable <a> tags
    links.forEach((htmlLink, idx) => {
        processed = processed.replace(`%%TLBC_LINK_${idx}%%`, htmlLink);
    });

    // 6. Restore customBlocks
    customBlocks.forEach((blockHtml, idx) => {
        processed = processed.replace(`%%TLBC_CUSTOM_${idx}%%`, blockHtml);
    });

    return processed;
}

/**
 * Converts audiobook length string (e.g., "67h", "52h 41m") to ISO 8601 duration format (e.g., "PT67H", "PT52H41M").
 */
function convertLengthToIso8601(lengthStr) {
    if (!lengthStr) return null;
    const hoursMatch = lengthStr.match(/(\d+)\s*h/);
    const minutesMatch = lengthStr.match(/(\d+)\s*m/);
    let iso = 'PT';
    if (hoursMatch) iso += `${hoursMatch[1]}H`;
    if (minutesMatch) iso += `${minutesMatch[1]}M`;
    return iso === 'PT' ? null : iso;
}

/**
 * Safely parses a static exported TypeScript array literal (e.g. genreData, collections).
 */
function parseExportedTsArray(fileContent, exportName) {
    if (!fileContent) return [];
    const marker = new RegExp(`export\\s+const\\s+${exportName}\\b[^=]*=\\s*\\[`);
    const match = marker.exec(fileContent);
    if (!match) return [];
    const startIdx = match.index + match[0].length - 1;
    if (startIdx === -1) return [];

    let depth = 0;
    let inString = null;
    let escaped = false;
    let endIdx = -1;
    for (let i = startIdx; i < fileContent.length; i++) {
        const ch = fileContent[i];
        if (inString) {
            if (escaped) {
                escaped = false;
            } else if (ch === '\\') {
                escaped = true;
            } else if (ch === inString) {
                inString = null;
            }
            continue;
        }
        if (ch === "'" || ch === '"' || ch === '`') {
            inString = ch;
        } else if (ch === '[') {
            depth++;
        } else if (ch === ']') {
            depth--;
            if (depth === 0) {
                endIdx = i;
                break;
            }
        }
    }
    if (endIdx === -1) return [];
    try {
        const arrLiteral = fileContent.slice(startIdx, endIdx + 1);
        return new Function(`return (${arrLiteral})`)();
    } catch (e) {
        console.warn(`⚠️ Failed to parse ${exportName}:`, e.message);
        return [];
    }
}

function stripMarkdownForSchema(text) {
    if (!text) return '';
    return text
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/\*([^*]+)\*/g, '$1')
        .replace(/\s+/g, ' ')
        .trim();
}

function buildFaqSchemaNode(faqs) {
    if (!Array.isArray(faqs) || faqs.length === 0) return null;
    return {
        '@type': 'FAQPage',
        mainEntity: faqs.map(item => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
                '@type': 'Answer',
                text: stripMarkdownForSchema(item.answer)
            }
        }))
    };
}

function buildFaqSectionHtml(faqs, heading = 'Frequently Asked Questions') {
    if (!Array.isArray(faqs) || faqs.length === 0) return '';
    const itemsHtml = faqs.map(item => `
        <details open>
            <summary><strong>${escapeHtml(item.question)}</strong></summary>
            <p>${formatRichTextHtml(item.answer)}</p>
        </details>
    `).join('');
    return `<section class="curator-faq" style="margin-top: 2rem;"><h2>${escapeHtml(heading)}</h2>${itemsHtml}</section>`;
}

async function prerender() {
    console.log('🚀 Starting "Thick" Prerender for SEO Restoration...');

    if (!fs.existsSync(TEMPLATE_FILE)) {
        console.error('❌ dist/index.html not found. Run build first.');
        process.exit(1);
    }

    const template = fs.readFileSync(TEMPLATE_FILE, 'utf-8');
    const booksContent = fs.readFileSync(BOOKS_FILE, 'utf-8');
    const reviewsContent = fs.existsSync(REVIEWS_FILE) ? fs.readFileSync(REVIEWS_FILE, 'utf-8') : '';
    const genreDataContent = fs.existsSync(GENRE_DATA_FILE) ? fs.readFileSync(GENRE_DATA_FILE, 'utf-8') : '';

    // 1. Parse Reviews into a Map
    const reviewsMap = new Map();
    if (reviewsContent) {
        const reviewRegex = /^\s*(?:"([^"\r\n]+)"|'([^'\r\n]+)')\s*:\s*\{([\s\S]*?)(?=^\s*(?:"[^"\r\n]+"|'[^'\r\n]+')\s*:\s*\{|^\s*\};\s*$)/gm;
        let match;
        while ((match = reviewRegex.exec(reviewsContent)) !== null) {
            const title = match[1] || match[2];
            const block = match[3];
            reviewsMap.set(title, {
                curatorNote: extractField(block, 'curatorNote', false),
                curatorTitle: extractField(block, 'curatorTitle'),
                narrator: extractField(block, 'narrator'),
                soundCheck: extractField(block, 'soundCheck', false),
                longBookClubTake: extractField(block, 'longBookClubTake', false)
            });
        }
    }

    // 2. Parse Genre Data into a Map
    const genreMetaMap = new Map();
    if (genreDataContent) {
        const parsedGenres = parseExportedTsArray(genreDataContent, 'genreData');
        for (const item of parsedGenres) {
            if (item && item.genre) {
                genreMetaMap.set(item.genre, {
                    metaTitle: item.metaTitle,
                    metaDescription: item.metaDescription,
                    intro: item.intro,
                    faqs: Array.isArray(item.faqs) ? item.faqs : []
                });
            }
        }
    }

    // --- Book Prerendering ---
    const allBooks = [];
    const booksStartIndex = booksContent.indexOf('const baseBooks: Book[] = [');
    if (booksStartIndex !== -1) {
        const arrayContent = booksContent.substring(booksStartIndex);
        const bookBlocks = arrayContent.split(/(?:\n    \{)/gm).slice(1);
        for (const block of bookBlocks) {
            const cleanBlock = block.split(/\n    \}/)[0];
            const slug = extractField(cleanBlock, 'slug');
            if (!slug) continue;

            const id = extractField(cleanBlock, 'id');
            const title = extractField(cleanBlock, 'title') || 'The Long Book Club';
            const author = extractField(cleanBlock, 'author');
            const bookDesc = extractField(cleanBlock, 'description', false);
            const coverUrl = extractField(cleanBlock, 'coverUrl') || '/assets/social-share-2.jpg';
            const narrator = extractField(cleanBlock, 'narrator');
            const length = extractField(cleanBlock, 'length');
            const genres = extractGenre(cleanBlock);
            const affiliateLink = extractField(cleanBlock, 'affiliateLink');
            const teaserTitle = extractField(cleanBlock, 'teaserTitle');
            const teaser = extractField(cleanBlock, 'teaser');
            const cardOverview = extractField(cleanBlock, 'cardOverview');
            const audioPreviewUrl = extractField(cleanBlock, 'audioPreviewUrl');
            const isPreOrder = /\bisPreOrder:\s*true\b/.test(cleanBlock);
            const releaseDate = extractField(cleanBlock, 'releaseDate');

            let graphicAudioParts = [];
            const gaMatch = cleanBlock.match(/graphicAudioParts:\s*(\[\s*\{[\s\S]*?\}\s*\])(?=\s*,\s*relatedBookIds)/);
            if (gaMatch) {
                try {
                    const fn = new Function(`return ${gaMatch[1]}`);
                    graphicAudioParts = fn();
                } catch (e) {}
            }

            const lengthHoursMatch = cleanBlock.match(/lengthHours:\s*([0-9.]+)/);
            const lengthHours = lengthHoursMatch ? parseFloat(lengthHoursMatch[1]) : 0;
            const reviewNarrator = reviewsMap.get(title)?.narrator;
            const effectiveNarrator = reviewNarrator || narrator;

            allBooks.push({
                id,
                slug,
                title,
                author,
                description: bookDesc,
                coverUrl,
                narrator: effectiveNarrator,
                length,
                lengthHours,
                genres,
                affiliateLink,
                teaserTitle,
                teaser,
                cardOverview,
                graphicAudioParts,
                audioPreviewUrl,
                isPreOrder,
                releaseDate
            });
        }
    }

    // Pre-parse Curated Collections so book detail pages can emit bidirectional hub links
    const earlyCollectionsContent = fs.existsSync(COLLECTIONS_FILE) ? fs.readFileSync(COLLECTIONS_FILE, 'utf-8') : '';
    const bookToCollectionsMap = new Map();
    if (earlyCollectionsContent) {
        const cBlocksEarly = extractAllBlocks(earlyCollectionsContent);
        for (const cb of cBlocksEarly) {
            const cSlug = extractField(cb, 'slug');
            const cTitle = extractField(cb, 'cardTitle') || extractField(cb, 'title');
            const idsMatch = cb.match(/bookIds:\s*\[([^\]]*)\]/);
            if (cSlug && cTitle && idsMatch) {
                const ids = [...idsMatch[1].matchAll(/['"](\d+)['"]/g)].map(m => m[1]);
                for (const bId of ids) {
                    if (!bookToCollectionsMap.has(bId)) bookToCollectionsMap.set(bId, []);
                    bookToCollectionsMap.get(bId).push({ slug: cSlug, title: cTitle });
                }
            }
        }
    }

    let bookCount = 0;
    for (const book of allBooks) {
        const { id: bookId, slug, title, author, description: bookDesc, coverUrl, narrator: bookNarrator, length, genres, affiliateLink, graphicAudioParts, audioPreviewUrl, isPreOrder, releaseDate } = book;
        const genreRaw = genres.join(', ');
        const bookCollections = bookToCollectionsMap.get(bookId) || [];

        const review = reviewsMap.get(title);
        const narrator = (review && review.narrator) ? review.narrator : bookNarrator;
        let seoDescription = (review && review.curatorNote) ? review.curatorNote : (bookDesc || 'Curated long audiobooks.');
        seoDescription = seoDescription.replace(/<[^>]*>/g, ' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s+/g, ' ').trim();
        if (seoDescription.length > 250) seoDescription = seoDescription.substring(0, 247) + '...';

        const absoluteCoverUrl = coverUrl.startsWith('http') ? coverUrl : BASE_URL + coverUrl;
        const absoluteUrl = BASE_URL + '/book/' + slug + '/';

        const formattedCuratorNote = (review && review.curatorNote)
            ? review.curatorNote.split('\n\n').map(p => `<p>${formatRichTextHtml(p.trim())}</p>`).join('')
            : '';

        // Injection Content (Visible Body)
        const bodyContent = `
            <div id="no-js-content" style="max-width: 800px; margin: 0 auto; padding: 20px; font-family: sans-serif;">
                <h1>${escapeHtml(title)}</h1>
                ${isPreOrder ? `<p><strong>2027 Audiobook Pre-Order${releaseDate ? ` · Releases ${escapeHtml(releaseDate)}` : ''}</strong></p>` : ''}
                <p><strong>Author:</strong> ${escapeHtml(author)} | <strong>Narrator:</strong> ${escapeHtml(narrator)}</p>
                <p><strong>Runtime:</strong> ${escapeHtml(length)} | <strong>Genre:</strong> ${escapeHtml(genreRaw)}</p>
                <hr />
                <div class="book-description">
                    <h2>About this Audiobook</h2>
                    <p>${formatRichTextHtml(bookDesc)}</p>
                </div>
                ${review ? `
                <div class="curator-review" style="background: #f9f9f9; padding: 15px; border-radius: 8px; margin-top: 20px;">
                    <h2>${escapeHtml(review.curatorTitle || "Our Curator's Review")}</h2>
                    ${formattedCuratorNote}
                </div>
                ${review.soundCheck ? `
                <div class="narrator-soundcheck" style="background: #f4f4f4; padding: 15px; border-radius: 8px; margin-top: 20px;">
                    <h3>Narrator Soundcheck: ${escapeHtml(narrator)}</h3>
                    <p>${formatRichTextHtml(review.soundCheck)}</p>
                    <p style="font-size: 0.85em; font-style: italic; opacity: 0.8; margin-top: 8px;">*Note: Narrators may differ across regional releases and audiobook editions.</p>
                </div>
                ` : ''}
                ` : ''}
                ${bookCollections.length > 0 ? `
                <div class="featured-collections" style="margin-top: 20px; padding-top: 12px; border-top: 1px solid #ddd;">
                    <h3>${bookCollections.length === 1 ? 'Featured in Curated Collection' : 'Featured in Curated Collections'}</h3>
                    <ul>
                        ${bookCollections.map(c => `<li><a href="/collections/${c.slug}/">${escapeHtml(c.title)}</a></li>`).join('')}
                    </ul>
                </div>
                ` : ''}
                ${graphicAudioParts && graphicAudioParts.length > 0 ? `
                <div class="graphic-audio-editions" style="background: #eef4f1; padding: 15px; border-radius: 8px; margin-top: 20px; border-left: 4px solid #2c5143;">
                    <h3 style="margin-top: 0; color: #2c5143;">Graphic Audio Dramatized Editions</h3>
                    <p style="margin-bottom: 8px;">Full-cast dramatizations with sound effects and cinematic scoring:</p>
                    <ul style="margin: 0; padding-left: 20px;">
                        ${graphicAudioParts.map(p => `<li><a href="${escapeHtml(p.affiliateLink)}" target="_blank" rel="noopener noreferrer nofollow">${escapeHtml(p.title)} on Audible</a></li>`).join('')}
                    </ul>
                </div>
                ` : ''}
                <div class="interactive-listening-tools" style="background: #fafaf6; padding: 15px; border-radius: 8px; margin-top: 20px; border: 1px solid #e2dec9;">
                    <h3 style="margin-top: 0; color: #2c5143;">Where to Listen &amp; Interactive Calculators</h3>
                    <p style="margin-bottom: 0;">At ${escapeHtml(length)}, ${escapeHtml(title)} works out to <strong>£${(8.99 / (book.lengthHours > 0 ? book.lengthHours : 1)).toFixed(2)}/hr</strong> with one Audible credit (permanent ownership). Compare Audible vs. Spotify monthly plans and calculate your daily commute duration above, or read our <a href="/journal/spotify-vs-audible-for-40-hour-audiobooks/">Spotify vs. Audible long-audiobook guide</a>${audioPreviewUrl ? ' alongside verified audio sample previews' : ''}.</p>
                </div>
            </div>
        `;

        // JSON-LD
        const offerAvailability = isPreOrder ? "https://schema.org/PreOrder" : "https://schema.org/InStock";
        const offers = [];
        if (affiliateLink) {
            offers.push({
                "@type": "Offer",
                "name": "Audible",
                "url": affiliateLink,
                "offeredBy": { "@type": "Organization", "name": "Audible" },
                "price": "0.00",
                "priceCurrency": "GBP",
                "availability": offerAvailability
            });
        }
        if (graphicAudioParts && graphicAudioParts.length > 0) {
            for (const part of graphicAudioParts) {
                offers.push({
                    "@type": "Offer",
                    "name": `Audible (${part.title})`,
                    "url": part.affiliateLink,
                    "offeredBy": { "@type": "Organization", "name": "Audible" },
                    "price": "0.00",
                    "priceCurrency": "GBP",
                    "availability": offerAvailability
                });
            }
        }

        const isPlaceholderNarrator = !narrator || /^(tba|tbd|to be announced|to be confirmed)$/i.test(narrator.trim());
        const jsonLd = {
            "@context": "https://schema.org",
            "@type": "Audiobook",
            "name": title,
            "author": { "@type": "Person", "name": author },
            "description": seoDescription,
            "image": absoluteCoverUrl,
            "genre": genres,
            ...(!isPlaceholderNarrator && { "readBy": { "@type": "Person", "name": narrator } }),
            "url": absoluteUrl
        };

        const duration = convertLengthToIso8601(length);
        if (duration) jsonLd.duration = duration;
        if (offers.length > 0) jsonLd.offers = offers;
        if (audioPreviewUrl) {
            jsonLd.audio = {
                "@type": "AudioObject",
                "name": `${title} (Narrator Audio Sample)`,
                "contentUrl": audioPreviewUrl,
                "encodingFormat": "audio/mp4"
            };
        }

        if (review) {
            jsonLd.review = {
                "@type": "Review",
                "author": { "@type": "Person", "name": "The Long Book Club Curator" },
                "reviewBody": review.curatorNote.replace(/<[^>]*>/g, ' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s+/g, ' ').trim(),
                "reviewRating": {
                    "@type": "Rating",
                    "bestRating": "5",
                    "ratingValue": "5",
                    "worstRating": "1"
                }
            };
        }

        let html = template;
        html = html.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(title)} | The Long Book Club</title>`);
        html = html.replace(/<meta name="description" content="[^"]+" \/>/, `<meta name="description" content="${escapeHtml(seoDescription)}" />`);
        // OG tags
        html = html.replace(/<meta property="og:title" content="[^"]+" \/>/, `<meta property="og:title" content="${escapeHtml(title)}" />`);
        html = html.replace(/<meta property="og:description" content="[^"]+" \/>/, `<meta property="og:description" content="${escapeHtml(seoDescription)}" />`);
        html = html.replace(/<meta property="og:image" content="[^"]+" \/>/, `<meta property="og:image" content="${absoluteCoverUrl}" />`);
        html = html.replace(/<meta property="og:url" content="[^"]+" \/>/, `<meta property="og:url" content="${absoluteUrl}" />`);
        html = html.replace(/<link rel="canonical" href="[^"]+" \/>/, `<link rel="canonical" href="${absoluteUrl}" />`);

        // Twitter Card tags
        html = html.replace(/<meta name="twitter:title" content="[^"]+" \/>/, `<meta name="twitter:title" content="${escapeHtml(title)}" />`);
        html = html.replace(/<meta name="twitter:description" content="[^"]+" \/>/, `<meta name="twitter:description" content="${escapeHtml(seoDescription)}" />`);
        html = html.replace(/<meta name="twitter:image" content="[^"]+" \/>/, `<meta name="twitter:image" content="${absoluteCoverUrl}" />`);

        // Inject Body Content
        html = html.replace('<!-- SEO_CONTENT_HOLDER -->', bodyContent);
        
        // Inject JSON-LD
        html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script></head>`);

        const outDir = path.join(DIST_DIR, 'book', slug);
        if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
        fs.writeFileSync(path.join(outDir, 'index.html'), html);
        bookCount++;
    }
    console.log(`✅ Prerendered ${bookCount} "Thick" book pages.`);

    // --- Journal Prerendering ---
    if (fs.existsSync(JOURNAL_FILE)) {
        const journalContent = fs.readFileSync(JOURNAL_FILE, 'utf-8');
        // Only prerender active journalPosts, ignore stagedJournalPosts
        const activeSection = journalContent.split('export const journalPosts: JournalPost[] =')[1] || journalContent;
        const jBlocks = activeSection.split(/(?:\s*\{)/gm).slice(1);
        let jCount = 0;

        for (const block of jBlocks) {
            const cleanBlock = block.split(/^\s*\}/gm)[0];
            const slug = extractField(cleanBlock, 'slug');
            if (!slug) continue;

            const title = extractField(cleanBlock, 'title');
            const customMetaTitle = extractField(cleanBlock, 'metaTitle');
            const customMetaDesc = extractField(cleanBlock, 'metaDescription');
            const excerpt = extractField(cleanBlock, 'excerpt');
            const fullContent = extractField(cleanBlock, 'content', false);
            const author = extractField(cleanBlock, 'author') || 'The Long Book Club';
            const date = extractField(cleanBlock, 'date');
            const updatedDate = extractField(cleanBlock, 'updatedDate') || date;
            const coverUrl = extractField(cleanBlock, 'coverUrl') || '/assets/social-share-2.jpg';

            const absoluteUrl = BASE_URL + '/journal/' + slug + '/';
            const absoluteCoverUrl = coverUrl.startsWith('http') ? coverUrl : BASE_URL + coverUrl;
            const seoTitle = customMetaTitle || (title.length <= 42 ? `${title} | The Long Book Club` : `${title} | TLBC`);
            const seoDesc = customMetaDesc || excerpt;

            const formatJournalBlock = (rawBlock) => {
                const trimmed = rawBlock.trim();
                if (!trimmed) return '';
                if (trimmed.startsWith('[Book: ') && trimmed.endsWith(']')) {
                    const bookSlug = trimmed.replace('[Book: ', '').replace(']', '').trim();
                    const b = allBooks.find(item => item.slug === bookSlug);
                    if (b) {
                        return `<div class="inline-book-card" style="margin: 2rem 0; background: #fff; border: 1px solid #eee; border-radius: 8px; overflow: hidden; display: flex; flex-direction: row; align-items: stretch;">
                            <div style="width: 120px; height: 120px; flex-shrink: 0;">
                                <img src="${b.coverUrl}" alt="${escapeHtml(b.title)}" style="width: 100%; height: 100%; object-fit: cover;" />
                            </div>
                            <div style="padding: 1rem 1.5rem; display: flex; flex-direction: column; justify-content: center; text-align: left;">
                                <h4 style="margin: 0 0 0.5rem 0; font-size: 1.2rem; color: #2c5143;">${escapeHtml(b.title)}</h4>
                                <p style="margin: 0 0 0.5rem 0; font-size: 0.95rem; color: #666;">${escapeHtml(b.author)} • ${escapeHtml(b.length)}</p>
                                <a href="/book/${b.slug}/" style="color: #e56a4e; font-weight: bold; text-decoration: none;">View Book Details &rarr;</a>
                            </div>
                        </div>`;
                    }
                }
                if (/^[-*_]{3,}$/.test(trimmed)) return '<hr />';
                if (trimmed.startsWith('> ')) {
                    const quoteText = trimmed.split('\n').map(l => l.replace(/^>\s?/, '')).join('<br />');
                    return `<blockquote><p>${formatRichTextHtml(quoteText)}</p></blockquote>`;
                }
                const lines = trimmed.split('\n');
                const headingMatch = lines[0].match(/^(#{2,4})\s+(.+)$/);
                if (headingMatch) {
                    const level = headingMatch[1].length;
                    const headingHtml = `<h${level}>${formatRichTextHtml(headingMatch[2].trim())}</h${level}>`;
                    const rest = lines.slice(1).join('\n').trim();
                    return rest ? `${headingHtml}${formatJournalBlock(rest)}` : headingHtml;
                }
                if (lines.every(l => /^\s*([*\-•])\s+/.test(l))) {
                    const items = lines.map(l => `<li>${formatRichTextHtml(l.replace(/^\s*[*\-•]\s+/, '').trim())}</li>`).join('');
                    return `<ul>${items}</ul>`;
                }
                if (lines.every(l => /^\s*\d+\.\s+/.test(l))) {
                    const items = lines.map(l => `<li>${formatRichTextHtml(l.replace(/^\s*\d+\.\s+/, '').trim())}</li>`).join('');
                    return `<ol>${items}</ol>`;
                }
                return `<p>${formatRichTextHtml(trimmed).replace(/\n/g, '<br />')}</p>`;
            };

            const formattedJournalBody = fullContent
                ? fullContent.split(/\n\s*\n/).map(formatJournalBlock).filter(Boolean).join('')
                : `<p>${formatRichTextHtml(excerpt)}</p>`;

            const bodyContent = `
                <div id="no-js-content" style="max-width: 800px; margin: 0 auto; padding: 20px; font-family: sans-serif;">
                    <h1>${escapeHtml(title)}</h1>
                    <p><em>Published on ${escapeHtml(date)} by ${escapeHtml(author)}</em></p>
                    <hr />
                    <div class="journal-excerpt">
                        <p><strong>${escapeHtml(excerpt)}</strong></p>
                    </div>
                    <div class="journal-content">
                        ${formattedJournalBody}
                    </div>
                </div>
            `;

            let html = template;
            html = html.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(seoTitle)}</title>`);
            html = html.replace(/<meta name="description" content="[^"]+" \/>/, `<meta name="description" content="${escapeHtml(seoDesc)}" />`);
            
            // OG & Canonical tags
            html = html.replace(/<meta property="og:title" content="[^"]+" \/>/, `<meta property="og:title" content="${escapeHtml(seoTitle)}" />`);
            html = html.replace(/<meta property="og:description" content="[^"]+" \/>/, `<meta property="og:description" content="${escapeHtml(seoDesc)}" />`);
            html = html.replace(/<meta property="og:image" content="[^"]+" \/>/, `<meta property="og:image" content="${absoluteCoverUrl}" />`);
            html = html.replace(/<meta property="og:url" content="[^"]+" \/>/, `<meta property="og:url" content="${absoluteUrl}" />`);
            html = html.replace(/<meta property="og:type" content="[^"]+" \/>/, `<meta property="og:type" content="article" />`);
            html = html.replace(/<link rel="canonical" href="[^"]+" \/>/, `<link rel="canonical" href="${absoluteUrl}" />`);

            // Twitter Card tags
            html = html.replace(/<meta name="twitter:title" content="[^"]+" \/>/, `<meta name="twitter:title" content="${escapeHtml(seoTitle)}" />`);
            html = html.replace(/<meta name="twitter:description" content="[^"]+" \/>/, `<meta name="twitter:description" content="${escapeHtml(seoDesc)}" />`);
            html = html.replace(/<meta name="twitter:image" content="[^"]+" \/>/, `<meta name="twitter:image" content="${absoluteCoverUrl}" />`);

            // Article published time + BlogPosting + BreadcrumbList JSON-LD
            const journalJsonLd = {
                "@context": "https://schema.org",
                "@graph": [
                    {
                        "@type": "BlogPosting",
                        "headline": title,
                        "description": seoDesc,
                        "image": [absoluteCoverUrl],
                        "datePublished": date,
                        "dateModified": updatedDate,
                        "author": {
                            "@type": "Organization",
                            "name": author,
                            "url": BASE_URL
                        },
                        "publisher": {
                            "@type": "Organization",
                            "name": "The Long Book Club",
                            "url": BASE_URL,
                            "logo": {
                                "@type": "ImageObject",
                                "url": `${BASE_URL}/assets/social-share-2.jpg`
                            }
                        },
                        "mainEntityOfPage": {
                            "@type": "WebPage",
                            "@id": absoluteUrl
                        }
                    },
                    {
                        "@type": "BreadcrumbList",
                        "itemListElement": [
                            { "@type": "ListItem", "position": 1, "name": "Home", "item": `${BASE_URL}/` },
                            { "@type": "ListItem", "position": 2, "name": "Journal", "item": `${BASE_URL}/journal/` },
                            { "@type": "ListItem", "position": 3, "name": title, "item": absoluteUrl }
                        ]
                    }
                ]
            };
            const articleMetaAndSchema = `${date ? `  <meta property="article:published_time" content="${escapeHtml(date)}" />\n` : ''}  <script type="application/ld+json">${JSON.stringify(journalJsonLd)}</script>\n</head>`;
            html = html.replace('</head>', articleMetaAndSchema);

            html = html.replace('<!-- SEO_CONTENT_HOLDER -->', bodyContent);
            
            const outDir = path.join(DIST_DIR, 'journal', slug);
            if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
            fs.writeFileSync(path.join(outDir, 'index.html'), html);
            jCount++;
        }
        console.log(`✅ Prerendered ${jCount} "Thick" journal pages.`);
    }

    // --- Genre Prerendering ---
    const genresMap = new Map();
    for (const book of allBooks) {
        for (const g of book.genres) {
            if (!genresMap.has(g)) {
                genresMap.set(g, []);
            }
            genresMap.get(g).push(book);
        }
    }

    const slugify = (text) => text.toString().replace(/[øØ]/g, 'o').replace(/[æÆ]/g, 'ae').replace(/[œŒ]/g, 'oe').replace(/[łŁ]/g, 'l').replace(/ß/g, 'ss').replace(/[ðÐ]/g, 'd').replace(/[þÞ]/g, 'th').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '').replace(/--+/g, '-');
    let gCount = 0;
    // Precompute qualifying creators & genres for Genre Hub internal cross-links
    const cleanNarratorsEarly = (raw) => {
        if (!raw) return [];
        let text = raw.replace(/\((UK|US|Unabridged|GraphicAudio|Anniversary[^\)]*)\)/gi, '');
        text = text.replace(/\s*\/\s*/g, ',');
        text = text.replace(/\s+and\s+/gi, ',');
        text = text.replace(/\s*&\s*/g, ',');
        text = text.replace(/Full Cast\s*\(/gi, '').replace(/\)/g, '');
        const parts = text.split(',');
        const results = [];
        for (const part of parts) {
            const p = part.trim().replace(/\bet al\.?\b/gi, '').replace(/^Full Cast$/i, '').replace(/^[,\s]+|[,\s]+$/g, '');
            const pLower = p.toLowerCase();
            if (p.length > 2 && !pLower.includes('full cast') && !pLower.includes('graphicaudio') && pLower !== 'tba' && pLower !== 'tbd' && !pLower.includes('to be announced') && !pLower.includes('to be confirmed')) {
                if (!results.includes(p)) results.push(p);
            }
        }
        if (results.length >= 4) return [];
        return results;
    };

    const UNIFIED_AUTHOR_CREDITS = new Set([
        'Shirtaloon & Travis Deverell',
        'TheFirstDefier & JF Brink',
        "Bryce O'Connor & Luke Chmilenko",
    ]);
    const splitAuthorsPrerender = (raw) => {
        const trimmed = (raw || '').trim();
        if (!trimmed) return [];
        if (UNIFIED_AUTHOR_CREDITS.has(trimmed)) return [trimmed];
        return trimmed.split(/\s*(?:&|,|\band\b)\s*/i).map(s => s.trim()).filter(s => s.length > 1);
    };

    const earlyAuthorCounts = new Map();
    const earlyNarratorCounts = new Map();
    for (const book of allBooks) {
        for (const a of splitAuthorsPrerender(book.author)) {
            const aSlug = slugify(a);
            earlyAuthorCounts.set(aSlug, (earlyAuthorCounts.get(aSlug) || 0) + 1);
        }
        for (const n of cleanNarratorsEarly(book.narrator)) {
            const nSlug = slugify(n);
            earlyNarratorCounts.set(nSlug, (earlyNarratorCounts.get(nSlug) || 0) + 1);
        }
    }

    genresMap.forEach((booksInGenre, genreName) => {
        // Only prerender genre pages with at least 2 books to prevent thin doorway pages
        if (booksInGenre.length < 2) return;

        const slug = slugify(genreName);
        const totalHoursRaw = booksInGenre.reduce((acc, b) => acc + (b.lengthHours || 0), 0);
        const roundedTotalHours = Math.floor(totalHoursRaw);
        const avgHrsPerCredit = Math.round(totalHoursRaw / Math.max(1, booksInGenre.length));
        const sortedGenreBooks = [...booksInGenre].sort((a, b) => (b.lengthHours || 0) - (a.lengthHours || 0));
        const longestGenreBook = sortedGenreBooks[0];

        const meta = genreMetaMap.get(genreName) || { 
            metaTitle: `${genreName} Audiobooks Over 20 Hours | The Long Book Club`,
            intro: `Curated selections for ${genreName}. Explore ${booksInGenre.length} long-form audiobooks totaling over ${roundedTotalHours} hours of immersive listening.` 
        };

        // Top Crossover Subgenres (tie-break by primary genre array position)
        const coGenreStats = new Map();
        for (const b of booksInGenre) {
            (b.genres || []).forEach((g, idx) => {
                if (!g) return;
                const gSlug = slugify(g);
                if (gSlug === slug) return;
                if ((genresMap.get(g)?.length || 0) < 2) return;
                const prev = coGenreStats.get(g) || { count: 0, posSum: 0 };
                coGenreStats.set(g, { count: prev.count + 1, posSum: prev.posSum + idx });
            });
        }
        const crossoverGenres = Array.from(coGenreStats.entries())
            .sort((a, b) => {
                if (b[1].count !== a[1].count) return b[1].count - a[1].count;
                const avgA = a[1].posSum / a[1].count;
                const avgB = b[1].posSum / b[1].count;
                if (avgA !== avgB) return avgA - avgB;
                return a[0].localeCompare(b[0]);
            })
            .map(([g]) => g)
            .slice(0, 4);

        // Top Authors & Signature Voices (for genres with 10+ books)
        let dashboardSummaryHtml = '';
        if (booksInGenre.length >= 6) {
            const crossoverHtml = crossoverGenres.length > 0
                ? `<p><strong>Crossover Subgenres:</strong> ${crossoverGenres.map(g => `<a href="/genre/${slugify(g)}/">${escapeHtml(g)}</a>`).join(' · ')}</p>`
                : '';
            dashboardSummaryHtml += `
                <p><strong>${booksInGenre.length} Audiobooks • Over ${roundedTotalHours.toLocaleString()} Hours of Listening • Averaging ${avgHrsPerCredit} hrs per Audible credit</strong></p>
                ${longestGenreBook ? `<p><strong>Longest Audiobook:</strong> <a href="/book/${longestGenreBook.slug}/">${escapeHtml(longestGenreBook.title)}</a> by ${escapeHtml(longestGenreBook.author)} (${escapeHtml(longestGenreBook.length)})</p>` : ''}
                ${crossoverHtml}
            `;

            if (booksInGenre.length >= 10) {
                const gAuthorFreq = new Map();
                const gNarFreq = new Map();
                for (const b of booksInGenre) {
                    if (b.author) gAuthorFreq.set(b.author.trim(), (gAuthorFreq.get(b.author.trim()) || 0) + 1);
                    for (const n of cleanNarratorsEarly(b.narrator)) {
                        gNarFreq.set(n, (gNarFreq.get(n) || 0) + 1);
                    }
                }
                const topGenreAuthors = Array.from(gAuthorFreq.entries())
                    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
                    .slice(0, 4);
                const topGenreNarrators = Array.from(gNarFreq.entries())
                    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
                    .slice(0, 4);

                if (topGenreAuthors.length > 0) {
                    dashboardSummaryHtml += `<p><strong>Top ${escapeHtml(genreName)} Authors:</strong> ${topGenreAuthors.map(([aName]) => {
                        const aSlug = slugify(aName);
                        return (earlyAuthorCounts.get(aSlug) || 0) >= 2
                            ? `<a href="/author/${aSlug}/">${escapeHtml(aName)}</a>`
                            : escapeHtml(aName);
                    }).join(' · ')}</p>`;
                }
                if (topGenreNarrators.length > 0) {
                    dashboardSummaryHtml += `<p><strong>Signature Voices:</strong> ${topGenreNarrators.map(([nName]) => {
                        const nSlug = slugify(nName);
                        return (earlyNarratorCounts.get(nSlug) || 0) >= 2
                            ? `<a href="/narrator/${nSlug}/">${escapeHtml(nName)}</a>`
                            : escapeHtml(nName);
                    }).join(' · ')}</p>`;
                }
            }
        }

        // Build the list of books in this genre
        let booksListHtml = '<ul>';
        for (const b of sortedGenreBooks) {
            const overviewText = b.cardOverview || b.teaser || b.description || '';
            const overviewHtml = overviewText ? `<p>${escapeHtml(overviewText)}</p>` : '';
            booksListHtml += `<li>
                <h3><a href="/book/${b.slug}/">${escapeHtml(b.title)}</a> by ${escapeHtml(b.author)} (${escapeHtml(b.length)})</h3>
                ${b.narrator ? `<p><strong>Narrated by:</strong> ${escapeHtml(b.narrator)}</p>` : ''}
                ${overviewHtml}
            </li>`;
        }
        booksListHtml += '</ul>';

        const genreSeoDesc = meta.metaDescription || meta.intro;
        const genreFaqHtml = buildFaqSectionHtml(meta.faqs, `${genreName} Audiobook FAQs`);
        const genreFaqSchema = buildFaqSchemaNode(meta.faqs);

        const bodyContent = `
            <div id="no-js-content" style="max-width: 800px; margin: 0 auto; padding: 20px; font-family: sans-serif;">
                <h1>Best Long ${escapeHtml(genreName)} Audiobooks</h1>
                <p>${escapeHtml(meta.intro)}</p>
                ${dashboardSummaryHtml}
                <hr />
                <h2>All TLBC ${escapeHtml(genreName)} Audiobooks</h2>
                ${booksListHtml}
                ${genreFaqHtml}
            </div>
        `;

        let html = template;
        html = html.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(meta.metaTitle)}</title>`);
        html = html.replace(/<meta name="description" content="[^"]+" \/>/, `<meta name="description" content="${escapeHtml(genreSeoDesc)}" />`);
        
        const absoluteUrl = BASE_URL + '/genre/' + slug + '/';
        const absoluteCoverUrl = BASE_URL + '/assets/social-share-2.jpg';
        // OG & Canonical tags
        html = html.replace(/<meta property="og:title" content="[^"]+" \/>/, `<meta property="og:title" content="${escapeHtml(meta.metaTitle)}" />`);
        html = html.replace(/<meta property="og:description" content="[^"]+" \/>/, `<meta property="og:description" content="${escapeHtml(genreSeoDesc)}" />`);
        html = html.replace(/<meta property="og:image" content="[^"]+" \/>/, `<meta property="og:image" content="${absoluteCoverUrl}" />`);
        html = html.replace(/<meta property="og:url" content="[^"]+" \/>/, `<meta property="og:url" content="${absoluteUrl}" />`);
        html = html.replace(/<link rel="canonical" href="[^"]+" \/>/, `<link rel="canonical" href="${absoluteUrl}" />`);

        const genreJsonLd = {
            '@context': 'https://schema.org',
            '@graph': [
                {
                    '@type': 'CollectionPage',
                    name: meta.metaTitle,
                    description: genreSeoDesc,
                    url: absoluteUrl,
                    about: {
                        '@type': 'Thing',
                        name: `${genreName} Audiobooks`
                    },
                    mainEntity: {
                        '@type': 'ItemList',
                        numberOfItems: booksInGenre.length,
                        itemListElement: sortedGenreBooks.slice(0, 50).map((b, idx) => ({
                            '@type': 'ListItem',
                            position: idx + 1,
                            item: {
                                '@type': 'Audiobook',
                                name: b.title,
                                author: { '@type': 'Person', name: b.author },
                                url: `${BASE_URL}/book/${b.slug}/`
                            }
                        }))
                    }
                },
                {
                    '@type': 'BreadcrumbList',
                    itemListElement: [
                        { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
                        { '@type': 'ListItem', position: 2, name: `${genreName} Audiobooks`, item: absoluteUrl }
                    ]
                },
                ...(genreFaqSchema ? [genreFaqSchema] : [])
            ]
        };
        const ldScript = `<script type="application/ld+json">${JSON.stringify(genreJsonLd)}</script>`;
        html = html.replace('</head>', `${ldScript}\n</head>`);
        html = html.replace('<!-- SEO_CONTENT_HOLDER -->', bodyContent);

        const outDir = path.join(DIST_DIR, 'genre', slug);
        if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
        fs.writeFileSync(path.join(outDir, 'index.html'), html);
        gCount++;
    });
    console.log(`✅ Prerendered ${gCount} "Thick" genre pages.`);

    // --- Static Hub Prerendering (Enriched) ---
    // Helper to parse all narrators vs. solo/small-cast hub qualifiers
    const parseNarrators = (raw) => {
        if (!raw) return [];
        let text = raw.replace(/\((UK|US|Unabridged|GraphicAudio|Anniversary[^\)]*)\)/gi, '');
        text = text.replace(/\s*\/\s*/g, ',');
        text = text.replace(/\s+and\s+/gi, ',');
        text = text.replace(/\s*&\s*/g, ',');
        text = text.replace(/Full Cast\s*\(/gi, '').replace(/\)/g, '');
        const parts = text.split(',');
        const results = [];
        for (const part of parts) {
            const p = part.trim().replace(/\bet al\.?\b/gi, '').replace(/^Full Cast$/i, '').replace(/^[,\s]+|[,\s]+$/g, '');
            const pLower = p.toLowerCase();
            if (p.length > 2 && !pLower.includes('full cast') && !pLower.includes('graphicaudio') && pLower !== 'tba' && pLower !== 'tbd' && !pLower.includes('to be announced') && !pLower.includes('to be confirmed')) {
                if (!results.includes(p)) results.push(p);
            }
        }
        return results;
    };

    const cleanNarrators = (raw) => {
        const results = parseNarrators(raw);
        if (results.length >= 4) return [];
        return results;
    };

    // Build Author Map & Narrator Map
    const authorsMap = new Map();
    const narratorsMap = new Map();

    for (const book of allBooks) {
        for (const author of splitAuthorsPrerender(book.author)) {
            if (!authorsMap.has(author)) authorsMap.set(author, []);
            const list = authorsMap.get(author);
            if (!list.some(existing => existing.id === book.id)) {
                list.push(book);
            }
        }

        const names = cleanNarrators(book.narrator);
        for (const name of names) {
            if (!narratorsMap.has(name)) narratorsMap.set(name, []);
            const list = narratorsMap.get(name);
            if (!list.some(existing => existing.id === book.id)) {
                list.push(book);
            }
        }
    }

    // Pass 2: Credit multi-cast (4+ narrator) books onto already-qualifying Narrator Hubs
    const qualifiedNarratorNames = new Set();
    narratorsMap.forEach((booksInNarrator, name) => {
        if (booksInNarrator.length >= 2) qualifiedNarratorNames.add(name);
    });
    for (const book of allBooks) {
        const allNames = parseNarrators(book.narrator);
        if (allNames.length >= 4) {
            for (const name of allNames) {
                if (qualifiedNarratorNames.has(name)) {
                    const list = narratorsMap.get(name);
                    if (!list.some(existing => existing.id === book.id)) {
                        list.push(book);
                    }
                }
            }
        }
    }

    const sortedAuthors = [];
    authorsMap.forEach((booksInAuthor, name) => {
        if (booksInAuthor.length >= 2) {
            const totalHours = Math.round(booksInAuthor.reduce((acc, b) => acc + (b.lengthHours || 0), 0) * 10) / 10;
            sortedAuthors.push({
                name,
                slug: slugify(name),
                books: [...booksInAuthor].sort((a, b) => (b.lengthHours || 0) - (a.lengthHours || 0)),
                totalHours
            });
        }
    });
    sortedAuthors.sort((a, b) => b.books.length !== a.books.length ? b.books.length - a.books.length : b.totalHours - a.totalHours);

    const sortedNarrators = [];
    narratorsMap.forEach((booksInNarrator, name) => {
        if (booksInNarrator.length >= 2) {
            const totalHours = Math.round(booksInNarrator.reduce((acc, b) => acc + (b.lengthHours || 0), 0) * 10) / 10;
            sortedNarrators.push({
                name,
                slug: slugify(name),
                books: [...booksInNarrator].sort((a, b) => (b.lengthHours || 0) - (a.lengthHours || 0)),
                totalHours
            });
        }
    });
    sortedNarrators.sort((a, b) => b.books.length !== a.books.length ? b.books.length - a.books.length : b.totalHours - a.totalHours);

    const staticPages = [
        { slug: 'about', title: 'About | The Long Book Club', desc: 'About our mission to find the most epic audiobooks over 20 hours long.' },
        { slug: 'privacy', title: 'Privacy Policy | The Long Book Club', desc: 'Privacy policy for The Long Book Club.' },
        { slug: 'long-book-finder', title: 'Long Audiobook Finder | The Long Book Club', desc: 'Filter and discover 20+ hour epic audiobooks by length, author, and genre.' },
        // { slug: 'genre-atlas', title: 'The Subgenre Atlas & Literary DNA Map | The Long Book Club', desc: '...' }, // Held back until UI redesign is ready
        { slug: 'collections', title: 'Curated Collections | The Long Book Club', desc: 'Explore hand-picked lists of the best long-form audiobooks, from Epic Fantasy to Non-Fiction Titans.' },
        { slug: 'authors', title: 'Audiobook Authors | The Long Book Club', desc: 'Explore our directory of epic audiobook authors with 2 or more 20+ hour audiobooks in our curated catalog.' },
        { slug: 'narrators', title: 'Audiobook Narrators | The Long Book Club', desc: 'Meet the legendary voice artists who bring our longest audiobooks to life. Explore narrators with 2 or more epic performances in our catalog.' },
        { slug: 'narrators/leaderboard', title: 'Audiobook Narrators Leaderboard: Ranked by Marathon Hours | The Long Book Club', desc: 'Explore all 66 qualifying audiobook narrators ranked by continuous listening runtime. Celebrating 9,700+ hours of masterclass audio storytelling.' },
        { slug: 'narrator-styles/fireside-warmth', title: 'Fireside Warmth: Comforting & Cozy Audiobook Narrators | The Long Book Club', desc: 'Discover the warmest, most comforting audiobook narrators in long-form literature. Explore epic audiobooks narrated with intimate fireside warmth.' },
        { slug: 'narrator-styles/historical-gravitas', title: 'Historical Gravitas: Epic & Authoritative Audiobook Narrators | The Long Book Club', desc: 'Explore the most authoritative, classically commanding voice actors in historical fiction, feudal fantasy, and timeless literary epics.' },
        { slug: 'narrator-styles/propulsive-momentum', title: 'Propulsive Momentum: High-Energy & Action Audiobook Narrators | The Long Book Club', desc: 'Find high-octane, breathless audiobooks driven by relentless narrative momentum. Discover voice artists who command massive action and sci-fi epics.' },
        { slug: 'narrator-styles/character-chameleon', title: 'Character Chameleon: Multi-Voice Ensemble Audiobook Narrators | The Long Book Club', desc: 'Meet the greatest vocal chameleons in audiobook narration. Voice artists who inhabit dozens of distinct accents, ages, and creatures in a single epic.' },
        { slug: 'narrator-styles/dual-pov-synergy', title: 'Dual-POV Energy: Best Multi-Narrator Fantasy & Romance Audiobooks | The Long Book Club', desc: 'Explore sensationally popular dual-narrated audiobooks featuring sizzling romantic tension, alternating chapters, and powerhouse vocal duos.' },
        { slug: 'narrator-styles/satirical-bite', title: 'Satirical Bite: Witty, Dry & Comedic Audiobook Narrators | The Long Book Club', desc: 'Experience dry British wit, sardonic irony, and comedic audiobooks narrated by masters of deadpan delivery and razor-sharp satire.' },
        { slug: 'narrator-styles/dialect-immersion', title: 'Dialect Immersion: Authentic Regional & International Audiobook Accents | The Long Book Club', desc: 'Discover audiobook narrators renowned for authentic regional dialects, cultural fidelity, and linguistics across massive world-spanning casts.' },
        { slug: 'journal', title: 'The Long Book Club Journal', desc: 'Latest insights, guides, and strategic listening tips for long-form audiobook fans.' },
        { slug: 'links', title: 'Social Hub | The Long Book Club', desc: 'Quick links to our latest social campaigns, book finder tool, and curated collections.' }
    ];

    // Helper to extract all blocks from a file
    function extractAllBlocks(content) {
        return content.split(/(?:\s*\{)/gm).slice(1).map(b => b.split(/^\s*\}/gm)[0]);
    }

    const collectionsContent = fs.existsSync(COLLECTIONS_FILE) ? fs.readFileSync(COLLECTIONS_FILE, 'utf-8') : '';
    const journalContent = fs.existsSync(JOURNAL_FILE) ? fs.readFileSync(JOURNAL_FILE, 'utf-8') : '';

    for (const page of staticPages) {
        let bodyContent = `<div id="no-js-content" style="max-width: 800px; margin: 0 auto; padding: 20px; font-family: sans-serif;"><h1>${escapeHtml(page.title)}</h1><p>${escapeHtml(page.desc)}</p>`;

        if (page.slug === 'collections' && collectionsContent) {
            bodyContent += '<h2>Our Curated Lists</h2><ul>';
            const cBlocks = extractAllBlocks(collectionsContent);
            for (const b of cBlocks) {
                const cTitle = extractField(b, 'title');
                const cDesc = extractField(b, 'description');
                const cSlug = extractField(b, 'slug');
                if (cTitle && cSlug) {
                    bodyContent += `<li><strong><a href="/collections/${cSlug}/">${escapeHtml(cTitle)}</a></strong>: ${escapeHtml(cDesc)}</li>`;
                }
            }
            bodyContent += '</ul>';
        } else if (page.slug === 'authors') {
            bodyContent += '<h2>Featured Authors</h2><p>Every author featured has two or more long-form audiobooks in our curated collection:</p><ul>';
            for (const a of sortedAuthors) {
                bodyContent += `<li><strong><a href="/author/${a.slug}/">${escapeHtml(a.name)}</a></strong>: ${a.books.length} Audiobooks (Over ${Math.floor(a.totalHours)} hours total)</li>`;
            }
            bodyContent += '</ul>';
        } else if (page.slug === 'narrators') {
            bodyContent += '<h2>Featured Narrators</h2><p>Every narrator featured has two or more epic audio performances in our curated collection:</p><ul>';
            for (const n of sortedNarrators) {
                bodyContent += `<li><strong><a href="/narrator/${n.slug}/">${escapeHtml(n.name)}</a></strong>: ${n.books.length} Audiobooks (Over ${Math.floor(n.totalHours)} hours total)</li>`;
            }
            bodyContent += '</ul>';
        } else if (page.slug === 'journal' && journalContent) {
            bodyContent += '<h2>Latest Insights & Guides</h2><ul>';
            const jBlocks = extractAllBlocks(journalContent);
            for (const b of jBlocks) {
                const jTitle = extractField(b, 'title');
                const jExcerpt = extractField(b, 'excerpt');
                const jSlug = extractField(b, 'slug');
                if (jTitle && jSlug) {
                    bodyContent += `<li><strong><a href="/journal/${jSlug}/">${escapeHtml(jTitle)}</a></strong>: ${escapeHtml(jExcerpt)}</li>`;
                }
            }
            bodyContent += '</ul>';
        } else if (page.slug === 'genre-atlas') {
            bodyContent += '<h2>Subgenre Family Trees &amp; Literary Origins</h2><p>Trace 32 core and niche audiobook subgenres across five classic ancestor roots—Myth &amp; Fantasy, 19th-Century Gothic &amp; Dark Academia, Sci-Fi &amp; Punk Futures, Detective/Noir/Espionage, and Literary &amp; Historical Sagas.</p><ul>';
            const atlasPath = path.join(__dirname, '../src/data/genreAtlas.ts');
            if (fs.existsSync(atlasPath)) {
                const atlasContent = fs.readFileSync(atlasPath, 'utf8');
                const nodeMatches = [...atlasContent.matchAll(/title:\s*'([^']+)'[\s\S]*?originStory:\s*'([^']+)'/g)];
                for (const m of nodeMatches) {
                    bodyContent += `<li><strong>${escapeHtml(m[1])}</strong>: ${escapeHtml(m[2])}</li>`;
                }
            }
            bodyContent += '</ul>';
        } else if (page.slug === 'long-book-finder') {
            bodyContent += '<h2>Top Long Audiobooks</h2><p>Our library contains over 130 epic audiobooks. Some of our favorites include:</p><ul>';
            // Just take first 10 for thickening
            const firstTen = extractAllBlocks(booksContent).slice(0, 10);
            for (const b of firstTen) {
                const bTitle = extractField(b, 'title');
                const bAuthor = extractField(b, 'author');
                const bSlug = extractField(b, 'slug');
                if (bTitle && bSlug) {
                    bodyContent += `<li><a href="/book/${bSlug}/">${escapeHtml(bTitle)}</a> by ${escapeHtml(bAuthor)}</li>`;
                }
            }
            bodyContent += '</ul>';
        }

        bodyContent += '</div>';

        let html = template;
        html = html.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(page.title)}</title>`);
        html = html.replace(/<meta name="description" content="[^"]+" \/>/, `<meta name="description" content="${escapeHtml(page.desc)}" />`);
        
        const absoluteUrl = BASE_URL + '/' + page.slug + '/';
        const absoluteCoverUrl = BASE_URL + '/assets/social-share-2.jpg';
        // OG & Canonical tags
        html = html.replace(/<meta property="og:title" content="[^"]+" \/>/, `<meta property="og:title" content="${escapeHtml(page.title)}" />`);
        html = html.replace(/<meta property="og:description" content="[^"]+" \/>/, `<meta property="og:description" content="${escapeHtml(page.desc)}" />`);
        html = html.replace(/<meta property="og:image" content="[^"]+" \/>/, `<meta property="og:image" content="${absoluteCoverUrl}" />`);
        html = html.replace(/<meta property="og:url" content="[^"]+" \/>/, `<meta property="og:url" content="${absoluteUrl}" />`);
        html = html.replace(/<link rel="canonical" href="[^"]+" \/>/, `<link rel="canonical" href="${absoluteUrl}" />`);

        html = html.replace('<!-- SEO_CONTENT_HOLDER -->', bodyContent);
        
        const outDir = path.join(DIST_DIR, page.slug);
        if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
        fs.writeFileSync(path.join(outDir, 'index.html'), html);
    }
    console.log(`✅ Prerendered ${staticPages.length} "Thick" hub pages.`);

    // --- Ledger News Archive Prerendering (/ledger/ and /ledger/page/N/) ---
    if (fs.existsSync(LEDGER_FILE)) {
        const rawLedger = JSON.parse(fs.readFileSync(LEDGER_FILE, 'utf-8'));
        const sortedLedger = rawLedger
            .map((item, idx) => ({ item, idx }))
            .sort((a, b) => {
                const pinCmp = (b.item.pinned ? 1 : 0) - (a.item.pinned ? 1 : 0);
                if (pinCmp !== 0) return pinCmp;
                const cmp = (b.item.publishedDate || '').localeCompare(a.item.publishedDate || '');
                return cmp !== 0 ? cmp : a.idx - b.idx;
            })
            .map(({ item }) => item);

        const totalLedgerPages = Math.max(1, Math.ceil(sortedLedger.length / LEDGER_ITEMS_PER_PAGE));
        const absoluteCoverUrl = BASE_URL + '/assets/social-share-2.jpg';

        for (let page = 1; page <= totalLedgerPages; page++) {
            const start = (page - 1) * LEDGER_ITEMS_PER_PAGE;
            const pageItems = sortedLedger.slice(start, start + LEDGER_ITEMS_PER_PAGE);
            const routePath = page === 1 ? '/ledger/' : `/ledger/page/${page}/`;
            const absoluteUrl = BASE_URL + routePath;

            const metaTitle = page === 1
                ? 'The Long Book Ledger: Audiobook News, Adaptations & Offers | The Long Book Club'
                : `The Long Book Ledger: Audiobook News Archive (Page ${page}) | The Long Book Club`;
            const metaDesc = 'Curated audiobook news, industry shifts, screen adaptations, narrator milestones, and Audible credit offers—briefed for fans of long-form listening.';

            const dispatchesHtml = pageItems.map(item => `
                <article id="${escapeHtml(item.id)}" style="margin-bottom: 1.75rem; padding-bottom: 1.5rem; border-bottom: 1px solid #ddd;">
                    <p style="font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.06em; margin: 0 0 0.35rem 0;">
                        ${item.pinned ? '<strong>PINNED</strong> · ' : ''}<strong>${escapeHtml(item.categoryTag)}</strong> · <time datetime="${escapeHtml(item.publishedDate || '')}">${escapeHtml(item.dateString)}</time>
                    </p>
                    <h3 style="margin: 0 0 0.4rem 0;">${escapeHtml(item.headline)}</h3>
                    <p style="margin: 0 0 0.5rem 0;"><strong>${escapeHtml(item.subHeadline)}</strong></p>
                    <p style="margin: 0 0 0.6rem 0;">${formatRichTextHtml(item.paragraph)}</p>
                    <p style="margin: 0;"><a href="${escapeHtml(normalizeInternalUrl(item.ctaLink))}">${escapeHtml(item.ctaText)}</a></p>
                </article>
            `).join('');

            const paginationLinks = [];
            for (let p = 1; p <= totalLedgerPages; p++) {
                const pUrl = p === 1 ? '/ledger/' : `/ledger/page/${p}/`;
                paginationLinks.push(p === page
                    ? `<strong>Page ${p}</strong>`
                    : `<a href="${pUrl}">Page ${p}</a>`);
            }

            const bodyContent = `
                <div id="no-js-content" style="max-width: 800px; margin: 0 auto; padding: 20px; font-family: sans-serif;">
                    <h1>The Long Book Ledger</h1>
                    <h2>Curated Audiobook News, Industry Shifts, Screen Adaptations &amp; Credit Offers</h2>
                    <p>${escapeHtml(metaDesc)}</p>
                    <hr />
                    ${dispatchesHtml}
                    ${totalLedgerPages > 1 ? `<nav aria-label="Ledger archive pagination"><p>${paginationLinks.join(' · ')}</p></nav>` : ''}
                </div>
            `;

            const ledgerJsonLd = {
                '@context': 'https://schema.org',
                '@type': 'CollectionPage',
                name: metaTitle,
                description: metaDesc,
                url: absoluteUrl,
                publisher: {
                    '@type': 'Organization',
                    name: 'The Long Book Club',
                    url: BASE_URL
                },
                mainEntity: {
                    '@type': 'ItemList',
                    numberOfItems: pageItems.length,
                    itemListElement: pageItems.map((item, idx) => ({
                        '@type': 'ListItem',
                        position: idx + 1,
                        item: {
                            '@type': 'Article',
                            headline: item.headline,
                            description: item.subHeadline,
                            datePublished: item.publishedDate,
                            url: `${absoluteUrl}#${item.id}`
                        }
                    }))
                }
            };

            let html = template;
            html = html.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(metaTitle)}</title>`);
            html = html.replace(/<meta name="description" content="[^"]+" \/>/, `<meta name="description" content="${escapeHtml(metaDesc)}" />`);
            html = html.replace(/<meta property="og:title" content="[^"]+" \/>/, `<meta property="og:title" content="${escapeHtml(metaTitle)}" />`);
            html = html.replace(/<meta property="og:description" content="[^"]+" \/>/, `<meta property="og:description" content="${escapeHtml(metaDesc)}" />`);
            html = html.replace(/<meta property="og:image" content="[^"]+" \/>/, `<meta property="og:image" content="${absoluteCoverUrl}" />`);
            html = html.replace(/<meta property="og:url" content="[^"]+" \/>/, `<meta property="og:url" content="${absoluteUrl}" />`);
            html = html.replace(/<link rel="canonical" href="[^"]+" \/>/, `<link rel="canonical" href="${absoluteUrl}" />`);
            html = html.replace(/<meta name="twitter:title" content="[^"]+" \/>/, `<meta name="twitter:title" content="${escapeHtml(metaTitle)}" />`);
            html = html.replace(/<meta name="twitter:description" content="[^"]+" \/>/, `<meta name="twitter:description" content="${escapeHtml(metaDesc)}" />`);
            html = html.replace(/<meta name="twitter:image" content="[^"]+" \/>/, `<meta name="twitter:image" content="${absoluteCoverUrl}" />`);
            html = html.replace('<!-- SEO_CONTENT_HOLDER -->', bodyContent);
            html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(ledgerJsonLd)}</script>\n</head>`);

            const outDir = page === 1
                ? path.join(DIST_DIR, 'ledger')
                : path.join(DIST_DIR, 'ledger', 'page', String(page));
            if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
            fs.writeFileSync(path.join(outDir, 'index.html'), html);
        }
        console.log(`✅ Prerendered ${totalLedgerPages} "Thick" Ledger archive pages (${sortedLedger.length} dispatches).`);
    }

    // --- Author Detail Prerendering (Enriched) ---
    const AUTHOR_DATA_FILE = path.join(__dirname, '../src/data/authorData.ts');
    const authorDataContent = fs.existsSync(AUTHOR_DATA_FILE) ? fs.readFileSync(AUTHOR_DATA_FILE, 'utf-8') : '';
    const authorProfilesMap = new Map();
    if (authorDataContent) {
        const aBlocks = authorDataContent.split(/\n\s*'([a-z0-9-]+)':\s*\{/g);
        for (let i = 1; i < aBlocks.length; i += 2) {
            const aSlug = aBlocks[i];
            const aBody = aBlocks[i + 1] || '';
            const editorialBio = extractField(aBody, 'editorialBio', true);
            const referenceUrl = extractField(aBody, 'referenceUrl', true);
            const referenceLabel = extractField(aBody, 'referenceLabel', true);
            const colMatch = aBody.match(/relatedCollectionSlugs:\s*\[([^\]]+)\]/);
            const relatedCollectionSlugs = colMatch ? colMatch[1].replace(/['"\s]/g, '').split(',').filter(Boolean) : [];
            const bookIdsMatch = aBody.match(/recommendedBookIds:\s*\[([^\]]+)\]/);
            const recommendedBookIds = bookIdsMatch ? bookIdsMatch[1].replace(/['"\s]/g, '').split(',').filter(Boolean) : [];
            authorProfilesMap.set(aSlug, { editorialBio, referenceUrl, referenceLabel, relatedCollectionSlugs, recommendedBookIds });
        }
    }

    const qualifyingNarratorSlugSet = new Set(sortedNarrators.map(n => n.slug));
    const catalogGenreCounts = new Map();
    for (const b of allBooks) {
        const gList = Array.isArray(b.genres) ? b.genres : [];
        for (const g of gList) {
            if (!g) continue;
            const s = slugify(g);
            catalogGenreCounts.set(s, (catalogGenreCounts.get(s) || 0) + 1);
        }
    }

    // Parse collections for author recommendation injection
    const collectionsList = [];
    if (collectionsContent) {
        const cBlocks = extractAllBlocks(collectionsContent);
        for (const b of cBlocks) {
            const cTitle = extractField(b, 'title');
            const cDesc = extractField(b, 'description');
            const cSlug = extractField(b, 'slug');
            const bookIdsMatch = b.match(/bookIds:\s*\[([^\]]+)\]/);
            const bookIds = bookIdsMatch ? bookIdsMatch[1].replace(/['"\s]/g, '').split(',').filter(Boolean) : [];
            if (cTitle && cSlug) {
                collectionsList.push({ title: cTitle, description: cDesc, slug: cSlug, bookIds });
            }
        }
    }

    let authorCount = 0;
    sortedAuthors.forEach((author) => {
        const slug = author.slug;
        const profile = authorProfilesMap.get(slug);
        const metaTitle = `${author.name} Audiobooks Over 20 Hours | The Long Book Club`;
        const plainBio = profile?.editorialBio
            ? profile.editorialBio.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*/g, '')
            : '';
        const metaDesc = plainBio
            ? `${author.name} in long-form audio. ${plainBio.slice(0, 150)}...`
            : `Discover the best, longest audiobooks by ${author.name}. Explore ${author.books.length} epic listens totaling over ${Math.floor(author.totalHours)} hours of immersive storytelling, complete with narration reviews and soundchecks.`;

        let booksListHtml = '<ul>';
        for (const b of author.books) {
            const overviewText = b.cardOverview || b.teaser || b.description || '';
            const overviewHtml = overviewText ? `<p>${escapeHtml(overviewText)}</p>` : '';
            booksListHtml += `<li>
                <h3><a href="/book/${b.slug}/">${escapeHtml(b.title)}</a> (${escapeHtml(b.length)})</h3>
                ${b.narrator ? `<p><strong>Narrated by:</strong> ${escapeHtml(b.narrator)}</p>` : ''}
                ${overviewHtml}
            </li>`;
        }
        booksListHtml += '</ul>';

        const formattedBioHtml = profile?.editorialBio
            ? escapeHtml(profile.editorialBio).replace(/\*([^*]+)\*/g, '<em>$1</em>')
            : '';
        const bioHtml = formattedBioHtml
            ? `<div class="author-bio" style="font-size: 1.1rem; line-height: 1.6; margin-bottom: 2rem;"><p>${formattedBioHtml}</p></div>`
            : `<p>Every long-listen edition by ${escapeHtml(author.name)} in our collection, curated for expansive storytelling, deep worldbuilding, and maximum credit value.</p>`;

        // Build recommendations (manual curated or automated fallback)
        const authorBookIds = new Set(author.books.map(b => b.id));
        const manualColSlug = profile?.relatedCollectionSlugs?.[0];
        const manualCollection = manualColSlug ? collectionsList.find(c => c.slug === manualColSlug) : null;
        const fallbackCollection = !manualCollection ? collectionsList.find(c => c.bookIds.some(id => authorBookIds.has(id))) : null;
        const relatedCollection = manualCollection || fallbackCollection;

        let recommendedBooks = [];
        if (profile?.recommendedBookIds && profile.recommendedBookIds.length > 0) {
            recommendedBooks = profile.recommendedBookIds
                .map(id => allBooks.find(b => b.id === id))
                .filter(Boolean);
        } else {
            const authorGenres = new Set(author.books.flatMap(b => Array.isArray(b.genre) ? b.genre : [b.genre]));
            recommendedBooks = allBooks
                .filter(b => !authorBookIds.has(b.id) && b.author !== author.name)
                .map(b => {
                    const otherGenres = Array.isArray(b.genre) ? b.genre : [b.genre];
                    const overlap = otherGenres.filter(g => authorGenres.has(g));
                    return { book: b, score: overlap.length };
                })
                .filter(item => item.score > 0)
                .sort((a, b) => b.score - a.score)
                .map(item => item.book);
        }

        const maxRecBooks = relatedCollection ? 2 : 3;
        const displayRecBooks = recommendedBooks.slice(0, maxRecBooks);

        let recHtml = '';
        if (relatedCollection || displayRecBooks.length > 0) {
            recHtml += `<hr /><h2>If You Enjoy ${escapeHtml(author.name)}, You Might Also Like</h2><ul>`;
            if (relatedCollection) {
                recHtml += `<li><strong>Curated Collection:</strong> <a href="/collections/${relatedCollection.slug}/">${escapeHtml(relatedCollection.title)}</a> &mdash; ${escapeHtml(relatedCollection.description || '')}</li>`;
            }
            for (const recBook of displayRecBooks) {
                recHtml += `<li><strong>Recommended Audiobook:</strong> <a href="/book/${recBook.slug}/">${escapeHtml(recBook.title)}</a> (${escapeHtml(recBook.length || '')})${recBook.narrator ? ` - Narrated by ${escapeHtml(recBook.narrator)}` : ''}</li>`;
            }
            recHtml += `</ul>`;
        }

        const avgHrsPerCredit = Math.round(author.totalHours / Math.max(1, author.books.length));
        const longestAuthorBook = author.books[0];

        // Top qualifying genres for this author (tie-break by primary genre array position)
        const authorGenreStats = new Map();
        for (const b of author.books) {
            const gList = Array.isArray(b.genres) ? b.genres : [];
            gList.forEach((g, idx) => {
                if (!g) return;
                if ((catalogGenreCounts.get(slugify(g)) || 0) < 2) return;
                const prev = authorGenreStats.get(g) || { count: 0, posSum: 0 };
                authorGenreStats.set(g, { count: prev.count + 1, posSum: prev.posSum + idx });
            });
        }
        const authorTopGenres = Array.from(authorGenreStats.entries())
            .sort((a, b) => {
                if (b[1].count !== a[1].count) return b[1].count - a[1].count;
                const avgA = a[1].posSum / a[1].count;
                const avgB = b[1].posSum / b[1].count;
                if (avgA !== avgB) return avgA - avgB;
                return a[0].localeCompare(b[0]);
            })
            .map(([g]) => g)
            .slice(0, 4);

        // Voices of [Author]
        const authorNarFreq = new Map();
        for (const b of author.books) {
            for (const nName of cleanNarrators(b.narrator)) {
                authorNarFreq.set(nName, (authorNarFreq.get(nName) || 0) + 1);
            }
        }
        const authorVoices = Array.from(authorNarFreq.entries())
            .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
            .slice(0, 6);

        const genresHtml = authorTopGenres.length > 0
            ? `<p><strong>Genres Best Known For:</strong> ${authorTopGenres.map(g => `<a href="/genre/${slugify(g)}/">${escapeHtml(g)}</a>`).join(' · ')}</p>`
            : '';

        const voicesHtml = authorVoices.length > 0
            ? `<p><strong>Voices of ${escapeHtml(author.name)}:</strong> ${authorVoices.map(([nName]) => {
                const nSlug = slugify(nName);
                return qualifyingNarratorSlugSet.has(nSlug)
                    ? `<a href="/narrator/${nSlug}/">${escapeHtml(nName)}</a>`
                    : escapeHtml(nName);
            }).join(' · ')}</p>`
            : '';

        const referenceHtml = profile?.referenceUrl
            ? `<p><a href="${escapeHtml(profile.referenceUrl)}" rel="noopener noreferrer">${escapeHtml(profile.referenceLabel || `${author.name} Website`)}</a></p>`
            : '';

        const bodyContent = `
            <div id="no-js-content" style="max-width: 800px; margin: 0 auto; padding: 20px; font-family: sans-serif;">
                <h1>${escapeHtml(author.name)} Audiobooks Over 20 Hours</h1>
                <p><strong>${author.books.length} Audiobooks • Over ${Math.floor(author.totalHours)} Hours of Listening • Averaging ${avgHrsPerCredit} hrs per Audible credit</strong></p>
                ${longestAuthorBook ? `<p><strong>Longest Audiobook:</strong> <a href="/book/${longestAuthorBook.slug}/">${escapeHtml(longestAuthorBook.title)}</a> (${escapeHtml(longestAuthorBook.length)})</p>` : ''}
                ${genresHtml}
                ${voicesHtml}
                ${bioHtml}
                ${referenceHtml}
                <hr />
                <h2>All TLBC ${escapeHtml(author.name)} Audiobooks</h2>
                ${booksListHtml}
                ${recHtml}
            </div>
        `;

        const absoluteUrl = BASE_URL + '/author/' + slug + '/';
        const absoluteCoverUrl = BASE_URL + '/assets/social-share-2.jpg';

        const jsonLd = {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: metaTitle,
            description: metaDesc,
            url: absoluteUrl,
            about: {
                '@type': 'Person',
                name: author.name,
                description: (profile?.editorialBio || metaDesc).replace(/\*/g, ''),
                ...(authorTopGenres.length > 0 ? { knowsAbout: authorTopGenres } : {}),
                ...(profile?.referenceUrl ? { sameAs: [profile.referenceUrl] } : {})
            },
            mainEntity: {
                '@type': 'ItemList',
                numberOfItems: author.books.length,
                itemListElement: author.books.map((b, idx) => ({
                    '@type': 'ListItem',
                    position: idx + 1,
                    item: {
                        '@type': 'Audiobook',
                        name: b.title,
                        author: { '@type': 'Person', name: author.name },
                        url: `${BASE_URL}/book/${b.slug}/`
                    }
                }))
            }
        };

        let html = template;
        html = html.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(metaTitle)}</title>`);
        html = html.replace(/<meta name="description" content="[^"]+" \/>/, `<meta name="description" content="${escapeHtml(metaDesc)}" />`);
        html = html.replace(/<meta property="og:title" content="[^"]+" \/>/, `<meta property="og:title" content="${escapeHtml(metaTitle)}" />`);
        html = html.replace(/<meta property="og:description" content="[^"]+" \/>/, `<meta property="og:description" content="${escapeHtml(metaDesc)}" />`);
        html = html.replace(/<meta property="og:image" content="[^"]+" \/>/, `<meta property="og:image" content="${absoluteCoverUrl}" />`);
        html = html.replace(/<meta property="og:url" content="[^"]+" \/>/, `<meta property="og:url" content="${absoluteUrl}" />`);
        html = html.replace(/<link rel="canonical" href="[^"]+" \/>/, `<link rel="canonical" href="${absoluteUrl}" />`);
        html = html.replace('<!-- SEO_CONTENT_HOLDER -->', bodyContent);
        html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script></head>`);

        const outDir = path.join(DIST_DIR, 'author', slug);
        if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
        fs.writeFileSync(path.join(outDir, 'index.html'), html);
        authorCount++;
    });
    console.log(`✅ Prerendered ${authorCount} "Thick" author pages.`);

    // --- Narrator Detail Prerendering (Enriched with Dashboard & Hallmarks) ---
    const NARRATOR_DATA_FILE = path.join(__dirname, '../src/data/narratorData.ts');
    const narratorDataContent = fs.existsSync(NARRATOR_DATA_FILE) ? fs.readFileSync(NARRATOR_DATA_FILE, 'utf-8') : '';
    const narratorProfilesMap = new Map();
    if (narratorDataContent) {
        const nBlocks = narratorDataContent.split(/\n    '([a-z0-9-]+)':\s*\{/g);
        for (let i = 1; i < nBlocks.length; i += 2) {
            const nSlug = nBlocks[i];
            const nBody = nBlocks[i + 1] || '';
            const heroBioRaw = extractField(nBody, 'heroBio', false);
            const heroBioPlain = extractField(nBody, 'heroBio', true)?.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1');
            const vocalSummary = extractField(nBody, 'vocalHallmarksSummary', true);
            const referenceUrl = extractField(nBody, 'referenceUrl', true);
            const quoteText = extractField(nBody, 'quote', true);
            const quoteBookTitle = extractField(nBody, 'bookTitle', true);
            const quoteBookSlug = extractField(nBody, 'bookSlug', true);
            const kwMatch = nBody.match(/vocalHallmarksKeywords:\s*\[([\s\S]*?)\]/);
            const vocalKeywords = kwMatch
                ? kwMatch[1].replace(/['"\n\r]/g, '').split(',').map(s => s.trim()).filter(Boolean)
                : [];
            narratorProfilesMap.set(nSlug, {
                heroBioRaw,
                heroBioPlain,
                vocalSummary,
                vocalKeywords,
                referenceUrl,
                quoteText,
                quoteBookTitle,
                quoteBookSlug
            });
        }
    }

    let narratorCount = 0;
    sortedNarrators.forEach((narrator) => {
        const slug = narrator.slug;
        const prof = narratorProfilesMap.get(slug);
        const roundedHours = Math.floor(narrator.totalHours);
        const longestBook = narrator.books[0];
        const metaTitle = `${narrator.name} Best Long Audiobooks (${roundedHours}+ Hours) | TLBC`;
        const leadDesc = longestBook
            ? `${narrator.name}'s ${narrator.books.length} best long audiobooks (${roundedHours}+ hours), including ${longestBook.title}. Listen to audio previews, Soundchecks & credit picks.`
            : `${narrator.name}'s ${narrator.books.length} best long audiobooks (${roundedHours}+ hours). Listen to audio previews, Narrator Soundchecks & top Audible credit picks.`;
        const metaDesc = leadDesc.length <= 160
            ? leadDesc
            : `${narrator.name}'s ${narrator.books.length} best long audiobooks (${roundedHours}+ hours). Listen to audio previews, Narrator Soundchecks & top Audible credit picks.`;

        let booksListHtml = '<ul>';
        for (const b of narrator.books) {
            const overviewText = b.cardOverview || b.teaser || b.description || '';
            const overviewHtml = overviewText ? `<p>${escapeHtml(overviewText)}</p>` : '';
            booksListHtml += `<li>
                <h3><a href="/book/${b.slug}/">${escapeHtml(b.title)}</a> by ${escapeHtml(b.author)} (${escapeHtml(b.length)})</h3>
                ${overviewHtml}
            </li>`;
        }
        booksListHtml += '</ul>';

        const heroBioHtml = prof?.heroBioRaw
            ? formatRichTextHtml(prof.heroBioRaw)
            : `<p>Masterful voice performances by ${escapeHtml(narrator.name)}. Experience marathon listening journeys brought to life with world-class vocal pacing, distinct character voices, and stamina.</p>`;

        const longestHtml = longestBook
            ? `<p><strong>Longest Continuous Performance:</strong> <a href="/book/${longestBook.slug}/">${escapeHtml(longestBook.title)}</a> by ${escapeHtml(longestBook.author)} (${escapeHtml(longestBook.length)})</p>`
            : '';

        const hallmarksHtml = prof?.vocalSummary
            ? `<section><h2>Vocal Hallmarks: ${escapeHtml(prof.vocalKeywords.join(' '))}</h2><p>${escapeHtml(prof.vocalSummary)}</p></section>`
            : '';

        const archiveQuoteHtml = prof?.quoteText && prof?.quoteBookSlug
            ? `<blockquote>"${escapeHtml(prof.quoteText)}" — From <a href="/book/${prof.quoteBookSlug}/">${escapeHtml(prof.quoteBookTitle || '')}</a></blockquote>`
            : '';

        const bodyContent = `
            <div id="no-js-content" style="max-width: 800px; margin: 0 auto; padding: 20px; font-family: sans-serif;">
                <h1>${escapeHtml(narrator.name)} Long Audiobooks & Narrations</h1>
                <p><strong>${narrator.books.length} Epic Performances • Over ${roundedHours} Hours of Narration</strong></p>
                ${heroBioHtml}
                ${longestHtml}
                ${hallmarksHtml}
                ${archiveQuoteHtml}
                <hr />
                <h2>Epic Audiobooks Narrated by ${escapeHtml(narrator.name)}</h2>
                ${booksListHtml}
            </div>
        `;

        const absoluteUrl = BASE_URL + '/narrator/' + slug + '/';
        const absoluteCoverUrl = BASE_URL + '/assets/social-share-2.jpg';

        const jsonLd = {
            '@context': 'https://schema.org',
            '@graph': [
                {
                    '@type': 'ProfilePage',
                    name: metaTitle,
                    description: metaDesc,
                    url: absoluteUrl,
                    mainEntity: {
                        '@type': 'Person',
                        name: narrator.name,
                        ...(prof?.heroBioPlain ? { description: `${prof.heroBioPlain} ${prof.vocalSummary || ''}`.trim() } : {}),
                        ...(prof?.referenceUrl ? { sameAs: [prof.referenceUrl] } : {})
                    },
                    hasPart: {
                        '@type': 'ItemList',
                        numberOfItems: narrator.books.length,
                        itemListElement: narrator.books.map((b, idx) => ({
                            '@type': 'ListItem',
                            position: idx + 1,
                            item: {
                                '@type': 'Audiobook',
                                name: b.title,
                                readBy: { '@type': 'Person', name: narrator.name },
                                url: `${BASE_URL}/book/${b.slug}/`
                            }
                        }))
                    }
                },
                {
                    '@type': 'BreadcrumbList',
                    itemListElement: [
                        { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
                        { '@type': 'ListItem', position: 2, name: 'Narrators', item: `${BASE_URL}/narrators/` },
                        { '@type': 'ListItem', position: 3, name: narrator.name, item: absoluteUrl }
                    ]
                }
            ]
        };

        let html = template;
        html = html.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(metaTitle)}</title>`);
        html = html.replace(/<meta name="description" content="[^"]+" \/>/, `<meta name="description" content="${escapeHtml(metaDesc)}" />`);
        html = html.replace(/<meta property="og:title" content="[^"]+" \/>/, `<meta property="og:title" content="${escapeHtml(metaTitle)}" />`);
        html = html.replace(/<meta property="og:description" content="[^"]+" \/>/, `<meta property="og:description" content="${escapeHtml(metaDesc)}" />`);
        html = html.replace(/<meta property="og:image" content="[^"]+" \/>/, `<meta property="og:image" content="${absoluteCoverUrl}" />`);
        html = html.replace(/<meta property="og:url" content="[^"]+" \/>/, `<meta property="og:url" content="${absoluteUrl}" />`);
        html = html.replace(/<link rel="canonical" href="[^"]+" \/>/, `<link rel="canonical" href="${absoluteUrl}" />`);
        html = html.replace('<!-- SEO_CONTENT_HOLDER -->', bodyContent);
        html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script></head>`);

        const outDir = path.join(DIST_DIR, 'narrator', slug);
        if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
        fs.writeFileSync(path.join(outDir, 'index.html'), html);
        narratorCount++;
    });
    console.log(`✅ Prerendered ${narratorCount} "Thick" narrator pages.`);
    
    // --- Collection Detail Prerendering (Enriched) ---
    if (collectionsContent) {
        const parsedCollections = parseExportedTsArray(collectionsContent, 'collections');
        let cdCount = 0;
        for (const col of parsedCollections) {
            const slug = col?.slug;
            if (!slug) continue;

            const title = col.title || '';
            const cardOverview = col.cardOverview || '';
            const heroSubtitle = col.heroSubtitle || '';
            const editorialHeading = col.editorialHeading || '';
            const editorialIntro = col.editorialIntro || '';
            const editorialBody = Array.isArray(col.editorialBody) ? col.editorialBody : [];
            const desc = col.description || '';
            const coverUrl = col.coverUrl || '/assets/social-share-2.jpg';
            const faqs = Array.isArray(col.faqs) ? col.faqs : [];

            const absoluteUrl = BASE_URL + '/collections/' + slug + '/';
            const absoluteCoverUrl = coverUrl.startsWith('http') ? coverUrl : BASE_URL + coverUrl;
            const effectiveSubtitle = heroSubtitle || desc || '';
            const seoTitle = col.metaTitle || (title.length <= 42 ? `${title} | The Long Book Club` : `${title} | TLBC`);
            const seoDescription = col.metaDescription || heroSubtitle || cardOverview || desc || '';

            const bookIds = Array.isArray(col.bookIds) ? col.bookIds : [];
            const resolvedBooks = [];
            
            // Build the list of books for injection
            let bookListHtml = '<ul>';
            for (const id of bookIds) {
                const book = allBooks.find(b => b.id === id);
                if (book) {
                    resolvedBooks.push(book);
                    let snippetTitle = book.teaserTitle ? `<h4>${escapeHtml(book.teaserTitle)}</h4>` : '';
                    let snippetText = book.teaser || book.cardOverview || book.description || '';
                    if (slug === 'hard-magic-systems' && book.id === '107') {
                        snippetTitle = `<h4>[Collection Wildcard] The Dark Alchemical Wildcard: Magic as Brutal Bioengineering</h4>`;
                        snippetText = `Our collection wildcard. While rooted in gothic romantasy and wartime survival, SenLinYu strips away wand-waving in favor of forensic medicine, cellular grafting, and systemic toxicity. Here, bodily modifications and alchemical enhancements obey unforgiving physical laws with devastating bodily costs.`;
                    } else if (slug === 'grimdark-fantasy' && book.id === '415') {
                        snippetText = `The Age of Madness is the sequel trilogy to Joe Abercrombie's First Law (start with The Blade Itself above). Set nearly thirty years after Last Argument of Kings as industrial smoke rises over Adua, a ruthless new generation is swept into rebellion and war—with Steven Pacey returning in explosive form.`;
                    }
                    const snippetP = snippetText ? `<p>${escapeHtml(snippetText)}</p>` : '';
                    bookListHtml += `<li>
                        <h3><a href="/book/${book.slug}/">${escapeHtml(book.title)}</a> by ${escapeHtml(book.author)} (${escapeHtml(book.length)})</h3>
                        ${snippetTitle}
                        ${snippetP}
                    </li>`;
                }
            }
            bookListHtml += '</ul>';

            const extraBriefingHtml = (editorialBody && editorialBody.length > 0)
                ? editorialBody.map(p => `<p>${formatRichTextHtml(p)}</p>`).join('')
                : '';

            const briefingHtml = editorialIntro ? `
                <div class="curator-briefing" style="margin: 20px 0; padding: 15px; background: #fafaf6; border-left: 3px solid #ed835e;">
                    <h2>${escapeHtml(editorialHeading || "Curator's Briefing")}</h2>
                    <p>${formatRichTextHtml(editorialIntro)}</p>
                    ${extraBriefingHtml}
                </div>
            ` : '';

            const faqHtml = buildFaqSectionHtml(faqs, 'Collection Quick Answers & FAQs');
            const faqSchema = buildFaqSchemaNode(faqs);

            const bodyContent = `
                <div id="no-js-content" style="max-width: 800px; margin: 0 auto; padding: 20px; font-family: sans-serif;">
                    <h1>${escapeHtml(title)}</h1>
                    ${effectiveSubtitle ? `<h2>${escapeHtml(effectiveSubtitle)}</h2>` : ''}
                    ${briefingHtml}
                    <hr />
                    <h2>Books in this Collection</h2>
                    ${bookListHtml}
                    ${faqHtml}
                </div>
            `;

            const collectionJsonLd = {
                '@context': 'https://schema.org',
                '@graph': [
                    {
                        '@type': 'CollectionPage',
                        name: seoTitle,
                        description: seoDescription,
                        url: absoluteUrl,
                        mainEntity: {
                            '@type': 'ItemList',
                            numberOfItems: resolvedBooks.length,
                            itemListElement: resolvedBooks.map((b, idx) => ({
                                '@type': 'ListItem',
                                position: idx + 1,
                                item: {
                                    '@type': 'Audiobook',
                                    name: b.title,
                                    author: { '@type': 'Person', name: b.author },
                                    url: `${BASE_URL}/book/${b.slug}/`
                                }
                            }))
                        }
                    },
                    {
                        '@type': 'BreadcrumbList',
                        itemListElement: [
                            { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
                            { '@type': 'ListItem', position: 2, name: 'Collections', item: `${BASE_URL}/collections/` },
                            { '@type': 'ListItem', position: 3, name: title, item: absoluteUrl }
                        ]
                    },
                    ...(faqSchema ? [faqSchema] : [])
                ]
            };

            let html = template;
            html = html.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(seoTitle)}</title>`);
            html = html.replace(/<meta name="description" content="[^"]+" \/>/, `<meta name="description" content="${escapeHtml(seoDescription)}" />`);
            // OG tags
            html = html.replace(/<meta property="og:title" content="[^"]+" \/>/, `<meta property="og:title" content="${escapeHtml(seoTitle)}" />`);
            html = html.replace(/<meta property="og:description" content="[^"]+" \/>/, `<meta property="og:description" content="${escapeHtml(seoDescription)}" />`);
            html = html.replace(/<meta property="og:image" content="[^"]+" \/>/, `<meta property="og:image" content="${absoluteCoverUrl}" />`);
            html = html.replace(/<meta property="og:url" content="[^"]+" \/>/, `<meta property="og:url" content="${absoluteUrl}" />`);
            html = html.replace(/<link rel="canonical" href="[^"]+" \/>/, `<link rel="canonical" href="${absoluteUrl}" />`);

            // Twitter Card tags
            html = html.replace(/<meta name="twitter:title" content="[^"]+" \/>/, `<meta name="twitter:title" content="${escapeHtml(seoTitle)}" />`);
            html = html.replace(/<meta name="twitter:description" content="[^"]+" \/>/, `<meta name="twitter:description" content="${escapeHtml(seoDescription)}" />`);
            html = html.replace(/<meta name="twitter:image" content="[^"]+" \/>/, `<meta name="twitter:image" content="${absoluteCoverUrl}" />`);

            html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(collectionJsonLd)}</script>\n</head>`);
            html = html.replace('<!-- SEO_CONTENT_HOLDER -->', bodyContent);
            
            const outDir = path.join(DIST_DIR, 'collections', slug);
            if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
            fs.writeFileSync(path.join(outDir, 'index.html'), html);
            cdCount++;
        }
        console.log(`✅ Prerendered ${cdCount} "Thick" collection detail pages.`);
    }

    // --- 404 Page Prerendering ---
    let notFoundHtml = template;
    notFoundHtml = notFoundHtml.replace(/<title>.*?<\/title>/, `<title>Lost in the Library (404) | The Long Book Club</title>`);
    notFoundHtml = notFoundHtml.replace(/<meta name="description" content="[^"]+" \/>/, `<meta name="description" content="You have stumbled into our secret, uncatalogued collection: epic audiobooks about getting lost and finding your way home." />`);
    if (/<meta name="robots" content="[^"]+" \/>/.test(notFoundHtml)) {
        notFoundHtml = notFoundHtml.replace(/<meta name="robots" content="[^"]+" \/>/, '<meta name="robots" content="noindex, follow" />');
    } else {
        notFoundHtml = notFoundHtml.replace('</head>', '    <meta name="robots" content="noindex, follow" />\n  </head>');
    }

    const notFoundBody = `
        <div id="no-js-content" style="max-width: 800px; margin: 0 auto; padding: 100px 20px; font-family: sans-serif; text-align: center;">
            <p style="text-transform: uppercase; letter-spacing: 0.2em; font-weight: bold; color: #ff6b4a;">A Secret Archive • 404</p>
            <h1 style="font-family: Lora, Georgia, serif; font-style: italic; font-size: 3.5rem; line-height: 0.95; letter-spacing: -0.04em; color: #2c5143;">Lost in<br />the Library</h1>
            <p>You may have taken a wrong turn down an unmarked corridor of the stacks, but consider this a fortunate misdirection: you’ve slipped behind the hidden bookcase into the club’s private vault.</p>
            <p>The page you sought has vanished into the shadows, but in its place, you’ve discovered our secret, unlisted collection of mammoth audiobooks dedicated to the art of getting hopelessly lost—and the monumental journeys taken to find your way home.</p>
            <p><a href="/long-book-finder/">Search the Long Book Finder &rarr;</a> | <a href="/collections/">Explore Collections &rarr;</a></p>
            <hr style="margin: 40px 0; border: none; border-top: 1px solid #ddd;" />
            <h2>The Secret Shelf: Epics in Getting Lost & Finding Home</h2>
            <ul style="text-align: left; line-height: 1.8;">
                <li><a href="/book/odyssey-stephen-fry/"><strong>Odyssey</strong> by Stephen Fry</a> (10h 36m) &mdash; The archetypal ten-year voyage home across mythic seas.</li>
                <li><a href="/book/project-hail-mary/"><strong>Project Hail Mary</strong> by Andy Weir</a> (16h 10m) &mdash; Stranded in deep space, solving impossible science to save Earth and return home.</li>
                <li><a href="/book/the-terror-dan-simmons/"><strong>The Terror</strong> by Dan Simmons</a> (28h 28m) &mdash; A lost polar expedition's desperate battle against Arctic ice and an unseen stalker.</li>
                <li><a href="/book/shantaram-gregory-david-roberts/"><strong>Shantaram</strong> by Gregory David Roberts</a> (43h 0m) &mdash; An exiled fugitive finding an unexpected spiritual home in Bombay's slums.</li>
                <li><a href="/book/the-fellowship-of-the-ring-jrr-tolkien/"><strong>The Fellowship of the Ring</strong> by J.R.R. Tolkien</a> (19h 7m) &mdash; Stepping out from the Shire on a perilous quest, longing for the day to return.</li>
                <li><a href="/book/outlander-diana-gabaldon/"><strong>Outlander</strong> by Diana Gabaldon</a> (32h 38m) &mdash; Trapped two centuries in the past, struggling to survive and return home.</li>
            </ul>
        </div>
    `;
    notFoundHtml = notFoundHtml.replace('<!-- SEO_CONTENT_HOLDER -->', notFoundBody);
    fs.writeFileSync(path.join(DIST_DIR, '404.html'), notFoundHtml);
    const notFoundDir = path.join(DIST_DIR, '404');
    if (!fs.existsSync(notFoundDir)) fs.mkdirSync(notFoundDir, { recursive: true });
    fs.writeFileSync(path.join(notFoundDir, 'index.html'), notFoundHtml);
    console.log('✅ Prerendered 404.html and /404/ page.');

    // --- Legacy Redirect Map Generation (.htaccess) ---
    console.log('🔗 Generating Legacy Redirect Map for .htaccess...');
    let redirectRules = '\n# --- ID to Slug Legacy Redirects (Generated) ---\n';
    const allBookBlocks = extractAllBlocks(booksContent);
    for (const block of allBookBlocks) {
        const id = extractField(block, 'id');
        const slug = extractField(block, 'slug');
        if (id && slug) {
            // Support both /book/ID and /book/ID/ (trailing slash)
            redirectRules += `Redirect 301 /book/${id} /book/${slug}/\n`;
            redirectRules += `Redirect 301 /book/${id}/ /book/${slug}/\n`;
        }
    }

    const dotHtmlTemplate = `
<IfModule mod_mime.c>
  AddType text/javascript .js .mjs
  AddType text/css .css
  AddType image/svg+xml .svg
</IfModule>

<IfModule mod_headers.c>
  # Enable open CORS for public crawler and metadata files (sitemap.xml, robots.txt, ai.txt)
  <FilesMatch "\\.(xml|txt)$">
    Header set Access-Control-Allow-Origin "*"
    Header set Access-Control-Allow-Methods "GET, HEAD, OPTIONS"
    Header set Access-Control-Allow-Headers "*"
  </FilesMatch>

  # HTML documents should always revalidate so browsers immediately receive current bundle hashes
  <FilesMatch "\\.(html|htm)$">
    Header set Cache-Control "no-cache, no-store, must-revalidate"
    Header set Pragma "no-cache"
    Header set Expires 0
  </FilesMatch>

  # Hashed static assets can be safely cached long-term (1 year)
  <FilesMatch "\\.(js|css|webp|jpg|jpeg|png|gif|svg|woff|woff2|ttf|eot)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
</IfModule>

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  
  # Force non-www domain canonicalization
  RewriteCond %{HTTP_HOST} ^www\\.(.+) [NC]
  RewriteRule ^(.*)$ https://%1/$1 [R=301,L]
  
  # Plural to Singular Canonical 301 Redirects
  RewriteRule ^genres/(.*)$ /genre/$1 [R=301,L]
  RewriteRule ^books/(.*)$ /book/$1 [R=301,L]

  # Strip accidental doubled Markdown URLs if crawled (e.g. /book/slug/](https://...)
  RewriteRule ^(.*)\]\(.*$ /$1 [R=301,L]

  # Force trailing slash on directories for SEO consistency and Prerender discovery
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_URI} !(.*)/$
  RewriteCond %{REQUEST_URI} ^/(book|genre|collections|journal|ledger|links|long-book-finder|about|privacy|authors|author|narrators|narrator|narrator-styles) [NC]
  RewriteRule ^(.*)$ $1/ [L,R=301]

  ${redirectRules}
  
  # --- Book Alias Redirects (Manual) ---
  Redirect 301 /book/project-hail-mary-andy-weir /book/project-hail-mary/
  Redirect 301 /book/project-hail-mary-andy-weir/ /book/project-hail-mary/
  Redirect 301 /books/project-hail-mary /book/project-hail-mary/
  Redirect 301 /books/project-hail-mary/ /book/project-hail-mary/

  # --- Genre Redirects (Manual) ---
  Redirect 301 /genre/nonfiction /genre/non-fiction/
  Redirect 301 /genre/nonfiction/ /genre/non-fiction/
  Redirect 301 /genre/contemporary /genre/contemporary-fiction/
  Redirect 301 /genre/contemporary/ /genre/contemporary-fiction/
  Redirect 301 /genre/social-satire /genre/satire/
  Redirect 301 /genre/social-satire/ /genre/satire/
  Redirect 301 /genre/technology /genre/science-fiction/
  Redirect 301 /genre/technology/ /genre/science-fiction/
  Redirect 301 /genre/fiction /genre/literary-fiction/
  Redirect 301 /genre/fiction/ /genre/literary-fiction/
  Redirect 301 /genre/techno-thriller /genre/technothriller/
  Redirect 301 /genre/techno-thriller/ /genre/technothriller/
  Redirect 301 /genre/russian-literature /genre/russian-lit/
  Redirect 301 /genre/russian-literature/ /genre/russian-lit/
  Redirect 301 /genre/classic /genre/classics/
  Redirect 301 /genre/classic/ /genre/classics/
  Redirect 301 /genre/magic-academy /genre/magic-school/
  Redirect 301 /genre/magic-academy/ /genre/magic-school/
  Redirect 301 /genre/grimdark-fantasy /genre/grimdark/
  Redirect 301 /genre/grimdark-fantasy/ /genre/grimdark/

  # --- Author Redirects (Manual) ---
  Redirect 301 /author/robert-jordan-brandon-sanderson /author/robert-jordan/
  Redirect 301 /author/robert-jordan-brandon-sanderson/ /author/robert-jordan/
  Redirect 301 /author/jo-nesb /author/jo-nesbo/
  Redirect 301 /author/jo-nesb/ /author/jo-nesbo/
  Redirect 301 /author/samuel-bjrk /author/samuel-bjork/
  Redirect 301 /author/samuel-bjrk/ /author/samuel-bjork/
  Redirect 301 /author/bryce-o /author/bryce-oconnor-luke-chmilenko/
  Redirect 301 /author/bryce-o/ /author/bryce-oconnor-luke-chmilenko/

  # Prevent missing static assets from falling back to index.html (return clean 404 instead of HTML)
  RewriteCond %{REQUEST_URI} ^/(assets|covers)/ [NC]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteRule ^ - [R=404,L]

  # Custom Error Document
  ErrorDocument 404 /404.html

  # Standard SPA Fallback
  DirectoryIndex index.html
  Options -MultiViews
  
  RewriteRule ^index\\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
`;

    fs.writeFileSync(path.join(DIST_DIR, '.htaccess'), dotHtmlTemplate);
    fs.writeFileSync(path.join(__dirname, '../public/.htaccess'), dotHtmlTemplate);
    
    // Convenience copy for user upload (non-hidden)
    fs.writeFileSync(path.join(DIST_DIR, 'htaccess.txt'), dotHtmlTemplate);
    fs.writeFileSync(path.join(__dirname, '../public/htaccess.txt'), dotHtmlTemplate);
    
    console.log('✅ Generated .htaccess and htaccess.txt with legacy redirect map.');
}

prerender();
