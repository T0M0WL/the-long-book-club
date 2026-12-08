import { books, type Book } from '../books';

export type StrandType = 'Trope Inheritance' | 'Counter-Wave Rebellion' | 'Audio Evolution';

export interface GenreDnaPhase {
    id: string;
    title: string;
    era_label: string;
    summary: string;
}

export interface GenreDnaTransition {
    strand_type: StrandType;
    mutation_note: string;
}

export interface GenreDnaCrossover {
    label: string;
    target_collection: string;
    target_url: string;
    teaser: string;
}

export interface GenreDnaStep {
    step_number: number;
    node_type: 'book' | 'hiatus';
    phase_id: string;
    year_display: string;
    sort_year: number;
    title: string;
    author: string | null;
    dna_role: string;
    recurring_architect: boolean;
    description: string;
    link_type: 'tlbc_review' | 'external_amazon' | null;
    review_url: string | null;
    runtime: string | null;
    audio_format: string | null;
    external_format_note: string | null;
    transition_from_previous: GenreDnaTransition | null;
    crossover_offshoot: GenreDnaCrossover | null;
}

export interface GenreDnaPayoffBook {
    tier_label: string;
    title: string;
    author: string;
    firstPublished: number;
    runtime: string;
    audio_format: string;
    review_url: string;
    dna_focus: string;
}

export interface GenreDnaStory {
    genre_slug: string;
    genre_name: string;
    subtitle: string;
    target_hub_url: string;
    live_book_count: number;
    phases: GenreDnaPhase[];
    timeline: GenreDnaStep[];
    payoff_dna_books: GenreDnaPayoffBook[];
}

// Automatically discover and register every JSON file placed in src/data/dna/*.json
const dnaModules = import.meta.glob<GenreDnaStory>('./*.json', {
    eager: true,
    import: 'default'
});

const storiesBySlug = new Map<string, GenreDnaStory>();
for (const story of Object.values(dnaModules)) {
    if (story && story.genre_slug) {
        storiesBySlug.set(story.genre_slug.toLowerCase(), story);
    }
}

export function getGenreDnaStory(slug?: string): GenreDnaStory | undefined {
    if (!slug) return undefined;
    return storiesBySlug.get(slug.toLowerCase());
}

export function getAllGenreDnaStories(): GenreDnaStory[] {
    return Array.from(storiesBySlug.values());
}

function normalizeMatchText(s: string): string {
    return s
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '');
}

/**
 * Resolves a Genre DNA book entry against our live books.ts catalog
 * (prioritizing exact slug extracted from review_url, with normalized title+author fallback).
 */
export function resolveCatalogBook(
    title: string,
    author?: string | null,
    reviewUrl?: string | null
): Book | undefined {
    if (reviewUrl) {
        const slugMatch = reviewUrl.match(/\/book\/([^/?#]+)/i);
        if (slugMatch?.[1]) {
            const targetSlug = slugMatch[1].toLowerCase();
            const exact = books.find(b => b.slug?.toLowerCase() === targetSlug);
            if (exact) return exact;
        }
    }

    const normTitle = normalizeMatchText(title);
    const normAuthor = author ? normalizeMatchText(author) : '';
    return books.find(b => {
        const bTitle = normalizeMatchText(b.title);
        if (bTitle !== normTitle) return false;
        if (!normAuthor) return true;
        return normalizeMatchText(b.author).includes(normAuthor) || normAuthor.includes(normalizeMatchText(b.author));
    });
}

/**
 * Formats the overall era span of a Genre DNA timeline (e.g., "1980–2023").
 */
export function getStoryEraSpan(story: GenreDnaStory): string {
    if (story.timeline.length === 0) return '';
    const years = story.timeline.map(s => s.sort_year);
    const minYr = Math.min(...years);
    const maxYr = Math.max(...years);
    const fmt = (y: number) => (y < 0 ? `${Math.abs(y)} BCE` : String(y));
    return minYr === maxYr ? fmt(minYr) : `${fmt(minYr)}–${fmt(maxYr)}`;
}
