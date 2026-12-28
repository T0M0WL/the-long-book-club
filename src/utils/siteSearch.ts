import { books, type Book } from '../data/books';
import { collections } from '../data/collections';
import { genreData } from '../data/genreData';
import { journalPosts } from '../data/journal';
import { filterAndSortBooks, normalizeSearchText, compactSearchText } from './bookSearch';
import { getAuthorStats, getNarratorStats, type CreatorItem } from './creatorUtils';
import { slugify } from './slugify';

export interface SiteSearchBookHit {
    kind: 'book';
    id: string;
    title: string;
    subtitle: string;
    badge: string;
    coverUrl: string;
    path: string;
}

export interface SiteSearchCreatorHit {
    kind: 'narrator' | 'author';
    id: string;
    title: string;
    subtitle: string;
    badge: string;
    path: string;
}

export interface SiteSearchEditorialHit {
    kind: 'collection' | 'genre' | 'journal';
    id: string;
    title: string;
    subtitle: string;
    badge: string;
    path: string;
}

export type SiteSearchHit = SiteSearchBookHit | SiteSearchCreatorHit | SiteSearchEditorialHit;

export interface SiteSearchResults {
    books: SiteSearchBookHit[];
    totalBookMatches: number;
    isClosestMatch: boolean;
    narrators: SiteSearchCreatorHit[];
    authors: SiteSearchCreatorHit[];
    editorial: SiteSearchEditorialHit[];
    allHits: SiteSearchHit[];
}

interface IndexedCreator {
    item: CreatorItem;
    nameNorm: string;
    nameCompact: string;
}

interface IndexedCollection {
    slug: string;
    title: string;
    subtitle: string;
    bookCount: number;
    titleNorm: string;
    combinedNorm: string;
    combinedCompact: string;
}

interface IndexedGenre {
    name: string;
    slug: string;
    bookCount: number;
    intro: string;
    nameNorm: string;
    nameCompact: string;
}

interface IndexedJournal {
    slug: string;
    title: string;
    excerpt: string;
    titleNorm: string;
    combinedNorm: string;
    combinedCompact: string;
}

let cachedIndex: {
    narrators: IndexedCreator[];
    authors: IndexedCreator[];
    collections: IndexedCollection[];
    genres: IndexedGenre[];
    journal: IndexedJournal[];
} | null = null;

function getIndex() {
    if (cachedIndex) return cachedIndex;

    const narrators: IndexedCreator[] = getNarratorStats(books, 2).map(item => {
        const nameNorm = normalizeSearchText(item.name);
        return { item, nameNorm, nameCompact: compactSearchText(nameNorm) };
    });

    const authors: IndexedCreator[] = getAuthorStats(books, 2).map(item => {
        const nameNorm = normalizeSearchText(item.name);
        return { item, nameNorm, nameCompact: compactSearchText(nameNorm) };
    });

    const indexedCollections: IndexedCollection[] = collections.map(c => {
        const displayTitle = c.cardTitle || c.title;
        const titleNorm = normalizeSearchText(`${displayTitle} ${c.title}`);
        const combinedNorm = normalizeSearchText(`${displayTitle} ${c.title} ${c.heroSubtitle || ''} ${c.cardOverview || ''} ${c.slug}`);
        return {
            slug: c.slug,
            title: displayTitle,
            subtitle: c.cardOverview || c.heroSubtitle || '',
            bookCount: c.bookIds.length,
            titleNorm,
            combinedNorm,
            combinedCompact: compactSearchText(combinedNorm)
        };
    });

    // Only index genres that actually have >= 2 books in catalog (matching sitemap & genre hubs)
    const genreCounts = new Map<string, number>();
    books.forEach(b => {
        const list = Array.isArray(b.genre) ? b.genre : [b.genre];
        list.forEach(g => {
            if (g) genreCounts.set(g, (genreCounts.get(g) || 0) + 1);
        });
    });

    const indexedGenres: IndexedGenre[] = genreData
        .filter(g => (genreCounts.get(g.genre) || 0) >= 2)
        .map(g => {
            const nameNorm = normalizeSearchText(g.genre);
            return {
                name: g.genre,
                slug: slugify(g.genre),
                bookCount: genreCounts.get(g.genre) || 0,
                intro: g.intro,
                nameNorm,
                nameCompact: compactSearchText(nameNorm)
            };
        });

    const indexedJournal: IndexedJournal[] = journalPosts.map(p => {
        const titleNorm = normalizeSearchText(p.title);
        const combinedNorm = normalizeSearchText(`${p.title} ${p.excerpt} ${(p.tags || []).join(' ')}`);
        return {
            slug: p.slug,
            title: p.title,
            excerpt: p.excerpt,
            titleNorm,
            combinedNorm,
            combinedCompact: compactSearchText(combinedNorm)
        };
    });

    cachedIndex = {
        narrators,
        authors,
        collections: indexedCollections,
        genres: indexedGenres,
        journal: indexedJournal
    };

    return cachedIndex;
}

function scoreTextMatch(
    primaryNorm: string,
    fullNorm: string,
    fullCompact: string,
    queryNorm: string,
    queryCompact: string,
    queryTokens: string[]
): number {
    if (!queryNorm) return 0;
    if (primaryNorm === queryNorm) return 100;
    if (primaryNorm.startsWith(queryNorm)) return 85;
    if (primaryNorm.includes(queryNorm)) return 70;
    if (queryCompact.length >= 3 && fullCompact.includes(queryCompact)) return 55;
    if (queryTokens.length > 0 && queryTokens.every(t => fullNorm.includes(t))) return 45;
    return 0;
}

function formatHoursLabel(hours: number): string {
    return `${Math.round(hours)}h+`;
}

function rankBooksForModal(bookList: Book[], queryNorm: string): Book[] {
    if (!queryNorm) return bookList;
    return [...bookList].sort((a, b) => {
        const aTitle = normalizeSearchText(a.title);
        const bTitle = normalizeSearchText(b.title);
        const aScore = aTitle === queryNorm ? 3 : aTitle.startsWith(queryNorm) ? 2 : aTitle.includes(queryNorm) ? 1 : 0;
        const bScore = bTitle === queryNorm ? 3 : bTitle.startsWith(queryNorm) ? 2 : bTitle.includes(queryNorm) ? 1 : 0;
        if (bScore !== aScore) return bScore - aScore;
        return (b.lengthHours || 0) - (a.lengthHours || 0);
    });
}

export function searchEntireSite(rawQuery: string): SiteSearchResults {
    const queryNorm = normalizeSearchText(rawQuery);
    const queryCompact = compactSearchText(queryNorm);
    const queryTokens = queryNorm ? queryNorm.split(' ').filter(Boolean) : [];

    if (!queryNorm) {
        return {
            books: [],
            totalBookMatches: 0,
            isClosestMatch: false,
            narrators: [],
            authors: [],
            editorial: [],
            allHits: []
        };
    }

    const idx = getIndex();

    // 1. Books via existing typo-tolerant & alias-aware bookSearch engine
    const bookRes = filterAndSortBooks('All', 10, 'length-desc', rawQuery);
    const rankedBooks = bookRes.isClosestMatch
        ? bookRes.books
        : rankBooksForModal(bookRes.books, queryNorm);

    const bookHits: SiteSearchBookHit[] = rankedBooks.slice(0, 6).map(b => ({
        kind: 'book',
        id: `book-${b.id}`,
        title: b.title,
        subtitle: b.narrator ? `${b.author} • Narrated by ${b.narrator}` : b.author,
        badge: b.length,
        coverUrl: b.coverUrl,
        path: `/book/${b.slug}/`
    }));

    // 2. Narrators (with real /narrator/:slug/ hubs)
    const narratorHits: SiteSearchCreatorHit[] = idx.narrators
        .map(n => ({
            entry: n,
            score: scoreTextMatch(n.nameNorm, n.nameNorm, n.nameCompact, queryNorm, queryCompact, queryTokens)
        }))
        .filter(x => x.score > 0)
        .sort((a, b) => b.score - a.score || b.entry.item.totalHours - a.entry.item.totalHours)
        .slice(0, 4)
        .map(({ entry }) => ({
            kind: 'narrator',
            id: `narrator-${entry.item.slug}`,
            title: entry.item.name,
            subtitle: `${entry.item.bookCount} curated audiobooks • ${formatHoursLabel(entry.item.totalHours)}`,
            badge: 'Narrator',
            path: `/narrator/${entry.item.slug}/`
        }));

    // 3. Authors (with real /author/:slug/ hubs)
    const authorHits: SiteSearchCreatorHit[] = idx.authors
        .map(a => ({
            entry: a,
            score: scoreTextMatch(a.nameNorm, a.nameNorm, a.nameCompact, queryNorm, queryCompact, queryTokens)
        }))
        .filter(x => x.score > 0)
        .sort((a, b) => b.score - a.score || b.entry.item.totalHours - a.entry.item.totalHours)
        .slice(0, 4)
        .map(({ entry }) => ({
            kind: 'author',
            id: `author-${entry.item.slug}`,
            title: entry.item.name,
            subtitle: `${entry.item.bookCount} curated audiobooks • ${formatHoursLabel(entry.item.totalHours)}`,
            badge: 'Author',
            path: `/author/${entry.item.slug}/`
        }));

    // 4. Collections, Genres & Journal Essays
    const collectionScored = idx.collections
        .map(c => ({
            hit: {
                kind: 'collection' as const,
                id: `collection-${c.slug}`,
                title: c.title,
                subtitle: `${c.bookCount} curated audiobooks`,
                badge: 'Collection',
                path: `/collections/${c.slug}/`
            },
            score: scoreTextMatch(c.titleNorm, c.combinedNorm, c.combinedCompact, queryNorm, queryCompact, queryTokens)
        }))
        .filter(x => x.score > 0);

    const genreScored = idx.genres
        .map(g => ({
            hit: {
                kind: 'genre' as const,
                id: `genre-${g.slug}`,
                title: g.name,
                subtitle: `${g.bookCount} long audiobooks`,
                badge: 'Genre',
                path: `/genre/${g.slug}/`
            },
            score: scoreTextMatch(g.nameNorm, g.nameNorm, g.nameCompact, queryNorm, queryCompact, queryTokens)
        }))
        .filter(x => x.score > 0);

    const journalScored = idx.journal
        .map(j => ({
            hit: {
                kind: 'journal' as const,
                id: `journal-${j.slug}`,
                title: j.title,
                subtitle: 'Long Book Club Journal',
                badge: 'Journal',
                path: `/journal/${j.slug}/`
            },
            score: scoreTextMatch(j.titleNorm, j.combinedNorm, j.combinedCompact, queryNorm, queryCompact, queryTokens)
        }))
        .filter(x => x.score > 0);

    const editorialHits: SiteSearchEditorialHit[] = [
        ...collectionScored,
        ...genreScored,
        ...journalScored
    ]
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)
        .map(x => x.hit);

    // Order sections cleanly for keyboard traversal
    const allHits: SiteSearchHit[] = [
        ...narratorHits,
        ...authorHits,
        ...bookHits,
        ...editorialHits
    ];

    return {
        books: bookHits,
        totalBookMatches: bookRes.books.length,
        isClosestMatch: bookRes.isClosestMatch,
        narrators: narratorHits,
        authors: authorHits,
        editorial: editorialHits,
        allHits
    };
}
