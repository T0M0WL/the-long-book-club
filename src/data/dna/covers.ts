import { resolveCatalogBook, type GenreDnaStep } from './index';

export interface DnaLocalCoverEntry {
    src: string;
    width: number;
    height: number;
}

export interface ResolvedStepCover {
    src: string | null;
    width: number;
    height: number;
    isAudiobookSquare: boolean;
}

function normalizeTitleKey(title: string): string {
    return title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}

/**
 * Local cached cover manifest for external historical milestone books (zero runtime external hotlinks).
 * Add future genres here keyed by `genre_slug` -> normalized title key.
 */
export const DNA_EXTERNAL_COVERS: Record<string, Record<string, DnaLocalCoverEntry>> = {
    solarpunk: {
        'songs-from-the-stars': {
            src: '/covers/dna/solarpunk/songs-from-the-stars-norman-spinrad.jpg',
            width: 314,
            height: 500
        },
        'always-coming-home': {
            src: '/covers/dna/solarpunk/always-coming-home-ursula-k-le-guin.jpg',
            width: 324,
            height: 500
        },
        'pacific-edge': {
            src: '/covers/dna/solarpunk/pacific-edge-kim-stanley-robinson.jpg',
            width: 336,
            height: 500
        },
        'the-fifth-sacred-thing': {
            src: '/covers/dna/solarpunk/the-fifth-sacred-thing-starhawk.jpg',
            width: 314,
            height: 475
        },
        'zahrah-the-windseeker': {
            src: '/covers/dna/solarpunk/zahrah-the-windseeker-nnedi-okorafor.jpg',
            width: 318,
            height: 500
        },
        'solarpunk-ecological-and-fantastical-stories-in-a-sustainable-world': {
            src: '/covers/dna/solarpunk/solarpunk-gerson-lodi-ribeiro.jpg',
            width: 333,
            height: 500
        },
        'a-psalm-for-the-wild-built': {
            src: '/covers/dna/solarpunk/a-psalm-for-the-wild-built-becky-chambers.jpg',
            width: 313,
            height: 500
        }
    }
};

export function resolveStepCover(genreSlug: string, step: GenreDnaStep): ResolvedStepCover {
    if (step.link_type === 'tlbc_review') {
        const catalogBook = resolveCatalogBook(step.title, step.author, step.review_url);
        return {
            src: catalogBook?.coverUrl || null,
            width: 500,
            height: 500,
            isAudiobookSquare: true
        };
    }

    const genreCovers = DNA_EXTERNAL_COVERS[genreSlug.toLowerCase()];
    const key = normalizeTitleKey(step.title);
    const entry = genreCovers?.[key];
    if (entry) {
        return {
            src: entry.src,
            width: entry.width,
            height: entry.height,
            isAudiobookSquare: false
        };
    }

    return {
        src: null,
        width: 320,
        height: 480,
        isAudiobookSquare: false
    };
}
