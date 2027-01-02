import { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaInstagram, FaTiktok, FaYoutube } from 'react-icons/fa6';

import { StickyHeader } from './StickyHeader';
import { SearchModal } from './SearchModal';
import { useHeaderContext } from '../context/HeaderContext';
import { collections } from '../data/collections';
import { books } from '../data/books';

export const Header = () => {
    const { pathname, search } = useLocation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const { theme } = useHeaderContext();

    // Dynamically calculate live counts for directory subheadings
    const { totalCollections, totalBooksRounded, totalNarrators, totalAuthors } = useMemo(() => {
        const collCount = collections.length;
        const roundedBooks = `${Math.floor(books.length / 50) * 50}+`;
        const authors = new Set<string>();
        const narrators = new Set<string>();

        books.forEach(b => {
            if (b.author) {
                b.author.split(/,|&| and /i).forEach(a => {
                    const clean = a.trim();
                    if (clean) authors.add(clean);
                });
            }
            if (b.narrator) {
                b.narrator.replace(/\((UK|US|Unabridged|GraphicAudio|Anniversary[^\)]*)\)/gi, '')
                          .split(/,|\/| and |&/i).forEach(n => {
                    const clean = n.trim().replace(/^Full Cast$/i, '').replace(/^[,\s]+|[,\s]+$/g, '');
                    const cleanLower = clean.toLowerCase();
                    if (
                        clean.length > 2 &&
                        !cleanLower.includes('full cast') &&
                        !cleanLower.includes('graphicaudio') &&
                        cleanLower !== 'tba' &&
                        cleanLower !== 'tbd' &&
                        !cleanLower.includes('to be announced') &&
                        !cleanLower.includes('to be confirmed')
                    ) {
                        narrators.add(clean);
                    }
                });
            }
        });

        return {
            totalCollections: collCount,
            totalBooksRounded: roundedBooks,
            totalNarrators: narrators.size || 177,
            totalAuthors: authors.size || 166
        };
    }, []);

    // Close menu and search on route or query param change
    useEffect(() => {
        if (isMenuOpen) setIsMenuOpen(false);
        if (isSearchOpen) setIsSearchOpen(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname, search]);

    // Global Cmd+K / Ctrl+K keyboard shortcut to open site search
    useEffect(() => {
        const handleGlobalShortcut = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setIsMenuOpen(false);
                setIsSearchOpen(prev => !prev);
            }
        };
        window.addEventListener('keydown', handleGlobalShortcut);
        return () => window.removeEventListener('keydown', handleGlobalShortcut);
    }, []);

    // Prevent scrolling when menu is open
    useEffect(() => {
        if (isMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [isMenuOpen]);

    // Determine if we are on a page with a Hero section (Home or Collections)
    // NOTE: This logic might be redundant if we use the Context correctly on all pages,
    // but for now we keep the layout logic simple. All pages get the new header structure.

    return (
        <>
            <StickyHeader
                onMenuOpen={() => setIsMenuOpen(true)}
                onSearchOpen={() => setIsSearchOpen(true)}
            />
            <SearchModal
                isOpen={isSearchOpen}
                onClose={() => setIsSearchOpen(false)}
            />

            {/* Static "Chameleon" Header */}
            <header style={{
                padding: 'clamp(2rem, 3vw, 2.5rem) clamp(2rem, 6vw, 3.5rem)', // Increased padding (Top/Bottom, Left/Right)
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                zIndex: 1000,
                display: 'flex', // Default to Flex for Mobile
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: 'transparent',
                pointerEvents: 'none' // Allow clicks to pass through empty space
            }} className="site-header">
                {/* 1. LEFT: Logo */}
                <Link to="/" className="nav-interactive" style={{ display: 'block', visibility: pathname === '/' ? 'hidden' : 'visible', justifySelf: 'start', pointerEvents: pathname === '/' ? 'none' : 'auto' }}>
                    <div className="header-logo" style={{
                        width: '140px', // Mobile Size (Significantly Larger)
                        height: '78px',
                        backgroundColor: isMenuOpen ? 'var(--color-brand-coral)' : theme.logoColor,
                        transition: 'background-color 0.3s ease',
                        maskImage: 'url(/assets/lbc-logo-stack-v2.svg)',
                        maskSize: 'contain',
                        maskRepeat: 'no-repeat',
                        maskPosition: 'left center',
                        WebkitMaskImage: 'url(/assets/lbc-logo-stack-v2.svg)',
                        WebkitMaskSize: 'contain',
                        WebkitMaskRepeat: 'no-repeat',
                        WebkitMaskPosition: 'left center',
                    }} />
                </Link>

                {/* 2. CENTER: Navigation Links (Desktop Only) */}
                <nav className="desktop-nav" aria-label="Primary" style={{
                    justifySelf: 'center',
                    display: 'none', // Hidden by default (mobile), shown via media query
                    gap: 'clamp(0.25rem, 0.7vw, 0.65rem)',
                    alignItems: 'center',
                    pointerEvents: isMenuOpen ? 'none' : 'auto', // Disable clicks when menu open
                    opacity: isMenuOpen ? 0 : 1, // Hide when menu open
                    transition: 'opacity 0.3s ease'
                }}>
                    {[
                        { id: 'finder', label: 'Long Book Finder', path: '/long-book-finder/' },
                        { id: 'collections', label: 'Collections', path: '/collections/' },
                        { id: 'narrators', label: 'Narrators', path: '/narrators/' },
                        { id: 'journal', label: 'Journal', path: '/journal/' },
                        { id: 'ledger', label: 'Ledger', path: '/ledger/' }
                    ].map(link => {
                        const isActive = theme.activeLink === link.id;
                        return (
                            <Link
                                key={link.id}
                                to={link.path}
                                className="nav-text-hover"
                                aria-current={isActive ? 'page' : undefined}
                                style={{
                                    fontFamily: 'Lora, serif',
                                    fontSize: 'clamp(1rem, 1.15vw, 1.2rem)',
                                    color: isActive ? theme.activeLinkText : theme.textColor,
                                    textDecoration: 'none',
                                    padding: '0.45rem clamp(0.75rem, 1.1vw, 1.15rem)',
                                    borderRadius: '50px', // Lozenge shape
                                    backgroundColor: isActive ? theme.activeLinkBg : 'transparent',
                                    transition: 'background-color 0.3s ease, color 0.3s ease',
                                    fontWeight: isActive ? 600 : 400,
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                </nav>

                <style>{`
                    @media (min-width: 960px) {
                        .site-header {
                            display: grid !important;
                            grid-template-columns: 1fr auto 1fr !important;
                            justify-content: unset !important;
                        }
                        .header-logo {
                            width: 180px !important; // Desktop Size (Bolder)
                            height: 100px !important;
                        }
                        .desktop-nav {
                            display: flex !important;
                        }
                    }
                `}</style>


                {/* 3. RIGHT: Search & Hamburger Menu */}
                <div
                    style={{
                        justifySelf: 'end',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'clamp(0.25rem, 0.8vw, 0.65rem)',
                        pointerEvents: isMenuOpen ? 'none' : 'auto',
                        opacity: isMenuOpen ? 0 : 1,
                        transition: 'opacity 0.3s ease'
                    }}
                >
                    <button
                        type="button"
                        onClick={() => setIsSearchOpen(true)}
                        className="nav-interactive"
                        style={{
                            background: 'none',
                            border: 'none',
                            color: theme.hamburgerColor,
                            cursor: 'pointer',
                            padding: '0.5rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            touchAction: 'manipulation',
                            WebkitTapHighlightColor: 'transparent'
                        }}
                        aria-label="Search site"
                        title="Search (⌘K)"
                    >
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                            <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="3.3" />
                            <path d="M20 20L15.4 15.4" stroke="currentColor" strokeWidth="3.4" strokeLinecap="square" />
                        </svg>
                    </button>

                    <button
                        type="button"
                        onClick={() => setIsMenuOpen(true)}
                        className="nav-interactive"
                        style={{
                            background: 'none',
                            border: 'none',
                            color: theme.hamburgerColor,
                            cursor: 'pointer',
                            padding: '0.5rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            touchAction: 'manipulation',
                            WebkitTapHighlightColor: 'transparent'
                        }}
                        aria-label="Open Menu"
                    >
                        {/* Sage Hamburger (Sharp Corners) - Size 32 (smaller for nav) */}
                        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                            <path d="M3 4H21" stroke="currentColor" strokeWidth="3" strokeLinecap="square" />
                            <path d="M3 12H21" stroke="currentColor" strokeWidth="3" strokeLinecap="square" />
                            <path d="M3 20H21" stroke="currentColor" strokeWidth="3" strokeLinecap="square" />
                        </svg>
                    </button>
                </div>
            </header>

            {/* Full Screen Overlay - Page Turn Effect */}
            <div
                className="menu-takeover-overlay"
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100dvh',
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    colorScheme: 'dark',
                    backgroundColor: 'color-mix(in oklab, var(--color-brand-slate), black 20%)',
                    color: 'var(--color-brand-coral-light)',
                    zIndex: 100000,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: ' safe center',
                    alignItems: 'center',
                    transformOrigin: 'right center',
                    transform: isMenuOpen ? 'perspective(2000px) rotateY(0deg)' : 'perspective(2000px) rotateY(90deg)',
                    opacity: isMenuOpen ? 1 : 0,
                    visibility: isMenuOpen ? 'visible' : 'hidden',
                    transition: 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.6s ease, visibility 0.6s',
                    boxShadow: isMenuOpen ? 'inset -20px 0 50px rgba(0,0,0,0.3)' : 'none',
                }}
            >
                <button
                    onClick={() => setIsMenuOpen(false)}
                    style={{
                        position: 'fixed',
                        top: 'clamp(1.25rem, 3dvh, 2rem)',
                        right: 'clamp(1.5rem, 5vw, 3rem)',
                        background: 'none',
                        border: 'none',
                        color: 'var(--color-brand-coral)', // Updated to Coral
                        cursor: 'pointer',
                        padding: '0.5rem',
                        zIndex: 10,
                        touchAction: 'manipulation',
                        WebkitTapHighlightColor: 'transparent'
                    }}
                    aria-label="Close Menu"
                >
                    {/* Sage Close Icon (Sharp Corners) - Size 40 - Stroke 4 */}
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M18 6L6 18" stroke="currentColor" strokeWidth="4" strokeLinecap="square" />
                        <path d="M6 6L18 18" stroke="currentColor" strokeWidth="4" strokeLinecap="square" />
                    </svg>
                </button>

                {/* 3-Column Literary Editorial Index Takeover */}
                <div
                    className="menu-overlay-container"
                    style={{
                        width: '100%',
                        maxWidth: '1240px',
                        margin: 'auto',
                        padding: 'clamp(1.75rem, 4dvh, 4rem) clamp(1.5rem, 5vw, 3.5rem) clamp(1.5rem, 3dvh, 2.75rem) clamp(1.5rem, 5vw, 3.5rem)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        boxSizing: 'border-box'
                    }}
                >
                    {/* Top Centered Brand Block */}
                    <div
                        className="menu-brand-block"
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            textAlign: 'center',
                            marginBottom: 'clamp(1.25rem, 3dvh, 2.5rem)'
                        }}
                    >
                        <Link
                            to="/"
                            onClick={() => setIsMenuOpen(false)}
                            style={{
                                display: 'inline-block',
                                textDecoration: 'none',
                                marginBottom: 'clamp(1.25rem, 3.8dvh, 3.75rem)',
                                transition: 'transform 0.25s ease'
                            }}
                            className="menu-logo-link"
                        >
                            <img
                                src="/assets/lbc-logo-stack-coral.svg"
                                alt="The Long Book Club"
                                className="menu-logo-img"
                                style={{
                                    width: 'clamp(185px, 16vw, 220px)',
                                    height: 'auto',
                                    display: 'block',
                                    margin: '0 auto'
                                }}
                            />
                        </Link>
                        <div
                            className="menu-tagline"
                            style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: 'clamp(0.68rem, 0.8vw, 0.75rem)',
                                fontWeight: 700,
                                letterSpacing: '0.16em',
                                textTransform: 'uppercase',
                                color: 'var(--color-brand-coral)',
                                opacity: 0.9,
                                marginBottom: 'clamp(1.5rem, 2.5vw, 2.25rem)'
                            }}
                        >
                            THE LONG BOOK CLUB DIRECTORY • CURATED LONG-FORM AUDIOBOOK IMMERSION
                        </div>
                        <div style={{
                            width: '100%',
                            height: '1px',
                            backgroundColor: 'var(--color-brand-coral)',
                            opacity: 0.25
                        }} />
                    </div>

                    {/* 3-Column Content Grid */}
                    <div className="menu-columns-grid" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                        gap: 'clamp(2rem, 3.5vw, 3.5rem)',
                        alignItems: 'start',
                        textAlign: 'left'
                    }}>
                        {/* COLUMN 1: CURATED COLLECTIONS */}
                        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                            <div style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '0.72rem',
                                fontWeight: 800,
                                letterSpacing: '0.15em',
                                textTransform: 'uppercase',
                                color: 'var(--color-brand-coral)',
                                marginBottom: '0.85rem'
                            }}>
                                01 / Curated Sagas
                            </div>
                            <Link
                                to="/collections/"
                                onClick={() => setIsMenuOpen(false)}
                                className="menu-primary-link"
                                style={{
                                    fontFamily: 'var(--font-serif-accent)',
                                    fontStyle: 'italic',
                                    fontWeight: 400,
                                    fontSize: 'clamp(2.7rem, 3.1vw, 3.6rem)', // 15% bigger
                                    color: 'var(--color-brand-coral)',
                                    textDecoration: 'none',
                                    lineHeight: 0.96,
                                    letterSpacing: '-0.035em',
                                    display: 'inline-block',
                                    transition: 'color 0.25s ease, transform 0.25s ease'
                                }}
                            >
                                <span>Curated<br />Collections</span>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: '-1px', marginLeft: '0.45rem', opacity: 0.8, transition: 'transform 0.2s ease, opacity 0.2s ease' }}>
                                    <line x1="4" y1="12" x2="20" y2="12" />
                                    <polyline points="14 6 20 12 14 18" />
                                </svg>
                            </Link>
                            <span style={{
                                fontFamily: 'var(--font-serif-accent)',
                                fontStyle: 'italic',
                                fontWeight: 400,
                                fontSize: '0.82rem',
                                color: 'var(--color-brand-coral)',
                                opacity: 0.85,
                                marginTop: '0.95rem', // More space under heading
                                display: 'block'
                            }}>
                                {totalCollections} Collections of compelling curated themes
                            </span>
                            <div style={{ width: '100%', height: '1px', backgroundColor: 'var(--color-brand-coral)', opacity: 0.25, marginTop: '1.25rem', marginBottom: '1.25rem' }} />

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                {(() => {
                                    const formatMenuCollectionLabel = (title: string) => {
                                        const cleaned = title
                                            .replace(/\s*:\s*.*$/, '')
                                            .replace(/\s+[—–]\s+.*$/, '')
                                            .replace(/^The\s+/i, '')
                                            .replace(/^Best\s+Long\s+(?!Audiobooks\s+of\b)/i, '')
                                            .trim();
                                        // Only strip trailing "Audiobooks" when 2+ words precede it (so "Winter Audiobooks" stays intact)
                                        const withoutTrailing = cleaned.replace(/^(\S+\s+\S.*?)\s+Audiobooks?$/i, '$1');
                                        return withoutTrailing.trim().toUpperCase();
                                    };

                                    const newestThree = collections.slice(0, 3).map(c => ({
                                        label: formatMenuCollectionLabel(c.cardTitle || c.title),
                                        path: `/collections/${c.slug}/`,
                                        slug: c.slug,
                                    }));
                                    const newestSlugs = new Set(newestThree.map(c => c.slug));
                                    const evergreenPillars = [
                                        { label: 'EPIC ROMANTASY LONG LISTENS', path: '/collections/romantasy/', slug: 'romantasy' },
                                        { label: 'GRIMDARK & MORAL AMBIGUITY', path: '/collections/grimdark-fantasy/', slug: 'grimdark-fantasy' },
                                        { label: 'CINEMATIC FULL-CAST AUDIO', path: '/collections/graphic-audio/', slug: 'graphic-audio' },
                                        { label: 'THE LONGEST EVER (60+ HOURS)', path: '/collections/longest-ever/', slug: 'longest-ever' },
                                    ].filter(item => !newestSlugs.has(item.slug));

                                    return [
                                        { label: `EXPLORE ALL ${totalCollections} COLLECTIONS →`, path: '/collections/' },
                                        ...newestThree,
                                        ...evergreenPillars,
                                    ];
                                })().map(item => (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        onClick={() => setIsMenuOpen(false)}
                                        className="menu-sub-link"
                                        style={{
                                            fontFamily: 'Inter, sans-serif',
                                            fontWeight: 700,
                                            fontSize: '0.78rem',
                                            letterSpacing: '0.08em',
                                            textTransform: 'uppercase',
                                            color: 'var(--color-brand-coral)',
                                            textDecoration: 'none',
                                            transition: 'color 0.2s ease, transform 0.2s ease',
                                            lineHeight: 1.4,
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.55rem',
                                            minWidth: 0
                                        }}
                                    >
                                        <span className="menu-bullet" style={{ color: 'var(--color-brand-coral)', fontSize: '0.85rem', flexShrink: 0, opacity: 0.9, transition: 'color 0.2s ease, opacity 0.2s ease' }}>•</span>
                                        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>{item.label}</span>
                                    </Link>
                                ))}
                            </div>

                            {/* The Long Book Ledger */}
                            <div style={{ width: '100%', height: '1px', backgroundColor: 'var(--color-brand-coral)', opacity: 0.25, marginTop: '1.5rem', marginBottom: '1.25rem' }} />
                            <div>
                                <Link
                                    to="/ledger/"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="menu-primary-link"
                                    style={{
                                        fontFamily: 'var(--font-serif-accent)',
                                        fontStyle: 'italic',
                                        fontWeight: 400,
                                        fontSize: 'clamp(1.65rem, 1.85vw, 2.05rem)',
                                        color: 'var(--color-brand-coral)',
                                        textDecoration: 'none',
                                        lineHeight: 1.1,
                                        letterSpacing: '-0.035em',
                                        display: 'inline-block',
                                        transition: 'color 0.25s ease, transform 0.25s ease'
                                    }}
                                >
                                    <span>The Ledger</span>
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'inline-block', verticalAlign: '-1px', marginLeft: '0.45rem', opacity: 0.8, transition: 'transform 0.2s ease, opacity 0.2s ease' }}>
                                        <line x1="4" y1="12" x2="20" y2="12" />
                                        <polyline points="14 6 20 12 14 18" />
                                    </svg>
                                </Link>
                                <span style={{
                                    fontFamily: 'var(--font-serif-accent)',
                                    fontStyle: 'italic',
                                    fontWeight: 400,
                                    fontSize: '0.82rem',
                                    color: 'var(--color-brand-coral)',
                                    opacity: 0.85,
                                    marginTop: '0.35rem',
                                    display: 'block'
                                }}>
                                    Curated audiobook news, adaptations &amp; offers
                                </span>
                            </div>

                            {/* The Genre Atlas (Dev Preview Only until UI redesign completes) */}
                            {import.meta.env.DEV && (
                            <>
                            <div style={{ width: '100%', height: '1px', backgroundColor: 'var(--color-brand-coral)', opacity: 0.25, marginTop: '1.5rem', marginBottom: '1.25rem' }} />
                            <div>
                                <Link
                                    to="/genre-atlas/"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="menu-primary-link"
                                    style={{
                                        fontFamily: 'var(--font-serif-accent)',
                                        fontStyle: 'italic',
                                        fontWeight: 400,
                                        fontSize: 'clamp(1.65rem, 1.85vw, 2.05rem)',
                                        color: 'var(--color-brand-coral)',
                                        textDecoration: 'none',
                                        lineHeight: 1.1,
                                        letterSpacing: '-0.035em',
                                        display: 'inline-block',
                                        transition: 'color 0.25s ease, transform 0.25s ease'
                                    }}
                                >
                                    <span>The Genre Atlas</span>
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: '-1px', marginLeft: '0.45rem', opacity: 0.8, transition: 'transform 0.2s ease, opacity 0.2s ease' }}>
                                        <line x1="4" y1="12" x2="20" y2="12" />
                                        <polyline points="14 6 20 12 14 18" />
                                    </svg>
                                </Link>
                                <span style={{
                                    fontFamily: 'var(--font-serif-accent)',
                                    fontStyle: 'italic',
                                    fontWeight: 400,
                                    fontSize: '0.82rem',
                                    color: 'var(--color-brand-coral)',
                                    opacity: 0.85,
                                    marginTop: '0.35rem',
                                    display: 'block'
                                }}>
                                    Interactive family tree of 32 subgenres &amp; literary DNA
                                </span>
                            </div>
                            </>
                            )}
                        </div>

                        {/* COLUMN 2: LIBRARY & SUBGENRES */}
                        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                            <div style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '0.72rem',
                                fontWeight: 800,
                                letterSpacing: '0.15em',
                                textTransform: 'uppercase',
                                color: 'var(--color-brand-coral)',
                                marginBottom: '0.85rem'
                            }}>
                                02 / Library & Niches
                            </div>
                            <Link
                                to="/long-book-finder/"
                                onClick={() => setIsMenuOpen(false)}
                                className="menu-primary-link"
                                style={{
                                    fontFamily: 'var(--font-serif-accent)',
                                    fontStyle: 'italic',
                                    fontWeight: 400,
                                    fontSize: 'clamp(2.7rem, 3.1vw, 3.6rem)', // 15% bigger
                                    color: 'var(--color-brand-coral)',
                                    textDecoration: 'none',
                                    lineHeight: 0.96,
                                    letterSpacing: '-0.035em',
                                    display: 'inline-block',
                                    transition: 'color 0.25s ease, transform 0.25s ease'
                                }}
                            >
                                <span>Long Book<br />Finder</span>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: '-1px', marginLeft: '0.45rem', opacity: 0.8, transition: 'transform 0.2s ease, opacity 0.2s ease' }}>
                                    <line x1="4" y1="12" x2="20" y2="12" />
                                    <polyline points="14 6 20 12 14 18" />
                                </svg>
                            </Link>
                            <span style={{
                                fontFamily: 'var(--font-serif-accent)',
                                fontStyle: 'italic',
                                fontWeight: 400,
                                fontSize: '0.82rem',
                                color: 'var(--color-brand-coral)',
                                opacity: 0.85,
                                marginTop: '0.95rem', // More space under heading
                                display: 'block'
                            }}>
                                Filter {totalBooksRounded} audiobooks by hours & tags
                            </span>
                            <div style={{ width: '100%', height: '1px', backgroundColor: 'var(--color-brand-coral)', opacity: 0.25, marginTop: '1.25rem', marginBottom: '1.25rem' }} />

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                {[
                                    { label: 'THE LONG BOOK FINDER TOOL HOME', path: '/long-book-finder/' },
                                    { label: 'PROGRESSION FANTASY & LITRPG', path: '/genre/progression-fantasy/' },
                                    { label: 'COZY FANTASY & SLICE-OF-LIFE', path: '/genre/cozy-fantasy/' },
                                    { label: 'SPACE OPERA & GALACTIC EMPIRE', path: '/genre/space-opera/' },
                                    { label: 'DARK ACADEMIA & COLLEGIATE GOTHIC', path: '/genre/dark-academia/' },
                                    { label: 'NORDIC NOIR & SCANDI PROCEDURALS', path: '/genre/nordic-noir/' },
                                    { label: 'HISTORICAL FICTION EPICS', path: '/genre/historical-fiction/' }
                                ].map(item => (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        onClick={() => setIsMenuOpen(false)}
                                        className="menu-sub-link"
                                        style={{
                                            fontFamily: 'Inter, sans-serif',
                                            fontWeight: 700,
                                            fontSize: '0.78rem',
                                            letterSpacing: '0.08em',
                                            textTransform: 'uppercase',
                                            color: 'var(--color-brand-coral)',
                                            textDecoration: 'none',
                                            transition: 'color 0.2s ease, transform 0.2s ease',
                                            lineHeight: 1.4,
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.55rem'
                                        }}
                                    >
                                        <span className="menu-bullet" style={{ color: 'var(--color-brand-coral)', fontSize: '0.85rem', flexShrink: 0, opacity: 0.9, transition: 'color 0.2s ease, opacity 0.2s ease' }}>•</span>
                                        <span>{item.label}</span>
                                    </Link>
                                ))}
                            </div>

                            {/* The Journal */}
                            <div style={{ width: '100%', height: '1px', backgroundColor: 'var(--color-brand-coral)', opacity: 0.25, marginTop: '1.5rem', marginBottom: '1.25rem' }} />
                            <div>
                                <Link
                                    to="/journal/"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="menu-primary-link"
                                    style={{
                                        fontFamily: 'var(--font-serif-accent)',
                                        fontStyle: 'italic',
                                        fontWeight: 400,
                                        fontSize: 'clamp(1.65rem, 1.85vw, 2.05rem)',
                                        color: 'var(--color-brand-coral)',
                                        textDecoration: 'none',
                                        lineHeight: 1.1,
                                        letterSpacing: '-0.035em',
                                        display: 'inline-block',
                                        transition: 'color 0.25s ease, transform 0.25s ease'
                                    }}
                                >
                                    <span>The Journal</span>
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: '-1px', marginLeft: '0.45rem', opacity: 0.8, transition: 'transform 0.2s ease, opacity 0.2s ease' }}>
                                        <line x1="4" y1="12" x2="20" y2="12" />
                                        <polyline points="14 6 20 12 14 18" />
                                    </svg>
                                </Link>
                                <span style={{
                                    fontFamily: 'var(--font-serif-accent)',
                                    fontStyle: 'italic',
                                    fontWeight: 400,
                                    fontSize: '0.82rem',
                                    color: 'var(--color-brand-coral)',
                                    opacity: 0.85,
                                    marginTop: '0.35rem',
                                    display: 'block'
                                }}>
                                    Deep-dive essays, guides & listening stamina
                                </span>
                            </div>
                        </div>

                        {/* COLUMN 3: THE CREATORS */}
                        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                            <div style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '0.72rem',
                                fontWeight: 800,
                                letterSpacing: '0.15em',
                                textTransform: 'uppercase',
                                color: 'var(--color-brand-coral)',
                                marginBottom: '0.85rem'
                            }}>
                                03 / The Creators
                            </div>
                            <Link
                                to="/narrators/"
                                onClick={() => setIsMenuOpen(false)}
                                className="menu-primary-link"
                                style={{
                                    fontFamily: 'var(--font-serif-accent)',
                                    fontStyle: 'italic',
                                    fontWeight: 400,
                                    fontSize: 'clamp(2.7rem, 3.1vw, 3.6rem)', // 15% bigger
                                    color: 'var(--color-brand-coral)',
                                    textDecoration: 'none',
                                    lineHeight: 0.96,
                                    letterSpacing: '-0.035em',
                                    display: 'inline-block',
                                    transition: 'color 0.25s ease, transform 0.25s ease'
                                }}
                            >
                                <span>Narrators<br />Hub</span>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: '-1px', marginLeft: '0.45rem', opacity: 0.8, transition: 'transform 0.2s ease, opacity 0.2s ease' }}>
                                    <line x1="4" y1="12" x2="20" y2="12" />
                                    <polyline points="14 6 20 12 14 18" />
                                </svg>
                            </Link>
                            <span style={{
                                fontFamily: 'var(--font-serif-accent)',
                                fontStyle: 'italic',
                                fontWeight: 400,
                                fontSize: '0.82rem',
                                color: 'var(--color-brand-coral)',
                                opacity: 0.85,
                                marginTop: '0.95rem', // More space under heading
                                display: 'block'
                            }}>
                                {totalNarrators} voice talents & verified Soundchecks
                            </span>
                            <div style={{ width: '100%', height: '1px', backgroundColor: 'var(--color-brand-coral)', opacity: 0.25, marginTop: '1.25rem', marginBottom: '1.25rem' }} />

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                {[
                                    { label: '100+ HOUR HALL OF FAME LEADERBOARD', path: '/narrators/leaderboard/' },
                                    { label: 'CHARACTER CHAMELEON PERFORMERS', path: '/narrator-styles/character-chameleon/' },
                                    { label: 'HISTORICAL GRAVITAS & AUTHORITY', path: '/narrator-styles/historical-gravitas/' },
                                    { label: 'FIRESIDE WARMTH STORYTELLERS', path: '/narrator-styles/fireside-warmth/' },
                                    { label: 'PROPULSIVE MOMENTUM PACING', path: '/narrator-styles/propulsive-momentum/' },
                                    { label: 'DIALECT & ACCENT IMMERSION', path: '/narrator-styles/dialect-immersion/' },
                                    { label: 'SATIRICAL BITE & DRY WIT', path: '/narrator-styles/satirical-bite/' }
                                ].map(item => (
                                    <Link
                                        key={item.label}
                                        to={item.path}
                                        onClick={() => setIsMenuOpen(false)}
                                        className="menu-sub-link"
                                        style={{
                                            fontFamily: 'Inter, sans-serif',
                                            fontWeight: 700,
                                            fontSize: '0.78rem',
                                            letterSpacing: '0.08em',
                                            textTransform: 'uppercase',
                                            color: 'var(--color-brand-coral)',
                                            textDecoration: 'none',
                                            transition: 'color 0.2s ease, transform 0.2s ease',
                                            lineHeight: 1.4,
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.55rem'
                                        }}
                                    >
                                        <span className="menu-bullet" style={{ color: 'var(--color-brand-coral)', fontSize: '0.85rem', flexShrink: 0, opacity: 0.9, transition: 'color 0.2s ease, opacity 0.2s ease' }}>•</span>
                                        <span>{item.label}</span>
                                    </Link>
                                ))}
                            </div>

                            {/* Authors Directory */}
                            <div style={{ width: '100%', height: '1px', backgroundColor: 'var(--color-brand-coral)', opacity: 0.25, marginTop: '1.5rem', marginBottom: '1.25rem' }} />
                            <div>
                                <Link
                                    to="/authors/"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="menu-primary-link"
                                    style={{
                                        fontFamily: 'var(--font-serif-accent)',
                                        fontStyle: 'italic',
                                        fontWeight: 400,
                                        fontSize: 'clamp(1.65rem, 1.85vw, 2.05rem)',
                                        color: 'var(--color-brand-coral)',
                                        textDecoration: 'none',
                                        lineHeight: 1.1,
                                        letterSpacing: '-0.035em',
                                        display: 'inline-block',
                                        transition: 'color 0.25s ease, transform 0.25s ease'
                                    }}
                                >
                                    <span>Authors Directory</span>
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: '-1px', marginLeft: '0.45rem', opacity: 0.8, transition: 'transform 0.2s ease, opacity 0.2s ease' }}>
                                        <line x1="4" y1="12" x2="20" y2="12" />
                                        <polyline points="14 6 20 12 14 18" />
                                    </svg>
                                </Link>
                                <span style={{
                                    fontFamily: 'var(--font-serif-accent)',
                                    fontStyle: 'italic',
                                    fontWeight: 400,
                                    fontSize: '0.82rem',
                                    color: 'var(--color-brand-coral)',
                                    opacity: 0.85,
                                    marginTop: '0.35rem',
                                    display: 'block'
                                }}>
                                    {totalAuthors} master storytellers & epic worldbuilders
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Understated Footer Strip - Left Links, Right Socials */}
                    <div
                        className="menu-footer-strip"
                        style={{
                            marginTop: 'clamp(1.5rem, 3.2dvh, 3.25rem)',
                            paddingTop: '1.25rem',
                            borderTop: '1px solid rgba(255, 107, 74, 0.25)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '1rem',
                            fontSize: '0.82rem',
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: 400,
                            color: 'var(--color-brand-coral)'
                        }}
                    >
                        {/* Links */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.85rem',
                            flexWrap: 'wrap'
                        }}>
                            <Link
                                to="/"
                                onClick={() => setIsMenuOpen(false)}
                                className="menu-footer-link"
                                style={{ color: 'inherit', textDecoration: 'none', transition: 'color 0.2s' }}
                            >
                                Home
                            </Link>
                            <span style={{ color: 'var(--color-brand-coral)', opacity: 0.7 }}>•</span>
                            <Link
                                to="/about/"
                                onClick={() => setIsMenuOpen(false)}
                                className="menu-footer-link"
                                style={{ color: 'inherit', textDecoration: 'none', transition: 'color 0.2s' }}
                            >
                                About The Club
                            </Link>
                            <span style={{ color: 'var(--color-brand-coral)', opacity: 0.7 }}>•</span>
                            <Link
                                to="/privacy/"
                                onClick={() => setIsMenuOpen(false)}
                                className="menu-footer-link"
                                style={{ color: 'inherit', textDecoration: 'none', transition: 'color 0.2s' }}
                            >
                                Privacy Policy
                            </Link>
                            <span style={{ color: 'var(--color-brand-coral)', opacity: 0.7 }}>•</span>
                            <span>&copy; {new Date().getFullYear()} The Long Book Club</span>
                        </div>

                        {/* Social Icons */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1.25rem'
                        }}>
                            <a
                                href="https://www.instagram.com/thelongbookclub"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="menu-social-link"
                                style={{ color: 'var(--color-brand-coral)', fontSize: '1.15rem', transition: 'color 0.2s, transform 0.2s' }}
                                aria-label="Instagram"
                            >
                                <FaInstagram />
                            </a>
                            <a
                                href="https://www.tiktok.com/@thelongbookclub"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="menu-social-link"
                                style={{ color: 'var(--color-brand-coral)', fontSize: '1.15rem', transition: 'color 0.2s, transform 0.2s' }}
                                aria-label="TikTok"
                            >
                                <FaTiktok />
                            </a>
                            <a
                                href="https://www.youtube.com/@TheLongBookClub"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="menu-social-link"
                                style={{ color: 'var(--color-brand-coral)', fontSize: '1.15rem', transition: 'color 0.2s, transform 0.2s' }}
                                aria-label="YouTube"
                            >
                                <FaYoutube />
                            </a>
                        </div>
                    </div>
                </div>

                <style>{`
                    .menu-takeover-overlay {
                        --scrollbar-thumb: rgba(217, 107, 67, 0.45);
                        --scrollbar-track: #1f2926;
                        scrollbar-width: thin;
                        scrollbar-color: var(--scrollbar-thumb) var(--scrollbar-track);
                    }
                    @supports not (scrollbar-color: auto) {
                        .menu-takeover-overlay::-webkit-scrollbar {
                            width: 8px;
                            height: 8px;
                        }
                        .menu-takeover-overlay::-webkit-scrollbar-thumb {
                            background: var(--scrollbar-thumb);
                            border-radius: 4px;
                        }
                        .menu-takeover-overlay::-webkit-scrollbar-track {
                            background: var(--scrollbar-track);
                        }
                    }
                    .menu-primary-link:hover {
                        color: var(--color-brand-cloud) !important;
                        transform: translateX(4px);
                    }
                    .menu-primary-link:hover svg {
                        opacity: 1 !important;
                        transform: translateX(3px);
                    }
                    .menu-sub-link:hover {
                        color: var(--color-brand-cloud) !important;
                        transform: translateX(4px);
                    }
                    .menu-sub-link:hover .menu-bullet {
                        color: var(--color-brand-cloud) !important;
                        opacity: 1 !important;
                    }
                    .menu-footer-link:hover {
                        color: var(--color-brand-cloud) !important;
                    }
                    .menu-social-link:hover {
                        color: var(--color-brand-cloud) !important;
                        transform: scale(1.18);
                    }
                    .menu-logo-link:hover {
                        transform: scale(1.03);
                    }
                    @media (max-height: 880px) and (min-width: 881px) {
                        .menu-overlay-container {
                            padding-top: clamp(1rem, 2.2dvh, 2rem) !important;
                            padding-bottom: clamp(1rem, 2dvh, 1.75rem) !important;
                        }
                        .menu-brand-block {
                            margin-bottom: clamp(0.85rem, 1.8dvh, 1.5rem) !important;
                        }
                        .menu-logo-link {
                            margin-bottom: clamp(0.85rem, 2dvh, 1.75rem) !important;
                        }
                        .menu-logo-img {
                            width: clamp(145px, 18dvh, 185px) !important;
                        }
                        .menu-tagline {
                            margin-bottom: clamp(0.85rem, 1.8dvh, 1.35rem) !important;
                        }
                        .menu-footer-strip {
                            margin-top: clamp(1rem, 2dvh, 1.75rem) !important;
                        }
                    }
                    @media (max-width: 880px) {
                        .menu-overlay-container {
                            padding: 2.5rem 1.5rem 2.25rem clamp(2rem, 6vw, 2.75rem) !important;
                        }
                        .menu-brand-block {
                            margin-bottom: 1.5rem !important;
                        }
                        .menu-logo-link {
                            margin-bottom: 1.15rem !important;
                        }
                        .menu-logo-img {
                            width: 140px !important;
                        }
                        .menu-tagline {
                            margin-bottom: 1.15rem !important;
                            font-size: 0.65rem !important;
                            letter-spacing: 0.12em !important;
                        }
                        .menu-columns-grid {
                            grid-template-columns: 1fr !important;
                            gap: 2.25rem !important;
                        }
                    }
                `}</style>




            </div>
        </>
    );
};
