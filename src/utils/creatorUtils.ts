import { books as defaultBooks, type Book } from '../data/books';
import { slugify } from './slugify';

export interface CreatorItem {
    name: string;
    slug: string;
    bookCount: number;
    totalHours: number;
    books: Book[];
}

export const CREATOR_THRESHOLD = 2;

/**
 * Pen-name / unified duo credits that should remain a single Author Hub
 * rather than being split into separate people.
 */
const UNIFIED_AUTHOR_CREDITS = new Set([
    'Shirtaloon & Travis Deverell',
    'TheFirstDefier & JF Brink',
    "Bryce O'Connor & Luke Chmilenko",
]);

/**
 * Splits collaborative author credits (e.g. "Stephen King & Peter Straub",
 * "Robert Jordan, Brandon Sanderson") into individual author names while
 * preserving unified pen-name / duo credits.
 */
export const splitAuthors = (raw?: string): string[] => {
    const trimmed = raw?.trim();
    if (!trimmed) return [];
    if (UNIFIED_AUTHOR_CREDITS.has(trimmed)) return [trimmed];
    return trimmed
        .split(/\s*(?:&|,|\band\b)\s*/i)
        .map(s => s.trim())
        .filter(s => s.length > 1);
};

/**
 * Parses and cleans ALL individual narrator names from a narrator credit string,
 * stripping regional/audio edition tags like (UK), (US), (Unabridged), Full Cast, et al.
 */
export const parseNarrators = (raw?: string): string[] => {
    if (!raw) return [];
    // Remove (UK), (US), (Unabridged), (GraphicAudio), (Anniversary...)
    let text = raw.replace(/\((UK|US|Unabridged|GraphicAudio|Anniversary[^\)]*)\)/gi, '');
    // Replace slash, 'and', and '&' with comma
    text = text.replace(/\s*\/\s*/g, ',');
    text = text.replace(/\s+and\s+/gi, ',');
    text = text.replace(/\s*&\s*/g, ',');
    text = text.replace(/Full Cast\s*\(/gi, '').replace(/\)/g, '');

    const parts = text.split(',');
    const results: string[] = [];

    for (const part of parts) {
        const p = part
            .trim()
            .replace(/\bet al\.?\b/gi, '')
            .replace(/^Full Cast$/i, '')
            .replace(/^[,\s]+|[,\s]+$/g, '');
        const pLower = p.toLowerCase();
        if (
            p.length > 2 &&
            !pLower.includes('full cast') &&
            !pLower.includes('graphicaudio') &&
            pLower !== 'tba' &&
            pLower !== 'tbd' &&
            !pLower.includes('to be announced') &&
            !pLower.includes('to be confirmed')
        ) {
            if (!results.includes(p)) {
                results.push(p);
            }
        }
    }
    return results;
};

/**
 * Splits and cleans narrator strings for solo / small-cast hub qualification.
 * Ensemble casts with 4+ narrators do not create standalone hubs from scratch,
 * though qualifying narrators are still credited for those books in getNarratorStats.
 */
export const cleanNarrators = (raw?: string): string[] => {
    const results = parseNarrators(raw);
    if (results.length >= 4) {
        return [];
    }
    return results;
};

/**
 * Returns all authors having at least CREATOR_THRESHOLD qualifying books in the catalog,
 * sorted by book count descending, then total listening hours descending.
 */
export const getAuthorStats = (
    allBooks: Book[] = defaultBooks,
    minThreshold: number = CREATOR_THRESHOLD
): CreatorItem[] => {
    const map = new Map<string, Book[]>();

    allBooks.forEach(b => {
        const authors = splitAuthors(b.author);
        authors.forEach(author => {
            if (!map.has(author)) {
                map.set(author, []);
            }
            const list = map.get(author)!;
            if (!list.some(existing => existing.id === b.id)) {
                list.push(b);
            }
        });
    });

    const items: CreatorItem[] = [];

    map.forEach((bookList, name) => {
        if (bookList.length >= minThreshold) {
            const totalHours = Math.round(
                bookList.reduce((acc, b) => acc + (b.lengthHours || 0), 0) * 10
            ) / 10;
            // Sort author's books by length descending
            const sortedBooks = [...bookList].sort((a, b) => (b.lengthHours || 0) - (a.lengthHours || 0));
            items.push({
                name,
                slug: slugify(name),
                bookCount: bookList.length,
                totalHours,
                books: sortedBooks
            });
        }
    });

    return items.sort((a, b) => {
        if (b.bookCount !== a.bookCount) return b.bookCount - a.bookCount;
        if (b.totalHours !== a.totalHours) return b.totalHours - a.totalHours;
        return a.name.localeCompare(b.name);
    });
};

/**
 * Returns all narrators having at least CREATOR_THRESHOLD qualifying books in the catalog,
 * sorted by book count descending, then total listening hours descending.
 */
export const getNarratorStats = (
    allBooks: Book[] = defaultBooks,
    minThreshold: number = CREATOR_THRESHOLD
): CreatorItem[] => {
    const map = new Map<string, Book[]>();

    // Pass 1: Build qualifying narrator hubs from solo & small-cast (<4) audiobooks
    // so large ensemble / full-cast dramatizations never spawn thin minor-actor hubs.
    allBooks.forEach(b => {
        const names = cleanNarrators(b.narrator);
        names.forEach(name => {
            if (!map.has(name)) {
                map.set(name, []);
            }
            const list = map.get(name)!;
            if (!list.some(existing => existing.id === b.id)) {
                list.push(b);
            }
        });
    });

    // Pass 2: Credit multi-cast (4+ narrator) audiobooks (e.g. Dune, Dune Messiah,
    // Iron Gold, Dracula) onto the hubs of narrators who already qualify from Pass 1.
    const qualifiedNames = new Set<string>();
    map.forEach((bookList, name) => {
        if (bookList.length >= minThreshold) {
            qualifiedNames.add(name);
        }
    });

    allBooks.forEach(b => {
        const allNames = parseNarrators(b.narrator);
        if (allNames.length >= 4) {
            allNames.forEach(name => {
                if (qualifiedNames.has(name)) {
                    const list = map.get(name)!;
                    if (!list.some(existing => existing.id === b.id)) {
                        list.push(b);
                    }
                }
            });
        }
    });

    const items: CreatorItem[] = [];

    map.forEach((bookList, name) => {
        if (bookList.length >= minThreshold) {
            const totalHours = Math.round(
                bookList.reduce((acc, b) => acc + (b.lengthHours || 0), 0) * 10
            ) / 10;
            const sortedBooks = [...bookList].sort((a, b) => (b.lengthHours || 0) - (a.lengthHours || 0));
            items.push({
                name,
                slug: slugify(name),
                bookCount: bookList.length,
                totalHours,
                books: sortedBooks
            });
        }
    });

    return items.sort((a, b) => {
        if (b.bookCount !== a.bookCount) return b.bookCount - a.bookCount;
        if (b.totalHours !== a.totalHours) return b.totalHours - a.totalHours;
        return a.name.localeCompare(b.name);
    });
};

export const getAuthorBySlug = (
    slug: string,
    allBooks: Book[] = defaultBooks,
    minThreshold: number = CREATOR_THRESHOLD
): CreatorItem | undefined => {
    const authors = getAuthorStats(allBooks, minThreshold);
    return authors.find(a => a.slug === slug);
};

export const getNarratorBySlug = (
    slug: string,
    allBooks: Book[] = defaultBooks,
    minThreshold: number = CREATOR_THRESHOLD
): CreatorItem | undefined => {
    const narrators = getNarratorStats(allBooks, minThreshold);
    return narrators.find(n => n.slug === slug);
};

export const isQualifyingAuthor = (authorName: string, allBooks: Book[] = defaultBooks): boolean => {
    if (!authorName) return false;
    const authorSlug = slugify(authorName);
    return getAuthorStats(allBooks).some(a => a.slug === authorSlug);
};

export const isQualifyingNarrator = (narratorName: string, allBooks: Book[] = defaultBooks): boolean => {
    if (!narratorName) return false;
    const narratorSlug = slugify(narratorName);
    return getNarratorStats(allBooks).some(n => n.slug === narratorSlug);
};
