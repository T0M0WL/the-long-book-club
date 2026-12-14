export interface AlternateEdition {
    badge: string;
    title: string;
    releaseLabel: string;
    narrator: string;
    length: string;
    coverUrl: string;
    affiliateLink: string;
    audioPreviewUrl?: string;
    verdict: string;
    ctaLabel?: string;
}

/**
 * Curated alternate audiobook editions keyed by book slug.
 * Keeps one canonical /book/:slug/ page for SEO while letting listeners
 * compare and preview major competing recordings side by side.
 */
export const alternateEditionsBySlug: Record<string, AlternateEdition> = {
    'dune-frank-herbert': {
        badge: 'New Nov 2026 Recording',
        title: 'Dune (2026 Unabridged Recording)',
        releaseLabel: 'Macmillan Audio · Released 24 Nov 2026',
        narrator: 'Dylan Reilly Fitzpatrick, Imani Jade Powers, Scott Brick',
        length: '23h 35m',
        coverUrl: '/covers/dune-2026-edition-frank-herbert.jpg',
        affiliateLink: 'https://www.amazon.co.uk/dp/B0HQ4XY9L8?tag=thelongbookclub-21',
        audioPreviewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/81/fe/d1/81fed1a1-e54c-0e14-7c07-a71ce6a6e409/mzaf_546672537606177313.std.aac.p.m4a',
        verdict:
            'The first brand-new unabridged recording of Dune in nearly twenty years solves the classic 2007 edition’s biggest listener complaint: jarring switches between full-cast scenes and solo chapters. Here, Dylan Reilly Fitzpatrick carries the entire narrative with crisp, consistent pacing across 23 hours and 35 minutes, with Imani Jade Powers delivering Princess Irulan’s chapter epigraphs and franchise veteran Scott Brick reading Frank Herbert’s appendices and Brian Herbert’s afterword. Choose the 2007 edition above for theatrical multi-voice drama, or pick this 2026 recording for an unbroken, modern single-lead listen.',
        ctaLabel: 'Listen to the 2026 Edition on Audible'
    }
};
