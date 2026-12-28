import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { books } from '../data/books';
import { searchEntireSite, type SiteSearchHit } from '../utils/siteSearch';
import './SearchModal.css';

interface SearchModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const DISCOVERY_LINKS = [
    { label: 'Best Long Audiobooks of 2026', path: '/collections/best-long-books-2026/' },
    { label: 'Longest Ever (60+ Hours)', path: '/collections/longest-ever/' },
    { label: 'Complete Dune Universe', path: '/collections/dune-universe/' },
    { label: 'Winter Audiobooks', path: '/collections/winter-audiobooks/' },
    { label: '100+ Hour Narrators', path: '/narrators/leaderboard/' },
    { label: 'Audible vs. Spotify Guide', path: '/journal/spotify-vs-audible-for-40-hour-audiobooks/' }
];

const QUICK_SEARCH_CHIPS = [
    'Brandon Sanderson',
    'Steven Pacey',
    'Dune',
    'Romantasy',
    'Grimdark',
    'Cozy Fantasy',
    'Tana French'
];

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const titleId = useId();
    const navigate = useNavigate();

    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(-1);

    const roundedBookCount = useMemo(() => `${Math.floor(books.length / 50) * 50}+`, []);
    const results = useMemo(() => searchEntireSite(query), [query]);

    // Sync React state with native <dialog> top-layer modal API
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (isOpen && !dialog.open) {
            dialog.showModal();
            setActiveIndex(-1);
            requestAnimationFrame(() => {
                inputRef.current?.focus();
            });
        } else if (!isOpen && dialog.open) {
            dialog.close();
        }
    }, [isOpen]);

    // Sync native close (Esc, closedby="any" light dismiss, back gesture) back to parent state
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        const handleClose = () => {
            dialog.returnValue = '';
            onClose();
        };

        dialog.addEventListener('close', handleClose);
        return () => dialog.removeEventListener('close', handleClose);
    }, [onClose]);

    // Light-dismiss fallback for browsers without native <dialog closedby="any"> (e.g. Safari)
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

        const isOutside = (e: PointerEvent) => {
            const r = dialog.getBoundingClientRect();
            return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };

        let pressedOutside = false;
        const onPointerDown = (e: PointerEvent) => {
            pressedOutside = isOutside(e);
        };
        const onPointerUp = (e: PointerEvent) => {
            if (pressedOutside && isOutside(e)) {
                dialog.close();
            }
            pressedOutside = false;
        };

        dialog.addEventListener('pointerdown', onPointerDown);
        dialog.addEventListener('pointerup', onPointerUp);
        return () => {
            dialog.removeEventListener('pointerdown', onPointerDown);
            dialog.removeEventListener('pointerup', onPointerUp);
        };
    }, []);

    // Reset keyboard highlight when query changes
    useEffect(() => {
        setActiveIndex(-1);
    }, [query]);

    const handleNavigate = (path: string) => {
        const dialog = dialogRef.current;
        if (dialog?.open) dialog.close();
        setQuery('');
        navigate(path);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        const total = results.allHits.length;
        if (e.key === 'ArrowDown') {
            if (total === 0) return;
            e.preventDefault();
            setActiveIndex(prev => (prev + 1) % total);
        } else if (e.key === 'ArrowUp') {
            if (total === 0) return;
            e.preventDefault();
            setActiveIndex(prev => (prev <= 0 ? total - 1 : prev - 1));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (activeIndex >= 0 && results.allHits[activeIndex]) {
                handleNavigate(results.allHits[activeIndex].path);
            } else if (query.trim()) {
                handleNavigate(`/long-book-finder/?q=${encodeURIComponent(query.trim())}#finder-content`);
            }
        }
    };

    const getHitGlobalIndex = (hit: SiteSearchHit) => results.allHits.findIndex(h => h.id === hit.id);

    const hasQuery = query.trim().length > 0;
    const hasAnyHits = results.allHits.length > 0;
    const finderUrl = hasQuery
        ? `/long-book-finder/?q=${encodeURIComponent(query.trim())}#finder-content`
        : '/long-book-finder/#finder-content';

    return (
        <dialog
            ref={dialogRef}
            className="site-search-dialog"
            aria-labelledby={titleId}
            {...({ closedby: 'any' } as Record<string, string>)}
        >
            <h1 id={titleId} className="site-search-sr-only">
                Search The Long Book Club
            </h1>

            {/* Search Input Header */}
            <div className="site-search-header">
                <span className="site-search-icon" aria-hidden="true">
                    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="7.5" />
                        <line x1="20" y1="20" x2="16.4" y2="16.4" />
                    </svg>
                </span>

                <input
                    ref={inputRef}
                    type="search"
                    className="site-search-input"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={`Search ${roundedBookCount} audiobooks, narrators, authors, collections…`}
                    aria-label="Search audiobooks, narrators, authors, collections, genres, and essays"
                    autoComplete="off"
                    spellCheck={false}
                    autoFocus
                />

                {hasQuery && (
                    <button
                        type="button"
                        className="site-search-clear-btn"
                        onClick={() => {
                            setQuery('');
                            inputRef.current?.focus();
                        }}
                    >
                        Clear
                    </button>
                )}

                <button
                    type="button"
                    className="site-search-close-btn"
                    onClick={() => dialogRef.current?.close()}
                    aria-label="Close search"
                >
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
                        <path d="M18 6L6 18" />
                        <path d="M6 6L18 18" />
                    </svg>
                </button>
            </div>

            {/* Body */}
            <div className="site-search-body">
                {!hasQuery ? (
                    <>
                        <div className="site-search-section">
                            <div className="site-search-section-label">Quick Searches</div>
                            <div className="site-search-chips">
                                {QUICK_SEARCH_CHIPS.map(term => (
                                    <button
                                        key={term}
                                        type="button"
                                        className="site-search-chip site-search-chip--query"
                                        onClick={() => {
                                            setQuery(term);
                                            inputRef.current?.focus();
                                        }}
                                    >
                                        {term}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="site-search-section">
                            <div className="site-search-section-label">Popular Destinations</div>
                            <div className="site-search-chips">
                                {DISCOVERY_LINKS.map(item => (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        className="site-search-chip"
                                        onClick={() => {
                                            dialogRef.current?.close();
                                            setQuery('');
                                        }}
                                    >
                                        {item.label} →
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </>
                ) : !hasAnyHits ? (
                    <div className="site-search-empty">
                        No exact matches for <strong>“{query.trim()}”</strong> yet.
                        <div style={{ marginTop: '0.5rem', fontSize: '0.84rem' }}>
                            Try an author, narrator, series, or genre — or browse all {roundedBookCount} titles in the Long Book Finder.
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Narrators & Authors */}
                        {(results.narrators.length > 0 || results.authors.length > 0) && (
                            <div className="site-search-section">
                                <div className="site-search-section-label">
                                    <span>Narrators &amp; Authors</span>
                                </div>
                                <ul className="site-search-list">
                                    {[...results.narrators, ...results.authors].map(hit => {
                                        const idx = getHitGlobalIndex(hit);
                                        return (
                                            <li key={hit.id}>
                                                <Link
                                                    to={hit.path}
                                                    className="site-search-row"
                                                    data-active={idx === activeIndex ? 'true' : undefined}
                                                    onMouseEnter={() => setActiveIndex(idx)}
                                                    onClick={() => {
                                                        dialogRef.current?.close();
                                                        setQuery('');
                                                    }}
                                                >
                                                    <span className="site-search-kind-icon" aria-hidden="true">
                                                        {hit.kind === 'narrator' ? (
                                                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                                                                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                                                                <line x1="12" y1="19" x2="12" y2="23" />
                                                            </svg>
                                                        ) : (
                                                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                <path d="M12 20h9" />
                                                                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                                                            </svg>
                                                        )}
                                                    </span>
                                                    <div className="site-search-row-text">
                                                        <div className="site-search-row-title">{hit.title}</div>
                                                        <div className="site-search-row-sub">{hit.subtitle}</div>
                                                    </div>
                                                    <span className="site-search-badge">{hit.badge}</span>
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        )}

                        {/* Books */}
                        {results.books.length > 0 && (
                            <div className="site-search-section">
                                <div className="site-search-section-label">
                                    <span>Audiobooks ({results.totalBookMatches})</span>
                                    {results.isClosestMatch && (
                                        <span className="site-search-closest-note">Closest matches</span>
                                    )}
                                </div>
                                <ul className="site-search-list">
                                    {results.books.map(hit => {
                                        const idx = getHitGlobalIndex(hit);
                                        return (
                                            <li key={hit.id}>
                                                <Link
                                                    to={hit.path}
                                                    className="site-search-row"
                                                    data-active={idx === activeIndex ? 'true' : undefined}
                                                    onMouseEnter={() => setActiveIndex(idx)}
                                                    onClick={() => {
                                                        dialogRef.current?.close();
                                                        setQuery('');
                                                    }}
                                                >
                                                    <img
                                                        src={hit.coverUrl}
                                                        alt=""
                                                        className="site-search-cover"
                                                        loading="lazy"
                                                    />
                                                    <div className="site-search-row-text">
                                                        <div className="site-search-row-title">{hit.title}</div>
                                                        <div className="site-search-row-sub">{hit.subtitle}</div>
                                                    </div>
                                                    <span className="site-search-badge site-search-badge--runtime">
                                                        {hit.badge}
                                                    </span>
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        )}

                        {/* Collections, Genres & Journal */}
                        {results.editorial.length > 0 && (
                            <div className="site-search-section">
                                <div className="site-search-section-label">
                                    <span>Collections, Genres &amp; Journal</span>
                                </div>
                                <ul className="site-search-list">
                                    {results.editorial.map(hit => {
                                        const idx = getHitGlobalIndex(hit);
                                        return (
                                            <li key={hit.id}>
                                                <Link
                                                    to={hit.path}
                                                    className="site-search-row"
                                                    data-active={idx === activeIndex ? 'true' : undefined}
                                                    onMouseEnter={() => setActiveIndex(idx)}
                                                    onClick={() => {
                                                        dialogRef.current?.close();
                                                        setQuery('');
                                                    }}
                                                >
                                                    <span className="site-search-kind-icon" aria-hidden="true">
                                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                                                            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                                                        </svg>
                                                    </span>
                                                    <div className="site-search-row-text">
                                                        <div className="site-search-row-title">{hit.title}</div>
                                                        <div className="site-search-row-sub">{hit.subtitle}</div>
                                                    </div>
                                                    <span className="site-search-badge">{hit.badge}</span>
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Footer */}
            <div className="site-search-footer">
                <div className="site-search-hints" aria-hidden="true">
                    <span><kbd className="site-search-kbd">↑↓</kbd>Navigate</span>
                    <span><kbd className="site-search-kbd">↵</kbd>Open</span>
                    <span><kbd className="site-search-kbd">Esc</kbd>Close</span>
                </div>

                <Link
                    to={finderUrl}
                    className="site-search-finder-cta"
                    onClick={() => {
                        dialogRef.current?.close();
                        setQuery('');
                    }}
                >
                    {hasQuery && results.totalBookMatches > 0
                        ? `Filter all ${results.totalBookMatches} audiobooks in Finder →`
                        : 'Open Long Book Finder →'}
                </Link>
            </div>
        </dialog>
    );
};
