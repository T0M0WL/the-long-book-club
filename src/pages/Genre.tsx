import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { books, type Book } from '../data/books';
import { collections } from '../data/collections';
import { BookGrid } from '../components/BookGrid';
import { SEO } from '../components/SEO';
import { slugify, unslugify } from '../utils/slugify';
import { getRoundedHours } from '../utils/formatLength';
import {
    cleanNarrators,
    getAuthorStats,
    getNarratorStats,
    splitAuthors
} from '../utils/creatorUtils';
import { genreData } from '../data/genreData';
import { findAtlasNodeForGenreSlug } from '../data/genreAtlas';
import { GenreDnaStrip } from '../components/GenreDnaStrip';
import { useSetHeaderTheme } from '../context/HeaderContext';
import { NotFound } from './NotFound';
import { CuratorFaq, buildFaqSchemaNode } from '../components/CuratorFaq';
import './Genre.css';

type GenreFilterMode = 'all' | 'entry' | 'multi-voice';
type GenreSortMode = 'longest' | 'shortest' | 'newest' | 'oldest';

function isMultiVoiceAudio(book: Book): boolean {
    const nar = book.narrator || '';
    if (!nar) return false;
    if (/full\s*cast|graphicaudio|various|et al/i.test(nar)) return true;
    // Count distinct voices ignoring regional (UK) / (US) splits
    const primaryRegion = nar.split('/')[0];
    const parts = primaryRegion.split(/,|&|\band\b/i).map(s => s.trim()).filter(Boolean);
    return parts.length >= 2;
}

function getGatewayPitch(book: Book): string {
    const raw = book.teaser || book.cardOverview || book.description || '';
    const cleaned = raw
        .replace(/<[^>]*>/g, ' ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[*_`#]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

    if (!cleaned) {
        return `An expansive ${book.length} audiobook and one of the strongest starting points in this genre.`;
    }
    if (cleaned.length <= 185) return cleaned;
    const firstSentence = cleaned.match(/^.{45,195}?[.!?](?:\s|$)/);
    if (firstSentence) return firstSentence[0].trim();
    return `${cleaned.slice(0, 175).replace(/\s+\S*$/, '')}…`;
}

/**
 * Identifies "entry point" books across the catalog: standalones plus Book 1
 * (earliest published / explicit Book 1) of every series.
 */
function buildEntryPointIdSet(allBooks: Book[]): Set<string> {
    const bySeries = new Map<string, Book[]>();
    const entryIds = new Set<string>();

    for (const b of allBooks) {
        if (!b.series) {
            entryIds.add(b.id);
        } else {
            const list = bySeries.get(b.series) || [];
            list.push(b);
            bySeries.set(b.series, list);
        }
    }

    bySeries.forEach((seriesBooks) => {
        const explicitBookOne = seriesBooks.find(b =>
            /\b(?:book|arc|vol(?:ume)?|part)\s*1\b/i.test(b.title)
        );
        if (explicitBookOne) {
            entryIds.add(explicitBookOne.id);
            return;
        }
        const sortedByYear = [...seriesBooks].sort((a, b) => {
            const ya = a.firstPublished || 9999;
            const yb = b.firstPublished || 9999;
            if (ya !== yb) return ya - yb;
            return (Number(a.id) || 9999) - (Number(b.id) || 9999);
        });
        if (sortedByYear[0]) {
            entryIds.add(sortedByYear[0].id);
        }
    });

    return entryIds;
}

export const Genre = () => {
    const { slug } = useParams<{ slug: string }>();

    useSetHeaderTheme({
        logoColor: 'var(--color-brand-forrest)',
        textColor: 'var(--color-brand-forrest)',
        hamburgerColor: 'var(--color-brand-forrest)',
        activeLink: '',
        activeLinkBg: 'var(--color-brand-forrest)',
        activeLinkText: 'var(--color-brand-cloud)'
    });

    const genreBooks = useMemo(() => {
        if (!slug) return [];
        return books.filter(book => {
            if (Array.isArray(book.genre)) {
                return book.genre.some(g => slugify(g) === slug);
            }
            return slugify(book.genre) === slug;
        });
    }, [slug]);

    if (!slug || genreBooks.length === 0) {
        return <NotFound />;
    }

    return <GenreHubContent key={slug} slug={slug} genreBooks={genreBooks} />;
};

interface GenreHubContentProps {
    slug: string;
    genreBooks: Book[];
}

const GenreHubContent: React.FC<GenreHubContentProps> = ({ slug, genreBooks }) => {
    const heroImageRef = useRef<HTMLImageElement>(null);
    const [filterMode, setFilterMode] = useState<GenreFilterMode>('all');
    const [sortMode, setSortMode] = useState<GenreSortMode>('longest');

    const rawGenreName = unslugify(slug);
    const metadata = genreData.find(
        g => slugify(g.genre) === slug || g.genre.toLowerCase() === rawGenreName.toLowerCase()
    );
    const genreName = metadata?.genre || rawGenreName;
    const atlasNode = findAtlasNodeForGenreSlug(slug);

    // Scroll Effect for Hero Image
    useEffect(() => {
        let ticking = false;

        const handleScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    if (!heroImageRef.current) return;
                    const scrollY = window.scrollY;
                    const windowHeight = window.innerHeight;
                    const progress = Math.min(scrollY / windowHeight, 1);
                    const scale = 1 + (progress * 0.5);

                    heroImageRef.current.style.transform = `scale(${scale})`;
                    ticking = false;
                });
                ticking = true;
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Global lookup sets for valid internal cross-links
    const { qualifyingGenreSlugs, qualifyingAuthorSlugs, qualifyingNarratorSlugs, entryPointIds } = useMemo(() => {
        const gCounts = new Map<string, number>();
        for (const b of books) {
            const list = Array.isArray(b.genre) ? b.genre : [b.genre];
            for (const g of list) {
                if (!g) continue;
                const s = slugify(g);
                gCounts.set(s, (gCounts.get(s) || 0) + 1);
            }
        }
        const gValid = new Set<string>();
        gCounts.forEach((count, key) => {
            if (count >= 2) gValid.add(key);
        });

        const aValid = new Set(getAuthorStats(books).map(a => a.slug));
        const nValid = new Set(getNarratorStats(books).map(n => n.slug));
        const entryIds = buildEntryPointIdSet(books);

        return {
            qualifyingGenreSlugs: gValid,
            qualifyingAuthorSlugs: aValid,
            qualifyingNarratorSlugs: nValid,
            entryPointIds: entryIds
        };
    }, []);

    // Core Dashboard Statistics
    const stats = useMemo(() => {
        const totalHoursRaw = genreBooks.reduce((sum, b) => sum + (b.lengthHours || 0), 0);
        const roundedTotalHours = Math.floor(totalHoursRaw);
        const totalDays = Math.max(1, Math.round(roundedTotalHours / 24));
        const weeks = Math.floor(roundedTotalHours / (24 * 7));
        const remDays = Math.max(1, Math.floor((roundedTotalHours % (24 * 7)) / 24));
        const avgHoursPerCredit = Math.round(totalHoursRaw / Math.max(1, genreBooks.length));

        const sortedByLength = [...genreBooks].sort((a, b) => (b.lengthHours || 0) - (a.lengthHours || 0));
        const longestBook = sortedByLength[0];
        const longestBookHours = getRoundedHours(longestBook.length);

        const formatPubYear = (year: number): string => {
            if (year < 0) return `${Math.abs(year)} BC`;
            if (year < 1000) return `AD ${year}`;
            return String(year);
        };
        const pubYears = genreBooks
            .map(b => b.firstPublished)
            .filter((y): y is number => typeof y === 'number' && y !== 0);
        const minPubYear = pubYears.length > 0 ? Math.min(...pubYears) : null;
        const maxPubYear = pubYears.length > 0 ? Math.max(...pubYears) : null;
        const pubSpanLabel = minPubYear !== null && maxPubYear !== null
            ? (minPubYear === maxPubYear
                ? `Published ${formatPubYear(minPubYear)}`
                : `Published ${formatPubYear(minPubYear)}–${formatPubYear(maxPubYear)}`)
            : null;

        // Top 4 Crossover Subgenres (tie-break by primary genre array position)
        const coGenreMap = new Map<string, { count: number; posSum: number }>();
        for (const b of genreBooks) {
            const list = Array.isArray(b.genre) ? b.genre : [b.genre];
            list.forEach((g, idx) => {
                if (!g) return;
                const gSlug = slugify(g);
                if (gSlug === slug) return;
                if (!qualifyingGenreSlugs.has(gSlug)) return;
                const prev = coGenreMap.get(g) || { count: 0, posSum: 0 };
                coGenreMap.set(g, { count: prev.count + 1, posSum: prev.posSum + idx });
            });
        }
        const crossoverGenres = Array.from(coGenreMap.entries())
            .sort((a, b) => {
                if (b[1].count !== a[1].count) return b[1].count - a[1].count;
                const avgA = a[1].posSum / a[1].count;
                const avgB = b[1].posSum / b[1].count;
                if (avgA !== avgB) return avgA - avgB;
                return a[0].localeCompare(b[0]);
            })
            .map(([g]) => g)
            .slice(0, 4);

        // Top Authors in this genre
        const authorMap = new Map<string, { count: number; hours: number; featuredBook: typeof genreBooks[number] }>();
        for (const b of genreBooks) {
            for (const aName of splitAuthors(b.author)) {
                const prev = authorMap.get(aName);
                if (!prev) {
                    authorMap.set(aName, { count: 1, hours: b.lengthHours || 0, featuredBook: b });
                } else {
                    authorMap.set(aName, {
                        count: prev.count + 1,
                        hours: prev.hours + (b.lengthHours || 0),
                        featuredBook: (b.lengthHours || 0) > (prev.featuredBook.lengthHours || 0) ? b : prev.featuredBook
                    });
                }
            }
        }
        const topAuthors = Array.from(authorMap.entries())
            .map(([name, info]) => {
                const aSlug = slugify(name);
                return {
                    name,
                    slug: aSlug,
                    count: info.count,
                    hours: info.hours,
                    featuredBook: info.featuredBook,
                    isQualifying: qualifyingAuthorSlugs.has(aSlug)
                };
            })
            .sort((a, b) => {
                if (b.count !== a.count) return b.count - a.count;
                if (a.isQualifying !== b.isQualifying) return a.isQualifying ? -1 : 1;
                return b.hours - a.hours;
            })
            .slice(0, 4);

        // Top Signature Voices (Narrators) in this genre
        const narMap = new Map<string, { count: number; featuredBook: typeof genreBooks[number] }>();
        let multiVoiceCount = 0;
        for (const b of genreBooks) {
            if (isMultiVoiceAudio(b)) multiVoiceCount++;
            const names = cleanNarrators(b.narrator);
            for (const n of names) {
                const prev = narMap.get(n);
                if (!prev) {
                    narMap.set(n, { count: 1, featuredBook: b });
                } else {
                    narMap.set(n, {
                        count: prev.count + 1,
                        featuredBook: (b.lengthHours || 0) > (prev.featuredBook.lengthHours || 0) ? b : prev.featuredBook
                    });
                }
            }
        }
        const topNarrators = Array.from(narMap.entries())
            .map(([name, info]) => {
                const nSlug = slugify(name);
                return {
                    name,
                    slug: nSlug,
                    count: info.count,
                    featuredBook: info.featuredBook,
                    isQualifying: qualifyingNarratorSlugs.has(nSlug)
                };
            })
            .sort((a, b) => {
                if (b.count !== a.count) return b.count - a.count;
                if (a.isQualifying !== b.isQualifying) return a.isQualifying ? -1 : 1;
                return a.name.localeCompare(b.name);
            })
            .slice(0, 4);

        const soloCount = Math.max(0, genreBooks.length - multiVoiceCount);

        // Gateway Listen: prefer an entry-point book from the genre's most populous series, else longest entry point
        const entryBooks = genreBooks.filter(b => entryPointIds.has(b.id));
        const seriesFreq = new Map<string, number>();
        for (const b of genreBooks) {
            if (b.series) seriesFreq.set(b.series, (seriesFreq.get(b.series) || 0) + 1);
        }
        const gatewayPool = entryBooks.length > 0 ? entryBooks : sortedByLength;
        const gatewayBook = [...gatewayPool].sort((a, b) => {
            const sA = a.series ? (seriesFreq.get(a.series) || 0) : 0;
            const sB = b.series ? (seriesFreq.get(b.series) || 0) : 0;
            if (sB !== sA) return sB - sA;
            return (b.lengthHours || 0) - (a.lengthHours || 0);
        })[0];

        // Best Matching Curated Collection (by slug match or highest overlap >= 2 books)
        const genreBookIdSet = new Set(genreBooks.map(b => b.id));
        const matchedCollection = collections
            .map(c => {
                const overlap = c.bookIds.filter(id => genreBookIdSet.has(id)).length;
                const slugBoost = c.slug === slug || c.slug.includes(slug) ? 100 : 0;
                return { col: c, score: overlap + slugBoost, overlap };
            })
            .filter(item => item.overlap >= 2 || item.score >= 100)
            .sort((a, b) => b.score - a.score)[0]?.col;

        return {
            roundedTotalHours,
            totalDays,
            weeks,
            remDays,
            avgHoursPerCredit,
            longestBook,
            longestBookHours,
            pubSpanLabel,
            crossoverGenres,
            topAuthors,
            topNarrators,
            soloCount,
            multiVoiceCount,
            entryCount: entryBooks.length,
            gatewayBook,
            matchedCollection
        };
    }, [genreBooks, slug, qualifyingGenreSlugs, qualifyingAuthorSlugs, qualifyingNarratorSlugs, entryPointIds]);

    // Filtered & Sorted Books for the Grid
    const displayedBooks = useMemo(() => {
        let list = [...genreBooks];

        if (filterMode === 'entry') {
            list = list.filter(b => entryPointIds.has(b.id));
        } else if (filterMode === 'multi-voice') {
            list = list.filter(isMultiVoiceAudio);
        }

        list.sort((a, b) => {
            if (sortMode === 'longest') return (b.lengthHours || 0) - (a.lengthHours || 0);
            if (sortMode === 'shortest') return (a.lengthHours || 0) - (b.lengthHours || 0);
            if (sortMode === 'newest') return (b.firstPublished || 0) - (a.firstPublished || 0);
            // oldest / classic first
            return (a.firstPublished || 9999) - (b.firstPublished || 9999);
        });

        return list;
    }, [genreBooks, filterMode, sortMode, entryPointIds]);

    const pageTitle = metadata?.metaTitle || `Best Long ${genreName} Audiobooks | TLBC`;
    const seoDescription = metadata?.metaDescription || metadata?.intro || `Curated selections for ${genreName}. Explore ${genreBooks.length} long-form audiobooks totaling over ${stats.roundedTotalHours} hours of immersive listening.`;
    const canonicalUrl = `https://thelongbookclub.com/genre/${slug}/`;

    const pageIntro = metadata?.intro || (
        <>
            Curated selections for {genreName}.<br />
            Only the best long-listens make the cut.
        </>
    );

    const scrollToContent = () => {
        const content = document.getElementById('genre-content');
        if (content) {
            content.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const faqSchemaNode = buildFaqSchemaNode(metadata?.faqs);
    const schemaData = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'CollectionPage',
                name: pageTitle,
                description: seoDescription,
                url: canonicalUrl,
                about: {
                    '@type': 'Thing',
                    name: `${genreName} Audiobooks`
                },
                mainEntity: {
                    '@type': 'ItemList',
                    numberOfItems: genreBooks.length,
                    itemListElement: genreBooks.slice(0, 50).map((b, index) => ({
                        '@type': 'ListItem',
                        position: index + 1,
                        item: {
                            '@type': 'Audiobook',
                            name: b.title,
                            author: {
                                '@type': 'Person',
                                name: b.author
                            },
                            url: `https://thelongbookclub.com/book/${b.slug || b.id}/`
                        }
                    }))
                }
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://thelongbookclub.com/' },
                    { '@type': 'ListItem', position: 2, name: `${genreName} Audiobooks`, item: canonicalUrl }
                ]
            },
            ...(faqSchemaNode ? [faqSchemaNode] : [])
        ]
    });

    const cardHeaderStyle: React.CSSProperties = {
        fontFamily: 'var(--font-serif-accent)',
        fontStyle: 'italic',
        fontWeight: 600,
        fontSize: '1.12rem',
        lineHeight: 1.22,
        color: 'var(--color-brand-forrest)',
        marginBottom: '0.5rem'
    };

    const circleStyle: React.CSSProperties = {
        width: '134px',
        height: '134px',
        borderRadius: '50%',
        backgroundColor: 'var(--color-brand-forrest)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0.5rem auto',
        flexShrink: 0,
        boxShadow: '0 4px 10px rgba(44, 81, 67, 0.14)'
    };

    const circleNumberStyle: React.CSSProperties = {
        fontFamily: 'var(--font-serif-accent)',
        fontStyle: 'normal',
        fontWeight: 400,
        fontSize: stats.roundedTotalHours >= 1000 ? '2.45rem' : '2.9rem',
        lineHeight: 0.92,
        letterSpacing: '-0.03em',
        color: 'var(--color-brand-coral)'
    };

    const circleSmallNumberStyle: React.CSSProperties = {
        fontFamily: 'var(--font-serif-accent)',
        fontStyle: 'normal',
        fontWeight: 400,
        fontSize: '2.9rem',
        lineHeight: 0.92,
        letterSpacing: '-0.03em',
        color: 'var(--color-brand-coral)'
    };

    const circleSubLabelStyle: React.CSSProperties = {
        fontFamily: 'var(--font-serif-accent)',
        fontStyle: 'italic',
        fontWeight: 600,
        fontSize: '0.95rem',
        color: '#ffffff',
        marginTop: '0.15rem'
    };

    const showDashboardRow1 = genreBooks.length >= 6;
    const showExpandedDiscoveryRow = genreBooks.length >= 10;
    const showControlsBar = genreBooks.length >= 10;
    const hasEntryFilter = stats.entryCount > 0 && stats.entryCount < genreBooks.length;

    return (
        <div className="genre-hub-page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <SEO
                title={pageTitle}
                description={seoDescription}
                canonical={canonicalUrl}
                themeColor="#eae8da"
                schema={schemaData}
            />

            {/* Custom Genre Hero */}
            <section style={{
                position: 'relative',
                width: '100%',
                minHeight: '580px',
                padding: '8rem 1rem 7.5rem 1rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                backgroundColor: '#eae8da',
                marginBottom: '2rem',
                overflow: 'hidden'
            }}>
                {/* Background Image */}
                <img
                    ref={heroImageRef}
                    src="/assets/genre-specific-gfx/genre-hero-background.gif"
                    alt=""
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        zIndex: 0,
                        willChange: 'transform',
                        transition: 'transform 0.1s linear'
                    }}
                />

                {/* Mask for Curved Bottom */}
                <div style={{
                    position: 'absolute',
                    bottom: -1.5,
                    left: 0,
                    width: '100%',
                    height: 'clamp(20px, 5vw, 60px)',
                    zIndex: 1,
                    backgroundColor: 'var(--color-bg)',
                    backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0.4)), url('/paper-texture.png')`,
                    backgroundRepeat: 'repeat',
                    maskImage: `url("data:image/svg+xml,%3Csvg id='Layer_1' xmlns='http://www.w3.org/2000/svg' version='1.1' viewBox='0 0 595.28 30.38' preserveAspectRatio='none'%3E%3Cpath d='M392.5,0h0c-22.9,0-46.2,3.1-63.9,8.5-9.1,2.7-16.2,5.9-21.2,9.5-5.1,3.6-7.7,7.3-7.8,11.1h-2c0,0-2,0-2,0-.1-3.8-2.7-7.5-7.8-11.1-5-3.5-12.2-6.7-21.2-9.5C248.9,3.1,225.7,0,202.9,0H0v30.38H595.13V0h-202.63'/%3E%3C/svg%3E")`,
                    WebkitMaskImage: `url("data:image/svg+xml,%3Csvg id='Layer_1' xmlns='http://www.w3.org/2000/svg' version='1.1' viewBox='0 0 595.28 30.38' preserveAspectRatio='none'%3E%3Cpath d='M392.5,0h0c-22.9,0-46.2,3.1-63.9,8.5-9.1,2.7-16.2,5.9-21.2,9.5-5.1,3.6-7.7,7.3-7.8,11.1h-2c0,0-2,0-2,0-.1-3.8-2.7-7.5-7.8-11.1-5-3.5-12.2-6.7-21.2-9.5C248.9,3.1,225.7,0,202.9,0H0v30.38H595.13V0h-202.63'/%3E%3C/svg%3E")`,
                    maskSize: '100% 100%',
                    WebkitMaskSize: '100% 100%',
                    maskRepeat: 'no-repeat',
                    WebkitMaskRepeat: 'no-repeat',
                    maskPosition: 'bottom center',
                    WebkitMaskPosition: 'bottom center',
                    transform: 'scaleY(1.05)',
                    transformOrigin: 'bottom'
                }} />

                {/* Content Container */}
                <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: '800px' }}>
                    <Link to="/collections/" className="genre-hub-pill">
                        {genreName} Hub
                    </Link>

                    <h1 style={{
                        fontFamily: 'var(--font-heading)',
                        fontSize: 'clamp(3rem, 6vw, 4.5rem)',
                        color: 'var(--color-brand-forrest)',
                        marginBottom: '0.75rem',
                        lineHeight: 1.05,
                        fontWeight: 400,
                        opacity: 0.88
                    }}>
                        {pageTitle.replace(' | TLBC', '').replace(' | The Long Book Club', '')}
                    </h1>

                    <div style={{
                        width: '50px',
                        height: '1px',
                        backgroundColor: 'var(--color-brand-forrest)',
                        margin: '1.25rem auto 1.5rem auto',
                        opacity: 0.6
                    }} />

                    <p style={{
                        fontFamily: 'var(--font-serif-accent)',
                        fontSize: 'clamp(1.12rem, 2.1vw, 1.32rem)',
                        color: 'var(--color-brand-forrest)',
                        maxWidth: '680px',
                        margin: '0 auto',
                        lineHeight: 1.6,
                        opacity: 0.95
                    }}>
                        {pageIntro}
                    </p>

                    <button
                        type="button"
                        onClick={scrollToContent}
                        aria-label={`Scroll to ${genreName} dashboard and books`}
                        style={{
                            marginTop: '2.75rem',
                            cursor: 'pointer',
                            opacity: 0.8,
                            animation: 'bounce 2s infinite',
                            background: 'none',
                            border: 'none',
                            padding: '0.25rem'
                        }}
                    >
                        <img
                            src="/assets/down-chevron.svg"
                            alt=""
                            width={48}
                            height={24}
                            style={{
                                width: '48px',
                                height: 'auto',
                                filter: 'brightness(0) saturate(100%) invert(26%) sepia(13%) saturate(1989%) hue-rotate(106deg) brightness(96%) contrast(92%)'
                            }}
                        />
                    </button>
                </div>
            </section>

            {/* Main Genre Dashboard & Books Container */}
            <div className="page-container" id="genre-content" style={{ paddingTop: '1.5rem', scrollMarginTop: '6rem', textAlign: 'center' }}>

                {/* 1. Genre Infographic Dashboard (Row 1: 6+ books; Row 2: 10+ books) */}
                {showDashboardRow1 && (
                <section
                    className="narrator-dashboard-grid genre-dashboard-grid"
                    aria-label={`${genreName} Audiobook Statistics`}
                >
                    {/* Box 1: Total Listening Hours */}
                    <div className="narrator-dashboard-card">
                        <h2 style={cardHeaderStyle}>
                            Total Listening<br />Hours
                        </h2>

                        <div style={circleStyle}>
                            <span style={circleNumberStyle}>{stats.roundedTotalHours.toLocaleString()}</span>
                            <span style={circleSubLabelStyle}>Hours!</span>
                        </div>

                        <p style={{
                            fontFamily: 'var(--font-serif-accent)',
                            fontStyle: 'italic',
                            fontSize: '0.9rem',
                            lineHeight: 1.38,
                            color: 'var(--color-brand-forrest)',
                            margin: 0
                        }}>
                            {stats.totalDays >= 7 ? (
                                <>
                                    That’s <strong>{stats.totalDays} days</strong><br />
                                    or <strong>{stats.weeks} {stats.weeks === 1 ? 'week' : 'weeks'} and {stats.remDays} {stats.remDays === 1 ? 'day' : 'days'}</strong><br />
                                    of {genreName} listening!
                                </>
                            ) : (
                                <>
                                    That’s <strong>{stats.totalDays} full {stats.totalDays === 1 ? 'day' : 'days'}</strong><br />
                                    (or <strong>{stats.roundedTotalHours} one-hour commutes</strong>)<br />
                                    of {genreName} listening!
                                </>
                            )}
                        </p>
                    </div>

                    {/* Box 2: TLBC Library Depth */}
                    <div className="narrator-dashboard-card">
                        <h2 style={cardHeaderStyle}>
                            TLBC<br />Library Depth
                        </h2>

                        <div style={circleStyle}>
                            <span style={circleSmallNumberStyle}>{genreBooks.length}</span>
                            <span style={circleSubLabelStyle}>
                                {genreBooks.length === 1 ? 'Epic Listen' : 'Epic Listens'}
                            </span>
                        </div>

                        <div>
                            <p style={{
                                fontFamily: 'var(--font-serif-accent)',
                                fontStyle: 'italic',
                                fontSize: '0.9rem',
                                lineHeight: 1.38,
                                color: 'var(--color-brand-forrest)',
                                margin: 0
                            }}>
                                Averaging <strong>{stats.avgHoursPerCredit} hrs</strong><br />
                                per Audible credit
                            </p>
                            {stats.pubSpanLabel && (
                                <div className="genre-stat-subnote">{stats.pubSpanLabel}</div>
                            )}
                        </div>
                    </div>

                    {/* Box 3: Longest Audiobook */}
                    <div className="narrator-dashboard-card">
                        <h2 style={cardHeaderStyle}>
                            Longest<br />Audiobook
                        </h2>

                        <div style={circleStyle}>
                            <span style={circleSmallNumberStyle}>{stats.longestBookHours}</span>
                            <span style={circleSubLabelStyle}>Hours</span>
                        </div>

                        <div style={{
                            fontFamily: 'var(--font-serif-accent)',
                            fontStyle: 'italic',
                            fontSize: '0.9rem',
                            lineHeight: 1.35,
                            color: 'var(--color-brand-forrest)'
                        }}>
                            <div>Longest Listen:</div>
                            <Link
                                to={`/book/${stats.longestBook.slug || stats.longestBook.id}/`}
                                style={{
                                    color: 'var(--color-brand-coral)',
                                    fontWeight: 600,
                                    textDecoration: 'underline',
                                    display: 'inline-block'
                                }}
                            >
                                {stats.longestBook.title}
                            </Link>
                            <div className="genre-longest-author">{stats.longestBook.author}</div>
                        </div>
                    </div>

                    {/* Box 4: Crossover Subgenres */}
                    <div className="narrator-dashboard-card">
                        <h2 style={cardHeaderStyle}>
                            Crossover<br />Subgenres:
                        </h2>

                        <div className="genre-coral-stack">
                            {stats.crossoverGenres.map((g) => (
                                <Link
                                    key={g}
                                    to={`/genre/${slugify(g)}/`}
                                    className="narrator-coral-pill genre-coral-stack-link"
                                >
                                    <span>
                                        {g}{' '}
                                        <span aria-hidden="true" style={{ fontStyle: 'normal', fontSize: '0.95em' }}>&rarr;</span>
                                    </span>
                                </Link>
                            ))}
                        </div>

                        <div style={{ height: '4px' }} />
                    </div>

                    {/* Row 2 (Unlocked on genres with 6+ books): Top Authors + Signature Voices + 2-Col Gateway Listen */}
                    {showExpandedDiscoveryRow && (
                        <>
                            {/* Box 5: Top Authors */}
                            <div className="narrator-dashboard-card">
                                <h2 style={cardHeaderStyle}>
                                    Top {genreName}<br />Authors:
                                </h2>

                                <div className="genre-coral-stack">
                                    {stats.topAuthors.map((a) =>
                                        a.isQualifying ? (
                                            <Link
                                                key={a.slug}
                                                to={`/author/${a.slug}/`}
                                                className="narrator-coral-pill genre-coral-stack-link"
                                            >
                                                <span>
                                                    {a.name}{' '}
                                                    <span aria-hidden="true" style={{ fontStyle: 'normal', fontSize: '0.95em' }}>&rarr;</span>
                                                </span>
                                            </Link>
                                        ) : (
                                            <Link
                                                key={a.slug}
                                                to={`/book/${a.featuredBook.slug || a.featuredBook.id}/`}
                                                className="genre-coral-stack-book-link"
                                                title={`Read our review of ${a.featuredBook.title} by ${a.name}`}
                                            >
                                                <span className="genre-book-link-name">{a.name}</span>
                                                <span className="genre-book-link-sub">
                                                    {a.featuredBook.title} <span aria-hidden="true">&rarr;</span>
                                                </span>
                                            </Link>
                                        )
                                    )}
                                </div>

                                <div style={{ height: '4px' }} />
                            </div>

                            {/* Box 6: Signature Voices */}
                            <div className="narrator-dashboard-card">
                                <h2 style={cardHeaderStyle}>
                                    Signature<br />Voices:
                                </h2>

                                <div className="genre-coral-stack">
                                    {stats.topNarrators.map((n) =>
                                        n.isQualifying ? (
                                            <Link
                                                key={n.slug}
                                                to={`/narrator/${n.slug}/`}
                                                className="narrator-coral-pill genre-coral-stack-link"
                                            >
                                                <span>
                                                    {n.name}{' '}
                                                    <span aria-hidden="true" style={{ fontStyle: 'normal', fontSize: '0.95em' }}>&rarr;</span>
                                                </span>
                                            </Link>
                                        ) : (
                                            <Link
                                                key={n.slug}
                                                to={`/book/${n.featuredBook.slug || n.featuredBook.id}/`}
                                                className="genre-coral-stack-book-link"
                                                title={`Read our review of ${n.featuredBook.title} narrated by ${n.name}`}
                                            >
                                                <span className="genre-book-link-name">{n.name}</span>
                                                <span className="genre-book-link-sub">
                                                    {n.featuredBook.title} <span aria-hidden="true">&rarr;</span>
                                                </span>
                                            </Link>
                                        )
                                    )}
                                </div>

                                <div style={{ height: '4px' }} />
                            </div>

                            {/* Box 7-8 (2-col wide): Gateway Listen + Audio Mix & Curated Collection */}
                            <div className="narrator-dashboard-card genre-gateway-card">
                                <div className="genre-context-header">
                                    <h2 className="genre-context-title">Gateway Listen</h2>
                                    <span className="genre-context-kicker">
                                        {stats.gatewayBook.series ? stats.gatewayBook.series : 'Where to Start'}
                                    </span>
                                </div>

                                <div className="genre-gateway-body">
                                    <Link
                                        to={`/book/${stats.gatewayBook.slug || stats.gatewayBook.id}/`}
                                        className="genre-gateway-cover-link"
                                        aria-label={`Read review for ${stats.gatewayBook.title}`}
                                    >
                                        <img
                                            src={stats.gatewayBook.coverUrl}
                                            alt={`${stats.gatewayBook.title} audiobook cover`}
                                            width={92}
                                            height={92}
                                            loading="lazy"
                                            decoding="async"
                                            className="genre-gateway-cover"
                                        />
                                    </Link>

                                    <div className="genre-gateway-meta">
                                        <Link
                                            to={`/book/${stats.gatewayBook.slug || stats.gatewayBook.id}/`}
                                            className="genre-gateway-title"
                                        >
                                            {stats.gatewayBook.title}
                                        </Link>

                                        <div className="genre-gateway-specs">
                                            {stats.gatewayBook.author} · {stats.gatewayBook.length}
                                        </div>

                                        <p className="genre-gateway-pitch">{getGatewayPitch(stats.gatewayBook)}</p>
                                    </div>
                                </div>

                                <div className="genre-card-footer">
                                    <span className="genre-footer-item">
                                        <strong>Audio Mix:</strong>
                                        <span>
                                            {stats.soloCount} Solo
                                            {stats.multiVoiceCount > 0 ? ` · ${stats.multiVoiceCount} Multi-Voice` : ''}
                                        </span>
                                    </span>

                                    {stats.matchedCollection && (
                                        <span className="genre-footer-item">
                                            <strong>Curated Collection:</strong>
                                            <Link
                                                to={`/collections/${stats.matchedCollection.slug}/`}
                                                className="genre-collection-link"
                                            >
                                                {stats.matchedCollection.title} &rarr;
                                            </Link>
                                        </span>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </section>
                )}

                {/* DEV-only Genre Atlas / DNA Strip */}
                {import.meta.env.DEV && atlasNode && <GenreDnaStrip node={atlasNode} mode="genre" />}

                {/* 3. Listed Books Section with Interactive Sort & Book-1 Quick Filter */}
                <section id="genre-books" className="genre-books-section">
                    {showDashboardRow1 && (
                        <>
                            <h2 className="genre-books-heading">
                                All TLBC {genreName} Audiobooks
                            </h2>
                            <div className="genre-books-divider" aria-hidden="true" />
                        </>
                    )}

                    {showControlsBar && (
                        <>
                            <div className="genre-controls-bar" role="region" aria-label={`Filter and sort ${genreName} audiobooks`}>
                                <div className="genre-filter-pills" role="group" aria-label="Quick filters">
                                    <button
                                        type="button"
                                        className={`genre-filter-btn${filterMode === 'all' ? ' is-active' : ''}`}
                                        aria-pressed={filterMode === 'all'}
                                        onClick={() => setFilterMode('all')}
                                    >
                                        <span>All Books</span>
                                        <span className="genre-filter-count">({genreBooks.length})</span>
                                    </button>

                                    {hasEntryFilter && (
                                        <button
                                            type="button"
                                            className={`genre-filter-btn${filterMode === 'entry' ? ' is-active' : ''}`}
                                            aria-pressed={filterMode === 'entry'}
                                            onClick={() => setFilterMode('entry')}
                                        >
                                            <span>Book 1s &amp; Standalones</span>
                                            <span className="genre-filter-count">({stats.entryCount})</span>
                                        </button>
                                    )}

                                    {stats.multiVoiceCount > 0 && (
                                        <button
                                            type="button"
                                            className={`genre-filter-btn${filterMode === 'multi-voice' ? ' is-active' : ''}`}
                                            aria-pressed={filterMode === 'multi-voice'}
                                            onClick={() => setFilterMode('multi-voice')}
                                        >
                                            <span>Multi-Voice &amp; Full-Cast</span>
                                            <span className="genre-filter-count">({stats.multiVoiceCount})</span>
                                        </button>
                                    )}
                                </div>

                                <div className="genre-sort-wrap">
                                    <label htmlFor="genre-sort-select" className="genre-sort-label">
                                        Sort by
                                    </label>
                                    <select
                                        id="genre-sort-select"
                                        className="genre-sort-select"
                                        value={sortMode}
                                        onChange={(e) => setSortMode(e.target.value as GenreSortMode)}
                                    >
                                        <option value="longest">Longest First (Max Credit Value)</option>
                                        <option value="shortest">Shortest First (Easiest Entry)</option>
                                        <option value="newest">Newest Published</option>
                                        <option value="oldest">Oldest / Classic First</option>
                                    </select>
                                </div>
                            </div>

                            {filterMode !== 'all' && (
                                <p className="genre-results-status">
                                    Showing {displayedBooks.length} of {genreBooks.length} {genreName} audiobooks
                                </p>
                            )}
                        </>
                    )}

                    <div style={{ textAlign: 'left' }}>
                        {displayedBooks.length > 0 ? (
                            <BookGrid books={displayedBooks} />
                        ) : (
                            <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                                <p style={{ fontFamily: 'var(--font-serif-accent)', fontSize: '1.15rem', color: 'var(--color-brand-forrest)' }}>
                                    No {genreName} audiobooks match that filter yet.
                                </p>
                                <button
                                    type="button"
                                    className="narrator-coral-pill genre-empty-reset"
                                    onClick={() => setFilterMode('all')}
                                >
                                    Show All {genreBooks.length} Books
                                </button>
                            </div>
                        )}
                    </div>

                    <CuratorFaq
                        heading={`${genreName} Audiobook FAQs`}
                        items={metadata?.faqs}
                    />
                </section>
            </div>
        </div>
    );
};
