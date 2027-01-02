import { books, type Book } from '../data/books';

const SPECIAL_CHAR_MAP: Record<string, string> = {
    'ø': 'o',
    'œ': 'oe',
    'æ': 'ae',
    'ł': 'l',
    'ß': 'ss',
    'đ': 'd',
    'ð': 'd',
    'þ': 'th'
};

const UK_US_SPELLING_MAP: Record<string, string> = {
    cosy: 'cozy',
    humour: 'humor',
    colour: 'color',
    traveller: 'traveler',
    travellers: 'travelers',
    defence: 'defense',
    dramatised: 'dramatized',
    whodunit: 'whodunnit',
    dostoyevsky: 'dostoevsky',
    dostoyevski: 'dostoevsky',
    dostoevski: 'dostoevsky',
    grey: 'gray'
};

/**
 * Normalizes diacritics, Nordic characters, punctuation, and UK/US spelling variants
 * into clean lowercase space-separated words.
 */
export function normalizeSearchText(input: string): string {
    const folded = input
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[øœæłßđðþ]/g, ch => SPECIAL_CHAR_MAP[ch] || ch)
        .replace(/['’`]/g, '')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();

    if (!folded) return '';

    return folded
        .split(' ')
        .map(w => UK_US_SPELLING_MAP[w] || w)
        .join(' ');
}

/**
 * Strips all whitespace so compound terms like "grim dark", "lit rpg", or "sci fi"
 * match "grimdark", "litrpg", and "scifi" seamlessly.
 */
export function compactSearchText(normalized: string): string {
    return normalized.replace(/\s+/g, '');
}

/**
 * Light phonetic normalization for common English spelling mix-ups (e.g. Stephen/Steven,
 * Philip/Fillip, Michael/Mikael, Sanderson/Sandersen).
 */
function phoneticKey(word: string): string {
    return word
        .replace(/ph/g, 'v')
        .replace(/f/g, 'v')
        .replace(/ck/g, 'k')
        .replace(/qu/g, 'k')
        .replace(/c(?=[eiy])/g, 's')
        .replace(/c/g, 'k')
        .replace(/y/g, 'i')
        .replace(/(.)\1+/g, '$1');
}

/**
 * Optimal String Alignment (Damerau-Levenshtein) distance with early-exit threshold.
 * Treats single adjacent character transpositions (e.g. "tolkein" -> "tolkien") as distance 1.
 */
function damerauLevenshtein(a: string, b: string, maxDist: number): number {
    const la = a.length;
    const lb = b.length;
    if (Math.abs(la - lb) > maxDist) return maxDist + 1;
    if (a === b) return 0;
    if (la === 0) return lb;
    if (lb === 0) return la;

    const d: number[][] = Array.from({ length: la + 1 }, () => new Array<number>(lb + 1).fill(0));
    for (let i = 0; i <= la; i++) d[i][0] = i;
    for (let j = 0; j <= lb; j++) d[0][j] = j;

    for (let i = 1; i <= la; i++) {
        let rowMin = maxDist + 1;
        for (let j = 1; j <= lb; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            let val = Math.min(
                d[i - 1][j] + 1,
                d[i][j - 1] + 1,
                d[i - 1][j - 1] + cost
            );
            if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
                val = Math.min(val, d[i - 2][j - 2] + 1);
            }
            d[i][j] = val;
            if (val < rowMin) rowMin = val;
        }
        if (rowMin > maxDist) return maxDist + 1;
    }

    return d[la][lb];
}

interface SearchAlias {
    triggers: string[];
    matchBook: (entry: IndexedBook) => boolean;
}

export interface IndexedBook {
    book: Book;
    genres: string[];
    titleNorm: string;
    authorNorm: string;
    narratorNorm: string;
    seriesNorm: string;
    genresNorm: string[];
    combinedNorm: string;
    combinedCompact: string;
    tokens: string[];
    compactFields: string[];
}

const SEARCH_ALIASES: SearchAlias[] = [
    // --- BookTok & Romantasy ---
    {
        triggers: ['sjm'],
        matchBook: e => e.authorNorm.includes('sarah j maas')
    },
    {
        triggers: ['acotar', 'acotar 7', 'valkyrie cycle'],
        matchBook: e => e.seriesNorm.includes('court of thorns and roses') || (e.authorNorm.includes('sarah j maas') && e.titleNorm.includes('court of '))
    },
    {
        triggers: ['crescent city'],
        matchBook: e => e.seriesNorm.includes('crescent city') || (e.authorNorm.includes('sarah j maas') && e.titleNorm.startsWith('house of '))
    },
    {
        triggers: ['empyrean'],
        matchBook: e => e.authorNorm.includes('rebecca yarros')
    },
    {
        triggers: ['spicy', 'slow burn', 'enemies to lovers'],
        matchBook: e => e.genresNorm.some(g => g === 'romantasy' || g === 'dark romance' || g === 'fae')
    },
    {
        triggers: ['morally gray'],
        matchBook: e => e.genresNorm.some(g => g === 'grimdark' || g === 'dark fantasy' || g === 'dark academia')
    },
    {
        triggers: ['wlw', 'queer'],
        matchBook: e => e.genresNorm.some(g => g === 'sapphic' || g === 'lgbtq')
    },

    // --- Reddit Fantasy, Sci-Fi & LitRPG Acronyms ---
    {
        triggers: ['brando sando', 'sando'],
        matchBook: e => e.authorNorm.includes('brandon sanderson')
    },
    {
        triggers: ['sla', 'stormlight'],
        matchBook: e => e.seriesNorm.includes('stormlight') || e.titleNorm.includes('way of kings') || e.titleNorm.includes('words of radiance') || e.titleNorm.includes('oathbringer') || e.titleNorm.includes('rhythm of war') || e.titleNorm.includes('wind and truth')
    },
    {
        triggers: ['lotr', 'lord of the rings'],
        matchBook: e => e.seriesNorm.includes('lord of the rings') || e.authorNorm.includes('tolkien')
    },
    {
        triggers: ['asoiaf', 'got', 'grrm', 'game of thrones', 'song of ice and fire'],
        matchBook: e => e.seriesNorm.includes('song of ice and fire') || e.authorNorm.includes('george rr martin')
    },
    {
        triggers: ['wot', 'wheel of time'],
        matchBook: e => e.seriesNorm.includes('wheel of time') || e.authorNorm.includes('robert jordan')
    },
    {
        triggers: ['dcc', 'dungeon crawler carl'],
        matchBook: e => e.seriesNorm.includes('dungeon crawler carl') || e.titleNorm.includes('dungeon crawler carl')
    },
    {
        triggers: ['dotf'],
        matchBook: e => e.titleNorm.includes('defiance of the fall') || e.seriesNorm.includes('defiance of the fall')
    },
    {
        triggers: ['twi'],
        matchBook: e => e.titleNorm.includes('wandering inn') || e.seriesNorm.includes('wandering inn')
    },
    {
        triggers: ['mol'],
        matchBook: e => e.titleNorm.includes('mother of learning') || e.seriesNorm.includes('mother of learning')
    },
    {
        triggers: ['rpo', 'rp1', 'ready player 1', 'oasis'],
        matchBook: e => e.titleNorm.includes('ready player one') || e.seriesNorm.includes('ready player one')
    },
    {
        triggers: ['rp2', 'ready player 2'],
        matchBook: e => e.titleNorm.includes('ready player two')
    },
    {
        triggers: ['hwfwm'],
        matchBook: e => e.titleNorm.includes('he who fights with monsters') || e.seriesNorm.includes('he who fights with monsters')
    },
    {
        triggers: ['boc', 'beware of chicken', 'bi de'],
        matchBook: e => e.seriesNorm.includes('beware of chicken') || e.titleNorm.includes('beware of chicken')
    },
    {
        triggers: ['exforce', 'skippy', 'expeditionary force'],
        matchBook: e => e.seriesNorm.includes('expeditionary force') || e.titleNorm.includes('columbus day')
    },
    {
        triggers: ['tph', 'primal hunter', 'jake thayne', 'malefic viper'],
        matchBook: e => e.seriesNorm.includes('primal hunter') || e.titleNorm.includes('primal hunter')
    },
    {
        triggers: ['sotr', 'hunger games', 'haymitch'],
        matchBook: e => e.seriesNorm.includes('hunger games') || e.titleNorm.includes('sunrise on the reaping')
    },
    {
        triggers: ['kkc', 'kingkiller', 'notw', 'wmf'],
        matchBook: e => e.authorNorm.includes('patrick rothfuss')
    },
    {
        triggers: ['rote', 'elderlings', 'liveship'],
        matchBook: e => e.authorNorm.includes('robin hobb')
    },
    {
        triggers: ['phm'],
        matchBook: e => e.titleNorm.includes('project hail mary')
    },
    {
        triggers: ['arrakis', 'muaddib', 'paul atreides', 'fremen', 'bene gesserit', 'dune prophecy', 'dune part three', 'dune 3', 'dune 7', 'butlerian jihad', 'kralizec', 'david lynch dune'],
        matchBook: e => e.titleNorm.includes('dune') || e.seriesNorm.includes('dune') || e.seriesNorm.includes('caladan') || e.authorNorm.includes('frank herbert') || e.authorNorm.includes('brian herbert')
    },
    {
        triggers: ['3bp', 'three body', '3 body', 'remembrance of earths past'],
        matchBook: e => e.seriesNorm.includes('remembrance of earths past') || e.titleNorm.includes('three body') || e.authorNorm.includes('cixin liu')
    },
    {
        triggers: ['pfh'],
        matchBook: e => e.authorNorm.includes('peter f hamilton')
    },
    {
        triggers: ['malazan'],
        matchBook: e => e.seriesNorm.includes('malazan') || e.authorNorm.includes('steven erikson')
    },
    {
        triggers: ['first law', 'the devils', 'devils 2'],
        matchBook: e => e.seriesNorm.includes('first law') || e.seriesNorm.includes('devils') || e.authorNorm.includes('joe abercrombie')
    },
    {
        triggers: ['tyrant philosophers'],
        matchBook: e => e.seriesNorm.includes('tyrant philosophers') || e.titleNorm.includes('grave of perfection')
    },
    {
        triggers: ['great silence', 'empire of the wolf'],
        matchBook: e => e.seriesNorm.includes('great silence') || e.authorNorm.includes('richard swan')
    },
    {
        triggers: ['hexologists', 'wilby'],
        matchBook: e => e.seriesNorm.includes('hexologists') || e.titleNorm.includes('hexologists')
    },
    {
        triggers: ['sprawl', 'sprawl trilogy', 'case', 'cyberspace'],
        matchBook: e => e.seriesNorm.includes('sprawl') || e.authorNorm.includes('william gibson')
    },
    {
        triggers: ['dunk and egg', 'dunk', 'hedge knight', 'seven kingdoms'],
        matchBook: e => e.seriesNorm.includes('dunk and egg') || e.titleNorm.includes('knight of the seven kingdoms')
    },
    {
        triggers: ['lincoln lawyer', 'mickey haller', 'haller', 'bosch'],
        matchBook: e => e.seriesNorm.includes('lincoln lawyer') || e.authorNorm.includes('michael connelly')
    },
    {
        triggers: ['orisha', 'legacy of orisha', 'zelie'],
        matchBook: e => e.seriesNorm.includes('orisha') || e.authorNorm.includes('tomi adeyemi')
    },
    {
        triggers: ['bridgerton', 'whistledown', 'lady whistledown'],
        matchBook: e => e.seriesNorm.includes('bridgerton') || e.authorNorm.includes('julia quinn')
    },
    {
        triggers: ['hobbit', 'bilbo', 'smaug', 'gollum', 'middle earth'],
        matchBook: e => e.authorNorm.includes('tolkien') || e.titleNorm.includes('hobbit')
    },
    {
        triggers: ['ufo', 'ufos', 'uap', 'uaps', 'fermi paradox', 'dark forest'],
        matchBook: e => e.genresNorm.includes('aliens') || e.genresNorm.includes('first contact') || e.titleNorm.includes('dark forest') || e.titleNorm.includes('demon haunted')
    },
    {
        triggers: ['preorder', 'pre order', '2027', 'upcoming'],
        matchBook: e => Boolean(e.book.isPreOrder)
    },
    {
        triggers: ['expanse'],
        matchBook: e => e.seriesNorm.includes('expanse') || e.authorNorm.includes('james sa corey')
    },
    {
        triggers: ['suneater', 'sun eater'],
        matchBook: e => e.seriesNorm.includes('sun eater') || e.authorNorm.includes('christopher ruocchio')
    },
    {
        triggers: ['green bone'],
        matchBook: e => e.seriesNorm.includes('green bone') || e.authorNorm.includes('fonda lee')
    },
    {
        triggers: ['gentleman bastard', 'locke lamora'],
        matchBook: e => e.seriesNorm.includes('gentleman bastard') || e.authorNorm.includes('scott lynch')
    },
    {
        triggers: ['scifi', 'sci fi'],
        matchBook: e => e.genresNorm.some(g => g === 'sci fi' || g === 'science fiction' || g.includes('sci fi'))
    },
    {
        triggers: ['progfan', 'prog fantasy', 'system apocalypse', 'xianxia'],
        matchBook: e => e.genresNorm.some(g => g === 'progression fantasy' || g === 'litrpg' || g === 'cultivation' || g === 'isekai')
    },
    {
        triggers: ['clifi', 'cli fi', 'hopepunk'],
        matchBook: e => e.genresNorm.some(g => g === 'solarpunk' || g === 'ecology')
    },
    {
        triggers: ['gaslamp'],
        matchBook: e => e.genresNorm.some(g => g === 'steampunk' || g === 'historical fantasy')
    },

    // --- Audio & Format Lingo ---
    {
        triggers: ['soundbooth', 'soundbooth theater'],
        matchBook: e => e.narratorNorm.includes('jeff hays') || e.narratorNorm.includes('soundbooth')
    },
    {
        triggers: ['dramatized', 'audio drama', 'multicast', 'multi cast', 'movie in your mind'],
        matchBook: e => e.genresNorm.some(g => g === 'graphic audio' || g === 'full cast' || g === 'cinematic audio')
    },

    // --- Everyday Shorthand & UK/US Variants ---
    {
        triggers: ['ww2', 'wwii', 'second world war'],
        matchBook: e => e.genresNorm.some(g => g === 'world war ii')
    },
    {
        triggers: ['scandi', 'scandinavian'],
        matchBook: e => e.genresNorm.some(g => g === 'nordic noir' || g === 'scandi crime')
    },
    {
        triggers: ['cozy mystery', 'murder mystery'],
        matchBook: e => e.genresNorm.some(g => g === 'cozy crime' || g === 'whodunnit' || g === 'village mystery')
    },
    {
        triggers: ['mi5', 'mi6'],
        matchBook: e => e.genresNorm.some(g => g === 'british espionage' || g === 'spy thriller')
    }
];

export const indexedBooks: IndexedBook[] = books.map(book => {
    const genres = Array.isArray(book.genre) ? book.genre : [book.genre];
    const titleNorm = normalizeSearchText(book.title);
    const authorNorm = normalizeSearchText(book.author);
    const narratorNorm = normalizeSearchText(book.narrator || '');
    const seriesNorm = normalizeSearchText(book.series || '');
    const genresNorm = genres.map(g => normalizeSearchText(g));

    const combinedNorm = [titleNorm, authorNorm, narratorNorm, seriesNorm, ...genresNorm]
        .filter(Boolean)
        .join(' ');

    const combinedCompact = compactSearchText(combinedNorm);

    const tokenSet = new Set<string>();
    for (const part of combinedNorm.split(' ')) {
        if (part.length >= 2) tokenSet.add(part);
    }

    const compactFields = [
        compactSearchText(titleNorm),
        compactSearchText(authorNorm),
        compactSearchText(narratorNorm),
        compactSearchText(seriesNorm),
        ...genresNorm.map(compactSearchText)
    ].filter(Boolean);

    return {
        book,
        genres,
        titleNorm,
        authorNorm,
        narratorNorm,
        seriesNorm,
        genresNorm,
        combinedNorm,
        combinedCompact,
        tokens: Array.from(tokenSet),
        compactFields
    };
});

function matchesWordPrefix(entryTokens: string[], qToken: string): boolean {
    if (qToken.length <= 2) {
        return entryTokens.includes(qToken);
    }
    return entryTokens.some(tok => tok === qToken || tok.startsWith(qToken));
}

function matchesDirect(
    entry: IndexedBook,
    queryNorm: string,
    queryCompact: string,
    queryTokens: string[],
    activeAliases: SearchAlias[]
): boolean {
    // Exact phrase match inside a single field (title, author, narrator, series, or genre)
    if (
        entry.titleNorm.includes(queryNorm) ||
        entry.authorNorm.includes(queryNorm) ||
        entry.narratorNorm.includes(queryNorm) ||
        entry.seriesNorm.includes(queryNorm) ||
        entry.genresNorm.some(g => g.includes(queryNorm))
    ) {
        return true;
    }

    // Compound/spacing-insensitive check: "grim dark" -> "grimdark", "lit rpg" -> "litrpg"
    if (queryCompact.length >= 3 && entry.compactFields.some(f => f.includes(queryCompact))) {
        return true;
    }

    // Multi-word AND match using word-start matching so "le carre" never matches "adler scarred"
    if (queryTokens.length > 1 && queryTokens.every(tok => matchesWordPrefix(entry.tokens, tok))) {
        return true;
    }

    // Bookish aliases (lotr, wot, dcc, acotar, scifi, etc.)
    if (activeAliases.some(alias => alias.matchBook(entry))) {
        return true;
    }

    return false;
}

/**
 * Returns best edit-distance score for a single query word against an entry's tokens,
 * or null if no token is close enough.
 */
function bestTokenFuzzyScore(qToken: string, entryTokens: string[]): number | null {
    const len = qToken.length;

    // Exact or prefix match always wins
    for (const tok of entryTokens) {
        if (tok === qToken) return 0;
        if (len >= 3 && tok.startsWith(qToken)) return 0.25;
    }

    if (len < 4) return null;

    const maxDist = len <= 5 ? 1 : 2;
    const qPhon = phoneticKey(qToken);
    let best: number | null = null;

    for (const tok of entryTokens) {
        if (tok.length < 3) continue;

        // Phonetic match (e.g. "steven" vs "stephen", "gibbson" vs "gibson")
        if (qPhon.length >= 3 && phoneticKey(tok) === qPhon) {
            return 0.5;
        }

        const dist = damerauLevenshtein(qToken, tok, maxDist);
        if (dist <= maxDist) {
            // Guard short words against unrelated coincidences when first letter also differs
            if (len <= 5 && dist >= 1 && qToken[0] !== tok[0] && qToken[1] !== tok[0]) {
                continue;
            }
            if (dist === 2 && len <= 7 && qToken[0] !== tok[0]) {
                continue;
            }
            if (best === null || dist < best) {
                best = dist;
            }
        }
    }

    return best;
}

export interface BookSearchResult {
    books: Book[];
    isClosestMatch: boolean;
}

export function filterAndSortBooks(
    selectedGenre: string,
    minLength: number,
    sortBy: 'default' | 'length-desc' | 'length-asc',
    rawSearchTerm: string
): BookSearchResult {
    const queryNorm = normalizeSearchText(rawSearchTerm);
    const queryCompact = compactSearchText(queryNorm);
    const queryTokens = queryNorm ? queryNorm.split(' ').filter(Boolean) : [];

    // Pre-filter by genre & length first
    const basePool = indexedBooks.filter(entry => {
        if (selectedGenre !== 'All' && !entry.genres.includes(selectedGenre)) return false;
        if (minLength > 10 && entry.book.lengthHours < minLength) return false;
        return true;
    });

    const applySort = (list: Book[]): Book[] => {
        if (sortBy === 'length-desc') {
            return [...list].sort((a, b) => b.lengthHours - a.lengthHours);
        }
        if (sortBy === 'length-asc') {
            return [...list].sort((a, b) => a.lengthHours - b.lengthHours);
        }
        return list;
    };

    if (!queryNorm) {
        return {
            books: applySort(basePool.map(e => e.book)),
            isClosestMatch: false
        };
    }

    const activeAliases = SEARCH_ALIASES.filter(alias =>
        alias.triggers.some(t => {
            const tCompact = compactSearchText(t);
            if (queryNorm === t || queryCompact === tCompact) return true;
            // Short acronyms (<= 4 chars) only match whole query tokens so "got" never misfires on "gothic"
            if (t.length <= 4 && !t.includes(' ')) {
                return queryTokens.includes(t);
            }
            return queryNorm.includes(t);
        })
    );

    // Pass 1: Direct, normalized, compact, multi-word, and alias matches
    const directMatches = basePool.filter(entry =>
        matchesDirect(entry, queryNorm, queryCompact, queryTokens, activeAliases)
    );

    // Check if any direct match was a true single-field/compact/alias match
    // (as opposed to an accidental cross-field coincidence like "steven" narrator + "king" author)
    const hasExactPhraseOrAlias = directMatches.some(entry =>
        entry.titleNorm.includes(queryNorm) ||
        entry.authorNorm.includes(queryNorm) ||
        entry.narratorNorm.includes(queryNorm) ||
        entry.seriesNorm.includes(queryNorm) ||
        entry.genresNorm.some(g => g.includes(queryNorm)) ||
        (queryCompact.length >= 3 && entry.compactFields.some(f => f.includes(queryCompact))) ||
        activeAliases.some(alias => alias.matchBook(entry))
    );

    if (directMatches.length > 0 && (hasExactPhraseOrAlias || directMatches.length >= 4)) {
        return {
            books: applySort(directMatches.map(e => e.book)),
            isClosestMatch: false
        };
    }

    // Pass 2: Typo-tolerant & phonetic fuzzy fallback
    if (queryCompact.length < 4) {
        return {
            books: applySort(directMatches.map(e => e.book)),
            isClosestMatch: false
        };
    }

    const directIds = new Set(directMatches.map(e => e.book.id));
    const scored: { book: Book; score: number }[] = [];

    for (const entry of basePool) {
        // Check token-by-token fuzzy match (every query word must match)
        let totalScore = 0;
        let allMatched = true;
        for (const qt of queryTokens) {
            const s = bestTokenFuzzyScore(qt, entry.tokens);
            if (s === null) {
                allMatched = false;
                break;
            }
            totalScore += s;
        }

        if (allMatched && queryTokens.length > 0) {
            // Boost direct matches slightly only if no stronger single-field phonetic match exists
            const effectiveScore = directIds.has(entry.book.id) ? totalScore + 0.6 : totalScore;
            scored.push({ book: entry.book, score: effectiveScore });
            continue;
        }

        // Also check single/compound typo against compact genre/author/title fields
        // (e.g. "grimdrak" -> "grimdark", "romantisy" -> "romantasy")
        if (queryCompact.length >= 5) {
            const maxCompactDist = queryCompact.length <= 6 ? 1 : 2;
            let bestFieldDist: number | null = null;
            for (const field of entry.compactFields) {
                if (Math.abs(field.length - queryCompact.length) > maxCompactDist) continue;
                if (field[0] !== queryCompact[0]) continue;
                const d = damerauLevenshtein(queryCompact, field, maxCompactDist);
                if (d <= maxCompactDist && (bestFieldDist === null || d < bestFieldDist)) {
                    bestFieldDist = d;
                }
            }
            if (bestFieldDist !== null) {
                scored.push({ book: entry.book, score: bestFieldDist + 0.5 });
            }
        }
    }

    if (scored.length === 0) {
        return {
            books: applySort(directMatches.map(e => e.book)),
            isClosestMatch: false
        };
    }

    // If Pass 2 found additional typo/phonetic matches beyond accidental cross-field hits,
    // surface the clean closest matches (excluding unrelated cross-field coincidences when phonetic hits exist)
    const strongFuzzy = scored.filter(s => s.score <= 0.75);
    const finalScored = (directMatches.length > 0 && strongFuzzy.length > directMatches.length)
        ? strongFuzzy
        : scored;

    // Sort closest matches by relevance first, then user's chosen length sort as tiebreaker
    finalScored.sort((a, b) => {
        if (a.score !== b.score) return a.score - b.score;
        if (sortBy === 'length-asc') return a.book.lengthHours - b.book.lengthHours;
        return b.book.lengthHours - a.book.lengthHours;
    });

    return {
        books: finalScored.map(s => s.book),
        isClosestMatch: directMatches.length === 0 || finalScored.length > directMatches.length
    };
}
