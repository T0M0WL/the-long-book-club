/**
 * Central platform pricing, monthly hour caps, and known catalogue flags
 * for the "Where to Listen: Audible vs. Spotify" book-page comparison widget.
 *
 * Update prices or caps here once to refresh all 728+ book pages instantly.
 * Last verified: December 2026 (Spotify 30-hour Audiobooks+ launch).
 */

export type PricingCurrency = 'GBP' | 'USD';

export interface RegionalPlatformPricing {
    currency: PricingCurrency;
    symbol: '£' | '$';
    audibleCredit: number;          // Audible Premium Plus monthly (1 credit, own forever)
    spotifyPremiumBase: number;     // Spotify Premium Individual base plan (includes 15h/mo)
    spotifyBaseHours: number;       // Included monthly hours in Spotify Premium
    spotify15AddOnPrice: number;    // Audiobooks+ 15h add-on (+15h = 30h total + ∞ catalog)
    spotify15TotalHours: number;
    spotify30AddOnPrice: number;    // Audiobooks+ 30h add-on (+30h = 45h total + ∞ catalog)
    spotify30TotalHours: number;
    spotifyTopUpHours: number;      // One-time extra hour top-up block
    spotifyTopUpPrice: number;
}

export const PLATFORM_PRICING_UPDATED = 'December 2026';

export const PLATFORM_PRICING: Record<PricingCurrency, RegionalPlatformPricing> = {
    GBP: {
        currency: 'GBP',
        symbol: '£',
        audibleCredit: 8.99,
        spotifyPremiumBase: 12.99,
        spotifyBaseHours: 15,
        spotify15AddOnPrice: 8.99,
        spotify15TotalHours: 30,
        spotify30AddOnPrice: 13.99,
        spotify30TotalHours: 45,
        spotifyTopUpHours: 10,
        spotifyTopUpPrice: 9.99,
    },
    USD: {
        currency: 'USD',
        symbol: '$',
        audibleCredit: 14.95,
        spotifyPremiumBase: 12.99,
        spotifyBaseHours: 15,
        spotify15AddOnPrice: 11.99,
        spotify15TotalHours: 30,
        spotify30AddOnPrice: 19.99,
        spotify30TotalHours: 45,
        spotifyTopUpHours: 10,
        spotifyTopUpPrice: 12.99,
    },
};

/**
 * Verified Audible Originals & Audible-exclusive titles not available on Spotify.
 */
export const AUDIBLE_EXCLUSIVE_SLUGS = new Set<string>([
    'project-hail-mary',
    'sherlock-holmes-the-definitive-collection-arthur-conan-doyle',
    'dracula-audible-edition-bram-stoker',
    'the-sandman-neil-gaiman',
    'little-women-louisa-may-alcott',
    'columbus-day-craig-alanson',
    // Dungeon Crawler Carl (Soundbooth Theater / Audible Exclusive)
    'dungeon-crawler-carl-matt-dinniman',
    'carls-doomsday-scenario-matt-dinniman',
    'the-dungeon-anarchists-cookbook-matt-dinniman',
    'the-gate-of-the-feral-gods-matt-dinniman',
    'the-butchers-masquerade-matt-dinniman',
    'the-eye-of-the-bedlam-bride-matt-dinniman',
    'this-inevitable-ruin-matt-dinniman',
    'a-parade-of-horribles-matt-dinniman',
    // He Who Fights with Monsters (Podium / Audible Exclusive)
    'he-who-fights-with-monsters-shirtaloon-travis-deverell',
    'he-who-fights-with-monsters-2-shirtaloon-travis-deverell',
    'he-who-fights-with-monsters-3-shirtaloon-travis-deverell',
    'he-who-fights-with-monsters-4-shirtaloon-travis-deverell',
    'he-who-fights-with-monsters-5-shirtaloon-travis-deverell',
    'he-who-fights-with-monsters-6-shirtaloon-travis-deverell',
    'he-who-fights-with-monsters-7-shirtaloon-travis-deverell',
    'he-who-fights-with-monsters-8-shirtaloon-travis-deverell',
    'he-who-fights-with-monsters-9-shirtaloon-travis-deverell',
    'he-who-fights-with-monsters-10-shirtaloon-travis-deverell',
    'he-who-fights-with-monsters-11-shirtaloon-travis-deverell',
    'he-who-fights-with-monsters-12-shirtaloon-travis-deverell',
    'he-who-fights-with-monsters-13-shirtaloon-travis-deverell',
    // The Primal Hunter (Podium / Audible Exclusive)
    'the-primal-hunter-zogarth',
    'the-primal-hunter-2-zogarth',
    'the-primal-hunter-3-zogarth',
    'the-primal-hunter-4-zogarth',
    'the-primal-hunter-5-zogarth',
    'the-primal-hunter-6-zogarth',
    'the-primal-hunter-7-zogarth',
    'the-primal-hunter-8-zogarth',
    'the-primal-hunter-9-zogarth',
    'the-primal-hunter-10-zogarth',
    'the-primal-hunter-11-zogarth',
    'the-primal-hunter-12-zogarth',
    'the-primal-hunter-13-zogarth',
    'the-primal-hunter-14-zogarth',
    'the-primal-hunter-15-zogarth',
    'the-primal-hunter-16-zogarth',
]);

/**
 * Verified headline series included in Spotify's 10,000-title Audiobooks+ ∞ Unlimited Catalog.
 */
export const SPOTIFY_UNLIMITED_SLUGS = new Set<string>([
    'fourth-wing-rebecca-yarros',
    'iron-flame-rebecca-yarros',
    'onyx-storm-rebecca-yarros',
    'a-court-of-thorns-and-roses-sarah-j-maas',
    'a-court-of-mist-and-fury-sarah-j-maas',
    'a-court-of-wings-and-ruin-sarah-j-maas',
    'a-court-of-silver-flames-sarah-j-maas',
    'a-court-of-splintered-harmony-sarah-j-maas',
    'red-rising',
    'golden-son-pierce-brown',
    'morning-star-pierce-brown',
    'iron-gold-pierce-brown',
    'dark-age-pierce-brown',
    'light-bringer-pierce-brown',
    'the-fellowship-of-the-ring-jrr-tolkien',
    'the-two-towers-jrr-tolkien',
    'the-return-of-the-king-jrr-tolkien',
]);

export type PlatformWinner = 'audible' | 'spotify' | 'close';

export interface PlatformComparisonResult {
    winner: PlatformWinner;
    isAudibleExclusive: boolean;
    isSpotifyUnlimited: boolean;
    sealEyebrow: string;
    sealPlatform: 'Audible' | 'Spotify';
    sealRate: string;
    sealNote: string;
    headlinePrefix: string;
    headlineAccent: string;
    headlineSuffix: string;
    audiblePlanLabel: string;
    audibleRateLabel: string;
    audibleTotalLabel: string;
    spotifyPlanLabel: string;
    spotifyShortPlan: string;
    spotifyRateLabel: string;
    spotifyTotalLabel: string;
    ctaPrimary: boolean;
    explanationParagraph: string;
}

export function calculatePlatformComparison(params: {
    totalHours: number;
    hours: number;
    minutes: number;
    currency: PricingCurrency;
    creditCost: number;
    hasSpotifyPremium?: boolean;
    bookTitle?: string;
    bookSlug?: string;
}): PlatformComparisonResult {
    const {
        totalHours,
        hours,
        minutes,
        currency,
        creditCost,
        hasSpotifyPremium = false,
        bookTitle,
        bookSlug,
    } = params;
    const p = PLATFORM_PRICING[currency];
    const sym = p.symbol;
    const runtimeStr = `${hours}h ${String(minutes).padStart(2, '0')}m`;
    const safeHours = totalHours > 0 ? totalHours : 1;
    const audCph = creditCost / safeHours;
    const isCustom = Math.abs(creditCost - p.audibleCredit) > 0.01;
    const slug = (bookSlug || '').trim();
    const baseFee = hasSpotifyPremium ? 0 : p.spotifyPremiumBase;

    const isAudibleExclusive = Boolean(slug && AUDIBLE_EXCLUSIVE_SLUGS.has(slug));
    const isSpotifyUnlimited = !isAudibleExclusive && Boolean(slug && SPOTIFY_UNLIMITED_SLUGS.has(slug));

    const audiblePlanLabel = isCustom
        ? 'Custom credit · Own forever'
        : 'Premium Plus · 1 credit, own forever';
    const audibleRateLabel = `${sym}${audCph.toFixed(2)}/hr`;
    const audibleTotalLabel = `${sym}${creditCost.toFixed(2)} once`;
    const bookRef = bookTitle ? bookTitle : 'this audiobook';

    if (isAudibleExclusive) {
        return {
            winner: 'audible',
            isAudibleExclusive: true,
            isSpotifyUnlimited: false,
            sealEyebrow: 'Only Available On',
            sealPlatform: 'Audible',
            sealRate: `${sym}${audCph.toFixed(2)} / hr`,
            sealNote: 'audible exclusive',
            headlinePrefix: 'An ',
            headlineAccent: 'Audible Exclusive',
            headlineSuffix: ' — unavailable on Spotify and yours permanently for 1 credit.',
            audiblePlanLabel,
            audibleRateLabel,
            audibleTotalLabel,
            spotifyPlanLabel: 'Not in Spotify catalogue',
            spotifyShortPlan: 'unavailable',
            spotifyRateLabel: '—',
            spotifyTotalLabel: 'not listed',
            ctaPrimary: true,
            explanationParagraph: `This title is an Audible Exclusive and does not stream on Spotify. Calculated using ${isCustom ? `your custom credit price (${sym}${creditCost.toFixed(2)})` : `Audible Premium Plus (${sym}${p.audibleCredit.toFixed(2)}/credit)`} across ${runtimeStr}, with permanent library ownership.`,
        };
    }

    if (isSpotifyUnlimited) {
        const spotTotal = baseFee + p.spotify15AddOnPrice;
        const spotCph = spotTotal / safeHours;
        const ratio = audCph > 0 ? spotCph / audCph : 1;
        const audibleClearlyCheaper = !hasSpotifyPremium && spotCph > audCph + 0.02;

        return {
            winner: audibleClearlyCheaper ? 'audible' : 'close',
            isAudibleExclusive: false,
            isSpotifyUnlimited: true,
            sealEyebrow: 'Best Value On',
            sealPlatform: 'Audible',
            sealRate: `${sym}${audCph.toFixed(2)} / hr`,
            sealNote: audibleClearlyCheaper ? 'own forever' : 'or Spotify ∞',
            headlinePrefix: audibleClearlyCheaper ? 'Audible is ' : 'Streams unlimited on ',
            headlineAccent: audibleClearlyCheaper ? `${ratio.toFixed(1)}× cheaper per hour` : 'Spotify ∞',
            headlineSuffix: audibleClearlyCheaper
                ? ` vs. a full Spotify Audiobooks+ bill (${sym}${spotTotal.toFixed(2)}/mo), and you own it forever.`
                : ` (+${sym}${p.spotify15AddOnPrice.toFixed(2)}/mo add-on), or pay once on Audible to own forever.`,
            audiblePlanLabel,
            audibleRateLabel,
            audibleTotalLabel,
            spotifyPlanLabel: hasSpotifyPremium
                ? 'Audiobooks+ ∞ Add-On (unlimited rental)'
                : `Premium (${sym}${p.spotifyPremiumBase.toFixed(2)}) + ∞ Add-On (rental)`,
            spotifyShortPlan: hasSpotifyPremium
                ? `∞ +${sym}${p.spotify15AddOnPrice.toFixed(2)}/mo`
                : `∞ ${sym}${spotTotal.toFixed(2)}/mo`,
            spotifyRateLabel: `${sym}${spotCph.toFixed(2)}/hr`,
            spotifyTotalLabel: hasSpotifyPremium
                ? `+${sym}${p.spotify15AddOnPrice.toFixed(2)}/mo`
                : `${sym}${spotTotal.toFixed(2)}/mo`,
            ctaPrimary: audibleClearlyCheaper,
            explanationParagraph: hasSpotifyPremium
                ? `Included in Spotify's 10,000-title Unlimited Listening Catalog (+${sym}${p.spotify15AddOnPrice.toFixed(2)}/mo add-on on top of your existing Premium plan; effective hourly cost drops if you stream multiple ∞ titles). Audible lets you keep ${bookRef} forever for ${sym}${creditCost.toFixed(2)}.`
                : `Included in Spotify's 10,000-title Unlimited Listening Catalog, which requires Spotify Premium (${sym}${p.spotifyPremiumBase.toFixed(2)}/mo) plus the Audiobooks+ add-on (${sym}${p.spotify15AddOnPrice.toFixed(2)}/mo) = ${sym}${spotTotal.toFixed(2)}/mo total rental. Audible costs ${sym}${creditCost.toFixed(2)} once to own forever.`,
        };
    }

    if (totalHours <= p.spotifyBaseHours) {
        if (hasSpotifyPremium) {
            return {
                winner: 'spotify',
                isAudibleExclusive: false,
                isSpotifyUnlimited: false,
                sealEyebrow: 'Best Value On',
                sealPlatform: 'Spotify',
                sealRate: `${sym}0.00 extra`,
                sealNote: 'fits 15h cap',
                headlinePrefix: 'Fits inside ',
                headlineAccent: "Spotify Premium's 15h cap",
                headlineSuffix: ' — no extra credit needed with your existing plan.',
                audiblePlanLabel,
                audibleRateLabel,
                audibleTotalLabel,
                spotifyPlanLabel: 'Spotify Premium · 15h/mo included',
                spotifyShortPlan: '15h included',
                spotifyRateLabel: `${sym}0.00/hr`,
                spotifyTotalLabel: 'included',
                ctaPrimary: false,
                explanationParagraph: `At ${runtimeStr}, ${bookRef} fits inside your existing Spotify Premium plan's 15 monthly hours (rental access while subscribed; catalogue licensing varies by publisher). Prefer permanent ownership? One Audible credit works out to ${sym}${audCph.toFixed(2)}/hr.`,
            };
        }

        // Standalone comparison (no existing Spotify Premium)
        const spotTotal = p.spotifyPremiumBase;
        const spotCph = spotTotal / safeHours;
        const audibleWinsStandalone = audCph <= spotCph;

        if (audibleWinsStandalone) {
            const ratio = audCph > 0 ? spotCph / audCph : 1;
            return {
                winner: 'audible',
                isAudibleExclusive: false,
                isSpotifyUnlimited: false,
                sealEyebrow: 'Best Value On',
                sealPlatform: 'Audible',
                sealRate: `${sym}${audCph.toFixed(2)} / hr`,
                sealNote: 'own forever',
                headlinePrefix: 'Audible is ',
                headlineAccent: `${ratio.toFixed(1)}× cheaper per hour`,
                headlineSuffix: ` than subscribing to Spotify Premium (${sym}${spotTotal.toFixed(2)}/mo) — and you keep it forever.`,
                audiblePlanLabel,
                audibleRateLabel,
                audibleTotalLabel,
                spotifyPlanLabel: 'Spotify Premium · 15h/mo (rental)',
                spotifyShortPlan: `Premium ${sym}${spotTotal.toFixed(2)}/mo`,
                spotifyRateLabel: `${sym}${spotCph.toFixed(2)}/hr`,
                spotifyTotalLabel: `${sym}${spotTotal.toFixed(2)}/mo`,
                ctaPrimary: true,
                explanationParagraph: `Comparing standalone monthly plans: Audible Premium Plus (${sym}${creditCost.toFixed(2)}) beats a standalone Spotify Premium subscription (${sym}${spotTotal.toFixed(2)}/mo) and gives you permanent ownership. Already pay for Spotify music? Toggle above to see add-on pricing. Spotify licensing varies by publisher.`,
            };
        }

        // USD standalone <=15h: Spotify $12.99 vs Audible $14.95
        return {
            winner: 'spotify',
            isAudibleExclusive: false,
            isSpotifyUnlimited: false,
            sealEyebrow: 'Lower Monthly Cost',
            sealPlatform: 'Spotify',
            sealRate: `${sym}${spotCph.toFixed(2)} / hr`,
            sealNote: 'fits 15h cap',
            headlinePrefix: 'Fits inside ',
            headlineAccent: `Spotify Premium (${sym}${spotTotal.toFixed(2)}/mo)`,
            headlineSuffix: ` — or pay ${sym}${creditCost.toFixed(2)} on Audible to own permanently.`,
            audiblePlanLabel,
            audibleRateLabel,
            audibleTotalLabel,
            spotifyPlanLabel: 'Spotify Premium · 15h/mo (rental)',
            spotifyShortPlan: `Premium ${sym}${spotTotal.toFixed(2)}/mo`,
            spotifyRateLabel: `${sym}${spotCph.toFixed(2)}/hr`,
            spotifyTotalLabel: `${sym}${spotTotal.toFixed(2)}/mo`,
            ctaPrimary: false,
            explanationParagraph: `At ${runtimeStr}, ${bookRef} fits inside Spotify Premium's 15h monthly allowance (${sym}${spotTotal.toFixed(2)}/mo rental; catalogue licensing varies by publisher). Audible Premium Plus (${sym}${creditCost.toFixed(2)}) costs slightly more upfront, but you own the audiobook permanently.`,
        };
    }

    if (totalHours <= p.spotify15TotalHours) {
        const spotTotal = baseFee + p.spotify15AddOnPrice;
        const spotCph = spotTotal / safeHours;
        const ratio = audCph > 0 ? spotCph / audCph : 1;
        const isCheaper = spotCph > audCph + 0.01;
        const isEqual = Math.abs(spotCph - audCph) <= 0.01;

        return {
            winner: 'audible',
            isAudibleExclusive: false,
            isSpotifyUnlimited: false,
            sealEyebrow: 'Best Value On',
            sealPlatform: 'Audible',
            sealRate: `${sym}${audCph.toFixed(2)} / hr`,
            sealNote: 'own forever',
            headlinePrefix: isCheaper ? 'Audible is ' : isEqual ? 'Same ' : 'Beats Spotify’s 15h cap — ',
            headlineAccent: isCheaper
                ? `${ratio.toFixed(1)}× cheaper per hour`
                : isEqual
                    ? `${sym}${audCph.toFixed(2)}/hr`
                    : `${sym}${audCph.toFixed(2)}/hr to own`,
            headlineSuffix: isCheaper
                ? ` for this ${runtimeStr} listen, and you keep it forever.`
                : isEqual
                    ? ` as Spotify's 30h add-on — except Audible is yours forever.`
                    : ` permanently, without paying for Spotify Premium on top.`,
            audiblePlanLabel,
            audibleRateLabel,
            audibleTotalLabel,
            spotifyPlanLabel: hasSpotifyPremium
                ? 'Audiobooks+ 15h Add-On (30h cap · rental)'
                : `Premium (${sym}${p.spotifyPremiumBase.toFixed(2)}) + 15h Add-On (30h cap)`,
            spotifyShortPlan: hasSpotifyPremium
                ? `30h +${sym}${p.spotify15AddOnPrice.toFixed(2)}/mo`
                : `30h ${sym}${spotTotal.toFixed(2)}/mo`,
            spotifyRateLabel: `${sym}${spotCph.toFixed(2)}/hr`,
            spotifyTotalLabel: hasSpotifyPremium
                ? `+${sym}${p.spotify15AddOnPrice.toFixed(2)}/mo`
                : `${sym}${spotTotal.toFixed(2)}/mo`,
            ctaPrimary: true,
            explanationParagraph: hasSpotifyPremium
                ? `At ${runtimeStr}, this book exceeds Spotify Premium's 15h monthly limit and needs the +${sym}${p.spotify15AddOnPrice.toFixed(2)}/mo Audiobooks+ add-on on top of your existing plan to finish in one month. One Audible credit (${sym}${creditCost.toFixed(2)}) gives you permanent ownership. Spotify licensing varies by publisher.`
                : `Finishing ${runtimeStr} in one month on Spotify requires Spotify Premium (${sym}${p.spotifyPremiumBase.toFixed(2)}/mo) plus the 15h Audiobooks+ add-on (${sym}${p.spotify15AddOnPrice.toFixed(2)}/mo) = ${sym}${spotTotal.toFixed(2)}/mo rental. Audible costs ${sym}${creditCost.toFixed(2)} once to own forever. Spotify licensing varies by publisher.`,
        };
    }

    if (totalHours <= p.spotify30TotalHours) {
        const spotTotal = baseFee + p.spotify30AddOnPrice;
        const spotCph = spotTotal / safeHours;
        const ratio = audCph > 0 ? spotCph / audCph : 1;

        return {
            winner: 'audible',
            isAudibleExclusive: false,
            isSpotifyUnlimited: false,
            sealEyebrow: 'Best Value On',
            sealPlatform: 'Audible',
            sealRate: `${sym}${audCph.toFixed(2)} / hr`,
            sealNote: 'own forever',
            headlinePrefix: 'Audible is ',
            headlineAccent: `${ratio.toFixed(1)}× cheaper per hour`,
            headlineSuffix: ` than Spotify's 45h tier for this ${runtimeStr} epic.`,
            audiblePlanLabel,
            audibleRateLabel,
            audibleTotalLabel,
            spotifyPlanLabel: hasSpotifyPremium
                ? 'Audiobooks+ 30h Add-On (45h cap · rental)'
                : `Premium (${sym}${p.spotifyPremiumBase.toFixed(2)}) + 30h Add-On (45h cap)`,
            spotifyShortPlan: hasSpotifyPremium
                ? `45h +${sym}${p.spotify30AddOnPrice.toFixed(2)}/mo`
                : `45h ${sym}${spotTotal.toFixed(2)}/mo`,
            spotifyRateLabel: `${sym}${spotCph.toFixed(2)}/hr`,
            spotifyTotalLabel: hasSpotifyPremium
                ? `+${sym}${p.spotify30AddOnPrice.toFixed(2)}/mo`
                : `${sym}${spotTotal.toFixed(2)}/mo`,
            ctaPrimary: true,
            explanationParagraph: hasSpotifyPremium
                ? `Finishing ${runtimeStr} in one month on Spotify requires the +${sym}${p.spotify30AddOnPrice.toFixed(2)}/mo 30-hour Audiobooks+ add-on on top of your Premium plan (rental only). Audible costs ${sym}${creditCost.toFixed(2)} once to own forever. Spotify licensing varies by publisher.`
                : `Finishing ${runtimeStr} in one month on Spotify requires Spotify Premium (${sym}${p.spotifyPremiumBase.toFixed(2)}/mo) plus the 30h Audiobooks+ add-on (${sym}${p.spotify30AddOnPrice.toFixed(2)}/mo) = ${sym}${spotTotal.toFixed(2)}/mo rental. Audible costs ${sym}${creditCost.toFixed(2)} once to own forever. Spotify licensing varies by publisher.`,
        };
    }

    // Over 45 hours: needs 45h add-on + 10h top-up(s) to finish in a single month
    const extraTopUps = Math.ceil((totalHours - p.spotify30TotalHours) / p.spotifyTopUpHours);
    const addOnTotal = p.spotify30AddOnPrice + extraTopUps * p.spotifyTopUpPrice;
    const spotTotal = baseFee + addOnTotal;
    const spotCph = spotTotal / safeHours;
    const ratio = audCph > 0 ? spotCph / audCph : 1;

    return {
        winner: 'audible',
        isAudibleExclusive: false,
        isSpotifyUnlimited: false,
        sealEyebrow: 'Best Value On',
        sealPlatform: 'Audible',
        sealRate: `${sym}${audCph.toFixed(2)} / hr`,
        sealNote: 'own forever',
        headlinePrefix: 'Audible is ',
        headlineAccent: `${ratio.toFixed(1)}× cheaper per hour`,
        headlineSuffix: ` for this ${runtimeStr} epic.`,
        audiblePlanLabel,
        audibleRateLabel,
        audibleTotalLabel,
        spotifyPlanLabel: hasSpotifyPremium
            ? `45h Add-On + ${extraTopUps}× 10h Top-Up (rental)`
            : `Premium + 45h Add-On + ${extraTopUps}× 10h Top-Up`,
        spotifyShortPlan: hasSpotifyPremium
            ? `45h + ${extraTopUps}×10h`
            : `Full ${sym}${spotTotal.toFixed(2)}`,
        spotifyRateLabel: `${sym}${spotCph.toFixed(2)}/hr`,
        spotifyTotalLabel: hasSpotifyPremium
            ? `+${sym}${addOnTotal.toFixed(2)}`
            : `${sym}${spotTotal.toFixed(2)}/mo`,
        ctaPrimary: true,
        explanationParagraph: hasSpotifyPremium
            ? `Calculated using ${isCustom ? `your custom credit price (${sym}${creditCost.toFixed(2)})` : `Audible Premium Plus (${sym}${p.audibleCredit.toFixed(2)}/credit)`} vs. finishing ${runtimeStr} in one month on Spotify (the +${sym}${p.spotify30AddOnPrice.toFixed(2)}/mo 45h add-on plus ${extraTopUps}× 10h top-up at ${sym}${p.spotifyTopUpPrice.toFixed(2)}, on top of your Premium plan). Spotify licensing varies by publisher.`
            : `Calculated using ${isCustom ? `your custom credit price (${sym}${creditCost.toFixed(2)})` : `Audible Premium Plus (${sym}${p.audibleCredit.toFixed(2)}/credit)`} vs. finishing ${runtimeStr} in one month on Spotify: Premium (${sym}${p.spotifyPremiumBase.toFixed(2)}) + 45h add-on (${sym}${p.spotify30AddOnPrice.toFixed(2)}) + ${extraTopUps}× 10h top-up (${sym}${(extraTopUps * p.spotifyTopUpPrice).toFixed(2)}) = ${sym}${spotTotal.toFixed(2)}. Spotify licensing varies by publisher.`,
    };
}
