import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { books, type Book } from '../data/books';
import { collections } from '../data/collections';
import { authorProfiles } from '../data/authorData';
import { BookGrid } from '../components/BookGrid';
import { BookCard } from '../components/BookCard';
import { SEO } from '../components/SEO';
import {
    cleanNarrators,
    getAuthorBySlug,
    getNarratorStats
} from '../utils/creatorUtils';
import { getRoundedHours } from '../utils/formatLength';
import { slugify } from '../utils/slugify';
import {
    buildAmazonAuthorUrl,
    detectAmazonStorefront,
    type AmazonStorefrontDomain
} from '../utils/affiliateLinks';
import { useSetHeaderTheme } from '../context/HeaderContext';
import './AuthorDetail.css';

/**
 * Renders editorial bio text supporting Markdown *italics* and [Label](/url/) links.
 */
function renderEditorialText(text: string): React.ReactNode[] {
    const tokens: React.ReactNode[] = [];
    const regex = /\[([^\]]+)\]\(([^)]+)\)|\*([^*]+)\*/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIndex) {
            tokens.push(text.slice(lastIndex, match.index));
        }
        if (match[1] && match[2]) {
            const label = match[1];
            const url = match[2];
            if (url.startsWith('/')) {
                tokens.push(
                    <Link key={match.index} to={url}>
                        {label}
                    </Link>
                );
            } else {
                tokens.push(
                    <a key={match.index} href={url} target="_blank" rel="noopener noreferrer">
                        {label}
                    </a>
                );
            }
        } else if (match[3]) {
            tokens.push(<em key={match.index}>{match[3]}</em>);
        }
        lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
        tokens.push(text.slice(lastIndex));
    }
    return tokens;
}

/**
 * Computes qualifying top genres (>= 2 books across TLBC catalog) for an author.
 * Breaks count ties by average position in each book's genre array (primary genres first)
 * rather than alphabetically, so defining genres like LitRPG aren't bumped by Action/Adventure.
 */
function getTopQualifyingGenres(authorBooks: Book[], qualifyingGenreSlugs: Set<string>, limit = 4): string[] {
    const stats = new Map<string, { count: number; posSum: number }>();
    for (const b of authorBooks) {
        const list = Array.isArray(b.genre) ? b.genre : [b.genre];
        list.forEach((g, idx) => {
            if (!g) return;
            if (!qualifyingGenreSlugs.has(slugify(g))) return;
            const prev = stats.get(g) || { count: 0, posSum: 0 };
            stats.set(g, { count: prev.count + 1, posSum: prev.posSum + idx });
        });
    }
    return Array.from(stats.entries())
        .sort((a, b) => {
            if (b[1].count !== a[1].count) return b[1].count - a[1].count;
            const avgPosA = a[1].posSum / a[1].count;
            const avgPosB = b[1].posSum / b[1].count;
            if (avgPosA !== avgPosB) return avgPosA - avgPosB;
            return a[0].localeCompare(b[0]);
        })
        .map(([g]) => g)
        .slice(0, limit);
}

/**
 * Extracts a clean 1-sentence editorial hook for the Where to Start gateway card.
 */
function getGatewayPitch(book: Book): string {
    const raw = book.teaser || book.cardOverview || book.curatorNote || '';
    const cleaned = raw
        .replace(/<[^>]*>/g, ' ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[*_`#]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

    if (!cleaned) {
        return `An expansive ${book.length} long-form listen and the ideal entry point into ${book.author}'s world.`;
    }
    if (cleaned.length <= 185) {
        return cleaned;
    }
    const firstSentence = cleaned.match(/^.{45,195}?[.!?](?:\s|$)/);
    if (firstSentence) {
        return firstSentence[0].trim();
    }
    return `${cleaned.slice(0, 175).replace(/\s+\S*$/, '')}…`;
}

/**
 * Selects the best gateway book ("Where to Start") for an author.
 */
function selectGatewayBook(authorBooks: Book[], startHereSlug?: string): Book {
    if (startHereSlug) {
        const explicit = authorBooks.find(b => b.slug === startHereSlug || b.id === startHereSlug);
        if (explicit) return explicit;
    }

    // Prefer the earliest-published entry in the author's primary (most populous) series
    const seriesMap = new Map<string, Book[]>();
    for (const b of authorBooks) {
        if (b.series) {
            const list = seriesMap.get(b.series) || [];
            list.push(b);
            seriesMap.set(b.series, list);
        }
    }

    if (seriesMap.size > 0) {
        const primarySeriesBooks = Array.from(seriesMap.values()).sort((a, b) => {
            if (b.length !== a.length) return b.length - a.length;
            const aHours = a.reduce((s, x) => s + (x.lengthHours || 0), 0);
            const bHours = b.reduce((s, x) => s + (x.lengthHours || 0), 0);
            return bHours - aHours;
        })[0];

        // Prefer Book 1 marker or earliest publication year within the primary series
        const bookOne = primarySeriesBooks.find(b => /\bbook\s*1\b/i.test(b.title));
        if (bookOne) return bookOne;

        const byYear = [...primarySeriesBooks].sort(
            (a, b) => (a.firstPublished || 9999) - (b.firstPublished || 9999)
        );
        if (byYear[0]) return byYear[0];
    }

    // Fallback: longest flagship listen (authorBooks is sorted by lengthHours descending)
    return authorBooks[0];
}

export const AuthorDetail = () => {
    useSetHeaderTheme({
        logoColor: 'var(--color-brand-forrest)',
        textColor: 'var(--color-brand-forrest)',
        hamburgerColor: 'var(--color-brand-forrest)',
        activeLink: '',
        activeLinkBg: 'var(--color-brand-forrest)',
        activeLinkText: 'var(--color-brand-cloud)'
    });

    const { slug } = useParams<{ slug: string }>();
    const heroImageRef = useRef<HTMLImageElement>(null);
    const [amazonDomain] = useState<AmazonStorefrontDomain>(() => detectAmazonStorefront());

    const author = useMemo(() => (slug ? getAuthorBySlug(slug, books, 1) : undefined), [slug]);

    const qualifyingGenreSlugs = useMemo(() => {
        const counts = new Map<string, number>();
        for (const b of books) {
            const list = Array.isArray(b.genre) ? b.genre : [b.genre];
            for (const g of list) {
                if (!g) continue;
                const s = slugify(g);
                counts.set(s, (counts.get(s) || 0) + 1);
            }
        }
        const valid = new Set<string>();
        counts.forEach((count, key) => {
            if (count >= 2) valid.add(key);
        });
        return valid;
    }, []);

    const qualifyingNarratorSlugs = useMemo(() => {
        const stats = getNarratorStats(books);
        return new Set(stats.map(n => n.slug));
    }, []);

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

    // Single-book authors automatically route to their individual book page
    if (author && author.bookCount === 1 && author.books[0]?.slug) {
        return <Navigate to={`/book/${author.books[0].slug}/`} replace />;
    }

    if (!author || author.books.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '8rem 1rem', color: 'var(--color-brand-forrest)' }}>
                <SEO title="Author Not Found" />
                <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '3rem', marginBottom: '1rem' }}>Author Not Found</h2>
                <p style={{ fontFamily: 'var(--font-serif-accent)', fontSize: '1.2rem', marginBottom: '2rem' }}>
                    We only create bespoke hubs for authors with 2 or more long-form audiobooks in our library.
                </p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <Link to="/authors/" style={{ color: 'var(--color-brand-coral)', textDecoration: 'underline' }}>Browse All Authors</Link>
                    <span style={{ opacity: 0.5 }}>•</span>
                    <Link to="/" style={{ color: 'var(--color-brand-coral)', textDecoration: 'underline' }}>Return Home</Link>
                </div>
            </div>
        );
    }

    const profile = authorProfiles[author.slug];
    const roundedTotalHours = Math.floor(author.totalHours);
    const totalDays = Math.max(1, Math.round(roundedTotalHours / 24));
    const weeks = Math.floor(roundedTotalHours / (24 * 7));
    const remDays = Math.max(1, Math.floor((roundedTotalHours % (24 * 7)) / 24));
    const avgHoursPerCredit = Math.round(author.totalHours / Math.max(1, author.bookCount));

    // Publication year span (from firstPublished metadata)
    const formatPubYear = (year: number): string => {
        if (year < 0) return `${Math.abs(year)} BC`;
        if (year < 1000) return `AD ${year}`;
        return String(year);
    };
    const pubYears = author.books
        .map(b => b.firstPublished)
        .filter((y): y is number => typeof y === 'number' && y !== 0);
    const minPubYear = pubYears.length > 0 ? Math.min(...pubYears) : null;
    const maxPubYear = pubYears.length > 0 ? Math.max(...pubYears) : null;
    const pubSpanLabel = minPubYear !== null && maxPubYear !== null
        ? (minPubYear === maxPubYear
            ? `Published ${formatPubYear(minPubYear)}`
            : `Published ${formatPubYear(minPubYear)}–${formatPubYear(maxPubYear)}`)
        : null;

    // Longest audiobook (author.books is sorted by lengthHours descending)
    const longestBook = author.books[0];
    const longestBookHours = getRoundedHours(longestBook.length);

    // Top qualifying genres (Box 4)
    const topGenres = getTopQualifyingGenres(author.books, qualifyingGenreSlugs, 4);

    // Voices of [Author] — aggregate narrators across this author's books
    const narratorCounts = new Map<string, number>();
    let hasFullCast = false;
    for (const b of author.books) {
        const rawNar = b.narrator || '';
        if (/full\s*cast|graphicaudio/i.test(rawNar)) {
            hasFullCast = true;
        }
        const names = cleanNarrators(rawNar);
        for (const name of names) {
            narratorCounts.set(name, (narratorCounts.get(name) || 0) + 1);
        }
    }
    const narratorVoices = Array.from(narratorCounts.entries())
        .map(([name, count]) => {
            const nSlug = slugify(name);
            return {
                name,
                slug: nSlug,
                count,
                isQualifying: qualifyingNarratorSlugs.has(nSlug)
            };
        })
        .sort((a, b) => {
            if (b.count !== a.count) return b.count - a.count;
            if (a.isQualifying !== b.isQualifying) return a.isQualifying ? -1 : 1;
            return a.name.localeCompare(b.name);
        })
        .slice(0, 6);

    // Series summary for Voices card footer
    const seriesCounts = new Map<string, number>();
    for (const b of author.books) {
        if (b.series) {
            seriesCounts.set(b.series, (seriesCounts.get(b.series) || 0) + 1);
        }
    }
    const seriesList = Array.from(seriesCounts.entries()).sort((a, b) => b[1] - a[1]);

    // Gateway listen ("Where to Start")
    const gatewayBook = selectGatewayBook(author.books, profile?.startHereSlug);
    const gatewayPitch = getGatewayPitch(gatewayBook);

    // External Links (Top 3 Action Pills)
    const amazonUrl = profile?.amazonUrl || buildAmazonAuthorUrl(author.name, amazonDomain);
    const referenceUrl = profile?.referenceUrl;
    const referenceLabel = profile?.referenceLabel || `${author.name} Website`;

    // SEO metadata
    const plainEditorialBio = (profile?.editorialBio || '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/\*/g, '');
    const pageTitle = `${author.name} Audiobooks Over 20 Hours`;
    const seoDescription = plainEditorialBio
        ? `${author.name} in long-form audio. ${plainEditorialBio.slice(0, 150)}...`
        : `Discover the best, longest audiobooks by ${author.name}. Explore ${author.bookCount} epic listens totaling over ${roundedTotalHours} hours of immersive storytelling, complete with narration reviews and soundchecks.`;
    const canonicalUrl = `https://thelongbookclub.com/author/${author.slug}/`;

    const scrollToContent = () => {
        const content = document.getElementById('author-content');
        if (content) {
            content.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const scrollToBooks = () => {
        const booksEl = document.getElementById('author-books');
        if (booksEl) {
            booksEl.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const schemaData = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: pageTitle,
        description: seoDescription,
        url: canonicalUrl,
        about: {
            '@type': 'Person',
            name: author.name,
            description: plainEditorialBio || seoDescription,
            ...(topGenres.length > 0 ? { knowsAbout: topGenres } : {}),
            ...(referenceUrl ? { sameAs: [referenceUrl] } : {})
        },
        mainEntity: {
            '@type': 'ItemList',
            numberOfItems: author.bookCount,
            itemListElement: author.books.map((b, index) => ({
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

    return (
        <div className="author-hub-page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <SEO
                title={pageTitle}
                description={seoDescription}
                canonical={canonicalUrl}
                themeColor="#eae8da"
                schema={schemaData}
            />

            {/* Custom Author Hero */}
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
                    {/* Clickable Author Hub Pill */}
                    <Link to="/authors/" className="author-hub-pill">
                        Author Hub
                    </Link>

                    {/* H1 Headline */}
                    <h1 style={{
                        fontFamily: 'var(--font-heading)',
                        fontSize: 'clamp(3rem, 6vw, 4.5rem)',
                        color: 'var(--color-brand-forrest)',
                        marginBottom: '0.75rem',
                        lineHeight: 1.05,
                        fontWeight: 400,
                        opacity: 0.88
                    }}>
                        {author.name}
                    </h1>

                    {/* Divider */}
                    <div style={{
                        width: '50px',
                        height: '1px',
                        backgroundColor: 'var(--color-brand-forrest)',
                        margin: '1.25rem auto 1.5rem auto',
                        opacity: 0.6
                    }} />

                    {/* Intro */}
                    {profile?.editorialBio ? (
                        <p
                            className="author-hero-bio"
                            style={{
                                fontFamily: 'var(--font-serif-accent)',
                                fontSize: 'clamp(1.12rem, 2.1vw, 1.28rem)',
                                color: 'var(--color-brand-forrest)',
                                maxWidth: '720px',
                                margin: '0 auto',
                                lineHeight: 1.62,
                                opacity: 0.95
                            }}
                        >
                            {renderEditorialText(profile.editorialBio)}
                        </p>
                    ) : (
                        <p
                            className="author-hero-bio"
                            style={{
                                fontFamily: 'var(--font-serif-accent)',
                                fontSize: 'clamp(1.15rem, 2.2vw, 1.32rem)',
                                color: 'var(--color-brand-forrest)',
                                maxWidth: '640px',
                                margin: '0 auto',
                                lineHeight: 1.6,
                                opacity: 0.95
                            }}
                        >
                            Every long-listen edition by {author.name} in our collection, curated for expansive storytelling, deep worldbuilding, and maximum credit value.
                        </p>
                    )}

                    {/* Chevron */}
                    <button
                        type="button"
                        onClick={scrollToContent}
                        aria-label={`Scroll to ${author.name} listening dashboard`}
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

            {/* Main Author Dashboard & Books Container */}
            <div className="page-container" id="author-content" style={{ paddingTop: '1.5rem', scrollMarginTop: '6rem', textAlign: 'center' }}>

                {/* 1. Top 3 Coral Action Buttons Row (No Badges on Author Hubs) */}
                <div className="author-actions-row">
                    <button
                        type="button"
                        onClick={scrollToBooks}
                        className="narrator-coral-pill author-action-pill"
                    >
                        <span>
                            All {author.name} Books{' '}
                            <span aria-hidden="true" style={{ fontStyle: 'normal', fontSize: '0.95em' }}>&darr;</span>
                        </span>
                    </button>

                    <a
                        href={amazonUrl}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        className="narrator-coral-pill author-action-pill"
                    >
                        <span>
                            {author.name} on Amazon{' '}
                            <span aria-hidden="true" style={{ fontStyle: 'normal', fontSize: '0.9em' }}>&#8599;</span>
                        </span>
                    </a>

                    {referenceUrl && (
                        <a
                            href={referenceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="narrator-coral-pill author-action-pill"
                        >
                            <span>
                                {referenceLabel}{' '}
                                <span aria-hidden="true" style={{ fontStyle: 'normal', fontSize: '0.9em' }}>&#8599;</span>
                            </span>
                        </a>
                    )}
                </div>

                {/* 2. The 4-Box Author Infographic Dashboard */}
                <section
                    className="narrator-dashboard-grid author-dashboard-grid"
                    aria-label={`${author.name} Audiobook Statistics`}
                >
                    {/* Box 1: Total Hours of Audiobooks */}
                    <div className="narrator-dashboard-card">
                        <h2 style={cardHeaderStyle}>
                            Total Hours<br />of Audiobooks
                        </h2>

                        <div style={circleStyle}>
                            <span style={circleNumberStyle}>{roundedTotalHours}</span>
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
                            {totalDays >= 7 ? (
                                <>
                                    That’s <strong>{totalDays} days</strong><br />
                                    or <strong>{weeks} {weeks === 1 ? 'week' : 'weeks'} and {remDays} {remDays === 1 ? 'day' : 'days'}</strong><br />
                                    of epic listening!
                                </>
                            ) : (
                                <>
                                    That’s <strong>{totalDays} full {totalDays === 1 ? 'day' : 'days'}</strong><br />
                                    (or <strong>{roundedTotalHours} one-hour commutes</strong>)<br />
                                    of epic listening!
                                </>
                            )}
                        </p>
                    </div>

                    {/* Box 2: TLBC Book Count */}
                    <div className="narrator-dashboard-card">
                        <h2 style={cardHeaderStyle}>
                            TLBC<br />Book Count
                        </h2>

                        <div style={circleStyle}>
                            <span style={circleNumberStyle}>{author.bookCount}</span>
                            <span style={circleSubLabelStyle}>Epic Listens</span>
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
                                Averaging <strong>{avgHoursPerCredit} hrs</strong><br />
                                per Audible credit
                            </p>
                            {pubSpanLabel && (
                                <div className="author-stat-subnote">{pubSpanLabel}</div>
                            )}
                        </div>
                    </div>

                    {/* Box 3: Longest Audiobook */}
                    <div className="narrator-dashboard-card">
                        <h2 style={cardHeaderStyle}>
                            Longest<br />Audiobook
                        </h2>

                        <div style={circleStyle}>
                            <span style={circleNumberStyle}>{longestBookHours}</span>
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
                                to={`/book/${longestBook.slug || longestBook.id}/`}
                                style={{
                                    color: 'var(--color-brand-coral)',
                                    fontWeight: 600,
                                    textDecoration: 'underline',
                                    display: 'inline-block'
                                }}
                            >
                                {longestBook.title}
                            </Link>
                        </div>
                    </div>

                    {/* Box 4: Genres Best Known For */}
                    <div className="narrator-dashboard-card">
                        <h2 style={cardHeaderStyle}>
                            Genres Best<br />Known for:
                        </h2>

                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.65rem',
                            width: '100%',
                            margin: 'auto 0',
                            padding: '0.25rem 0.25rem'
                        }}>
                            {topGenres.map((g) => (
                                <Link
                                    key={g}
                                    to={`/genre/${slugify(g)}/`}
                                    className="narrator-coral-pill"
                                    style={{
                                        padding: '0.42rem 0.85rem',
                                        fontSize: '0.95rem',
                                        width: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '0.35rem'
                                    }}
                                >
                                    {g} <span aria-hidden="true" style={{ fontStyle: 'normal', fontSize: '0.95em' }}>&rarr;</span>
                                </Link>
                            ))}
                        </div>

                        <div style={{ height: '4px' }} />
                    </div>
                </section>

                {/* 3. Editorial Companion Strip: Voices of [Author] + Where to Start */}
                <section
                    className={`author-context-strip${narratorVoices.length === 0 && !hasFullCast ? ' is-single' : ''}`}
                    aria-label={`${author.name} Listening Guide`}
                >
                    {(narratorVoices.length > 0 || hasFullCast) && (
                        <div className="author-context-card">
                            <div className="author-context-header">
                                <h2 className="author-context-title">Voices of {author.name}</h2>
                                <span className="author-context-kicker">Audio Collaborators</span>
                            </div>

                            <p className="author-voices-intro">
                                The voice actors who bring {author.name}’s marathon worlds to life on audio:
                            </p>

                            <div className="author-voices-list">
                                {narratorVoices.map(voice =>
                                    voice.isQualifying ? (
                                        <Link
                                            key={voice.slug}
                                            to={`/narrator/${voice.slug}/`}
                                            className="author-voice-link"
                                        >
                                            <span>{voice.name}</span>
                                            {voice.count > 1 && (
                                                <span className="author-voice-count">({voice.count})</span>
                                            )}
                                            <span aria-hidden="true">&rarr;</span>
                                        </Link>
                                    ) : (
                                        <span key={voice.slug} className="author-voice-tag">
                                            <span>{voice.name}</span>
                                            {voice.count > 1 && (
                                                <span className="author-voice-count">({voice.count})</span>
                                            )}
                                        </span>
                                    )
                                )}
                                {hasFullCast && (
                                    <span className="author-voice-tag">Full-Cast Ensemble</span>
                                )}
                            </div>

                            {seriesList.length > 0 && (
                                <div className="author-series-line">
                                    <strong>Series on TLBC:</strong>{' '}
                                    {seriesList
                                        .slice(0, 4)
                                        .map(([sName, count]) => `${sName} (${count})`)
                                        .join(' · ')}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Right Card: Where to Start Gateway Listen */}
                    <div className="author-context-card">
                        <div className="author-context-header">
                            <h2 className="author-context-title">Where to Start</h2>
                            <span className="author-context-kicker">
                                {gatewayBook.series ? `${gatewayBook.series}` : 'Gateway Listen'}
                            </span>
                        </div>

                        <div className="author-gateway-body">
                            <Link
                                to={`/book/${gatewayBook.slug || gatewayBook.id}/`}
                                className="author-gateway-cover-link"
                                aria-label={`Read review for ${gatewayBook.title}`}
                            >
                                <img
                                    src={gatewayBook.coverUrl}
                                    alt={`${gatewayBook.title} audiobook cover`}
                                    width={82}
                                    height={82}
                                    loading="lazy"
                                    decoding="async"
                                    className="author-gateway-cover"
                                />
                            </Link>

                            <div className="author-gateway-meta">
                                <Link
                                    to={`/book/${gatewayBook.slug || gatewayBook.id}/`}
                                    className="author-gateway-title"
                                >
                                    {gatewayBook.title}
                                </Link>

                                <div className="author-gateway-specs">
                                    {gatewayBook.length}
                                    {gatewayBook.narrator ? ` · Narrated by ${gatewayBook.narrator}` : ''}
                                </div>

                                <p className="author-gateway-pitch">{gatewayPitch}</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 4. Listed Books Section */}
                <section id="author-books" className="author-books-section">
                    <h2 className="author-books-heading">
                        All TLBC {author.name} Audiobooks
                    </h2>
                    <div className="author-books-divider" aria-hidden="true" />

                    <div style={{ textAlign: 'left' }}>
                        <BookGrid books={author.books} />
                    </div>
                </section>

                {/* 5. If You Like [Author], You Might Enjoy... */}
                {(() => {
                    const authorBookIds = new Set(author.books.map(b => b.id));

                    const manualCollection = profile?.relatedCollectionSlugs?.[0]
                        ? collections.find(c => c.slug === profile.relatedCollectionSlugs![0])
                        : undefined;

                    const fallbackCollection = !manualCollection
                        ? collections.find(c => c.bookIds.some(id => authorBookIds.has(id)))
                        : undefined;

                    const relatedCollection = manualCollection || fallbackCollection;

                    let recommendedBooks = profile?.recommendedBookIds
                        ? profile.recommendedBookIds.map(id => books.find(b => b.id === id)).filter((b): b is typeof books[0] => Boolean(b))
                        : [];

                    if (recommendedBooks.length === 0) {
                        const authorGenres = new Set(author.books.flatMap(b => Array.isArray(b.genre) ? b.genre : [b.genre]));

                        recommendedBooks = books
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

                    if (!relatedCollection && displayRecBooks.length === 0) return null;

                    return (
                        <div style={{ marginTop: '5rem', borderTop: '1px solid rgba(0,0,0,0.1)', paddingTop: '4rem' }}>
                            <h3 style={{
                                fontFamily: 'var(--font-serif-accent)',
                                fontSize: '2rem',
                                color: 'var(--color-brand-forrest)',
                                marginBottom: '2rem',
                                textAlign: 'left'
                            }}>
                                If You Enjoy {author.name}, You Might Also Like
                            </h3>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                                gap: '2rem'
                            }}>
                                {/* Recommended Collection Card */}
                                {relatedCollection && (
                                    <Link
                                        to={`/collections/${relatedCollection.slug}/`}
                                        style={{
                                            textDecoration: 'none',
                                            color: 'inherit',
                                            display: 'block'
                                        }}
                                    >
                                        <div style={{
                                            transition: 'transform 0.3s ease',
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            borderRadius: '0',
                                            overflow: 'hidden'
                                        }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.transform = 'translateY(-5px)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.transform = 'translateY(0)';
                                            }}
                                        >
                                            {relatedCollection.topGraphic ? (
                                                <img
                                                    src={relatedCollection.topGraphic}
                                                    alt={relatedCollection.title}
                                                    style={{ width: '100%', display: 'block' }}
                                                />
                                            ) : (
                                                <div style={{ height: '150px', background: '#ccc' }}></div>
                                            )}

                                            <div style={{
                                                backgroundColor: '#f2f1e7',
                                                padding: '1.5rem',
                                                flex: 1,
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                                textAlign: 'center'
                                            }}>
                                                <h3 style={{
                                                    fontSize: '1.5rem',
                                                    marginBottom: '0.5rem',
                                                    fontFamily: 'var(--font-serif-accent)',
                                                    color: 'var(--color-brand-forrest)',
                                                    fontWeight: 400,
                                                    lineHeight: 1.2
                                                }}>
                                                    {relatedCollection.title}
                                                </h3>

                                                <div style={{
                                                    width: '40px',
                                                    height: '2px',
                                                    backgroundColor: 'var(--color-brand-forrest)',
                                                    margin: '1rem 0',
                                                    opacity: 0.6
                                                }}></div>

                                                <p style={{
                                                    fontSize: '0.9rem',
                                                    color: 'var(--color-text-muted)',
                                                    marginBottom: '1.5rem',
                                                    lineHeight: '1.5',
                                                    fontFamily: 'var(--font-body)',
                                                    flex: 1
                                                }}>
                                                    {relatedCollection.description}
                                                </p>

                                                <div style={{
                                                    backgroundColor: 'var(--color-brand-coral)',
                                                    color: 'white',
                                                    padding: '0.75rem 2rem',
                                                    borderRadius: '50px',
                                                    fontSize: '1rem',
                                                    fontWeight: 400,
                                                    fontFamily: 'var(--font-serif-accent)',
                                                    marginTop: 'auto'
                                                }}>
                                                    View Collection <span style={{ fontSize: '1.1em', lineHeight: 1, fontFamily: 'var(--font-body)' }}>&rarr;</span>
                                                </div>
                                            </div>

                                            <img
                                                src="/assets/Collections-Cards-Gfx/collectionsCard_bottom-Curve.svg"
                                                alt=""
                                                style={{
                                                    width: '100%',
                                                    display: 'block',
                                                    marginTop: '-1px'
                                                }}
                                            />
                                        </div>
                                    </Link>
                                )}

                                {/* Recommended Books */}
                                {displayRecBooks.map(b => (
                                    <BookCard key={b!.id} book={b!} />
                                ))}
                            </div>
                        </div>
                    );
                })()}
            </div>
        </div>
    );
};
