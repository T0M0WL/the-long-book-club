/**
 * Centralized geo-aware Amazon Affiliate link helpers for The Long Book Club.
 * Routes to the visitor's regional Amazon storefront using timezone + locale heuristics
 * (consistent with AudiblePromoBanner.tsx) while attaching the OneLink-enabled tag.
 */
export const AMAZON_AFFILIATE_TAG = 'thelongbookclub-21';

/**
 * Official Amazon UK Audible Associates landing page for Free Trial / 99p promos.
 * Individual book CTAs always use direct /dp/ASIN?tag=thelongbookclub-21 links
 * (since Amazon's /hz/audible/mlp/mfpdp/ template strips the book & buy box for logged-in members).
 */
export const AUDIBLE_UK_BOUNTY_LANDING_URL = `https://www.amazon.co.uk/hz/audible/mlp?tag=${AMAZON_AFFILIATE_TAG}`;

export type AmazonStorefrontDomain =
    | 'www.amazon.co.uk'
    | 'www.amazon.com'
    | 'www.amazon.ca'
    | 'www.amazon.com.au'
    | 'www.amazon.de'
    | 'www.amazon.fr';

export function detectAmazonStorefront(): AmazonStorefrontDomain {
    if (typeof window === 'undefined') return 'www.amazon.co.uk';
    try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        const lang = (navigator.language || '').toLowerCase();

        if (
            tz === 'Europe/London' ||
            tz === 'Europe/Belfast' ||
            tz === 'Europe/Jersey' ||
            tz === 'Europe/Guernsey' ||
            tz === 'Europe/Isle_of_Man' ||
            lang === 'en-gb'
        ) {
            return 'www.amazon.co.uk';
        }
        if (tz.startsWith('Australia/') || lang === 'en-au') {
            return 'www.amazon.com.au';
        }
        if (
            tz.startsWith('Canada/') ||
            tz === 'America/Toronto' ||
            tz === 'America/Vancouver' ||
            tz === 'America/Montreal' ||
            tz === 'America/Edmonton' ||
            tz === 'America/Winnipeg' ||
            tz === 'America/Halifax' ||
            lang === 'en-ca' ||
            lang === 'fr-ca'
        ) {
            return 'www.amazon.ca';
        }
        if (tz.startsWith('America/') || tz.startsWith('US/') || lang === 'en-us') {
            return 'www.amazon.com';
        }
        if (tz === 'Europe/Berlin' || tz === 'Europe/Vienna' || tz === 'Europe/Zurich' || lang.startsWith('de')) {
            return 'www.amazon.de';
        }
        if (tz === 'Europe/Paris' || lang.startsWith('fr')) {
            return 'www.amazon.fr';
        }
    } catch {
        // Fallback to UK OneLink storefront
    }
    return 'www.amazon.co.uk';
}

export function buildAmazonBookSearchUrl(
    title: string,
    author?: string | null,
    _domain: AmazonStorefrontDomain = 'www.amazon.co.uk'
): string {
    const cleanAuthor = (author || '').replace(/\s*\(Ed\.?\)\s*/gi, '').trim();
    const query = cleanAuthor ? `${title} ${cleanAuthor}` : title;
    // Always route via UK home storefront with UK tag so Amazon OneLink handles international forwarding
    return `https://www.amazon.co.uk/s?k=${encodeURIComponent(query)}&i=stripbooks&tag=${AMAZON_AFFILIATE_TAG}`;
}

export function buildAmazonAuthorUrl(
    authorName: string,
    _domain: AmazonStorefrontDomain = 'www.amazon.co.uk'
): string {
    const cleanAuthor = authorName.replace(/\s*\(Ed\.?\)\s*/gi, '').trim();
    // Always route via UK home storefront with UK tag so Amazon OneLink handles international forwarding
    return `https://www.amazon.co.uk/s?k=${encodeURIComponent(cleanAuthor)}&i=stripbooks&tag=${AMAZON_AFFILIATE_TAG}`;
}

/**
 * Returns the canonical audiobook affiliate link (/dp/ASIN?tag=thelongbookclub-21)
 * for direct book CTAs so both new and existing Audible members see the full
 * Amazon product page, buy box, and OneLink international routing.
 */
export function resolveAudibleAffiliateUrl(rawUrl?: string | null): string {
    if (!rawUrl) return AUDIBLE_UK_BOUNTY_LANDING_URL;
    return rawUrl;
}

/**
 * Converts a canonical thelongbookclub.com URL to an in-app React Router path
 * so internal navigation stays inside the SPA in both dev and production.
 */
export function toInternalSitePath(url: string): string {
    try {
        const parsed = new URL(url);
        if (parsed.hostname === 'thelongbookclub.com' || parsed.hostname === 'www.thelongbookclub.com') {
            return `${parsed.pathname}${parsed.search}${parsed.hash}`;
        }
    } catch {
        // Already a relative path
    }
    return url;
}
