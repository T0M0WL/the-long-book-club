import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { GoogleFavoritesLink } from '../components/GoogleFavoritesLink';
import { LedgerRichParagraph } from '../components/LedgerRichParagraph';
import { AudiblePromoBanner } from '../components/AudiblePromoBanner';
import { useHeaderContext } from '../context/HeaderContext';
import {
    LEDGER_ITEMS_PER_PAGE,
    LEDGER_TOPICS,
    formatLedgerDateHeading,
    getLedgerTopic,
    ledgerNewsItems,
    type LedgerNewsItem,
    type LedgerTopic
} from '../data/ledgerNews';
import './Ledger.css';

interface DateGroup {
    isoDate: string;
    label: string;
    isPinnedGroup?: boolean;
    items: LedgerNewsItem[];
}

function groupByDate(items: LedgerNewsItem[]): DateGroup[] {
    const groups: DateGroup[] = [];
    for (const item of items) {
        if (item.pinned) {
            const last = groups[groups.length - 1];
            if (last && last.isPinnedGroup) {
                last.items.push(item);
            } else {
                groups.push({
                    isoDate: 'pinned',
                    label: 'Pinned Spotlight',
                    isPinnedGroup: true,
                    items: [item]
                });
            }
            continue;
        }
        const isoDate = item.publishedDate || 'undated';
        const last = groups[groups.length - 1];
        if (last && !last.isPinnedGroup && last.isoDate === isoDate) {
            last.items.push(item);
        } else {
            groups.push({
                isoDate,
                label: formatLedgerDateHeading(isoDate),
                items: [item]
            });
        }
    }
    return groups;
}

export const Ledger = () => {
    const { setHeaderTheme } = useHeaderContext();
    const { pageNumber } = useParams<{ pageNumber?: string }>();
    const location = useLocation();
    const navigate = useNavigate();
    const heroImageRef = useRef<HTMLImageElement>(null);

    const [selectedTopic, setSelectedTopic] = useState<LedgerTopic>('All');
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');

    const totalPages = Math.max(1, Math.ceil(ledgerNewsItems.length / LEDGER_ITEMS_PER_PAGE));
    const parsedPage = pageNumber ? Number.parseInt(pageNumber, 10) : 1;
    const currentPage = Number.isFinite(parsedPage) && parsedPage >= 1 && parsedPage <= totalPages ? parsedPage : 1;

    useEffect(() => {
        setHeaderTheme({
            logoColor: '#54755b',
            textColor: '#54755b',
            hamburgerColor: '#54755b',
            activeLink: 'ledger',
            activeLinkBg: '#54755b',
            activeLinkText: 'var(--color-brand-cloud)'
        });
    }, [setHeaderTheme]);

    // If someone arrives at /ledger/#older-story-id, jump straight to the page containing that story
    useEffect(() => {
        if (!location.hash) return;
        const targetId = location.hash.replace(/^#/, '');
        const idx = ledgerNewsItems.findIndex(item => item.id === targetId);
        if (idx === -1) return;

        const targetPage = Math.floor(idx / LEDGER_ITEMS_PER_PAGE) + 1;
        if (selectedTopic === 'All' && targetPage !== currentPage) {
            const targetPath = targetPage === 1 ? `/ledger/#${targetId}` : `/ledger/page/${targetPage}/#${targetId}`;
            navigate(targetPath, { replace: true });
            return;
        }

        const el = document.getElementById(targetId);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, [location.hash, currentPage, selectedTopic, navigate]);

    // Subtle parallax zoom matching Journal.tsx (respecting reduced motion)
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) return;

        let ticking = false;
        const handleScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    if (heroImageRef.current) {
                        const progress = Math.min(window.scrollY / window.innerHeight, 1);
                        heroImageRef.current.style.transform = `scale(${1 + progress * 0.45})`;
                    }
                    ticking = false;
                });
                ticking = true;
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Topic counts across entire archive
    const topicCounts = useMemo(() => {
        const counts = new Map<LedgerTopic, number>();
        counts.set('All', ledgerNewsItems.length);
        for (const item of ledgerNewsItems) {
            const topic = getLedgerTopic(item.categoryTag);
            counts.set(topic, (counts.get(topic) || 0) + 1);
        }
        return counts;
    }, []);

    const isFiltered = selectedTopic !== 'All';

    const visibleItems = useMemo(() => {
        if (isFiltered) {
            return ledgerNewsItems.filter(item => getLedgerTopic(item.categoryTag) === selectedTopic);
        }
        const start = (currentPage - 1) * LEDGER_ITEMS_PER_PAGE;
        return ledgerNewsItems.slice(start, start + LEDGER_ITEMS_PER_PAGE);
    }, [isFiltered, selectedTopic, currentPage]);

    const dateGroups = useMemo(() => groupByDate(visibleItems), [visibleItems]);

    const handleSelectTopic = (topic: LedgerTopic) => {
        setSelectedTopic(topic);
        const count = topicCounts.get(topic) || 0;
        setLiveAnnouncement(
            topic === 'All'
                ? `Showing all dispatches, page ${currentPage} of ${totalPages}.`
                : `Filtered to ${topic}: ${count} ${count === 1 ? 'dispatch' : 'dispatches'}.`
        );
    };

    const handleCopyLink = async (item: LedgerNewsItem) => {
        const idx = ledgerNewsItems.findIndex(entry => entry.id === item.id);
        const itemPage = idx === -1 ? 1 : Math.floor(idx / LEDGER_ITEMS_PER_PAGE) + 1;
        const basePath = itemPage === 1 ? '/ledger/' : `/ledger/page/${itemPage}/`;
        const fullUrl = `https://thelongbookclub.com${basePath}#${item.id}`;

        try {
            await navigator.clipboard.writeText(fullUrl);
            setCopiedId(item.id);
            setLiveAnnouncement(`Link copied for ${item.headline}.`);
            window.setTimeout(() => {
                setCopiedId(prev => (prev === item.id ? null : prev));
            }, 2200);
        } catch {
            navigate(`${basePath}#${item.id}`);
        }
    };

    const scrollToContent = () => {
        const content = document.getElementById('ledger-content');
        if (content) {
            content.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const pageTitle =
        currentPage > 1
            ? `The Long Book Ledger: Audiobook News Archive (Page ${currentPage})`
            : 'The Long Book Ledger: Audiobook News, Adaptations & Offers';
    const pageDesc =
        'Curated audiobook news, industry shifts, screen adaptations, narrator milestones, and Audible credit offers—briefed for fans of long-form listening.';
    const canonicalPath =
        currentPage > 1
            ? `https://thelongbookclub.com/ledger/page/${currentPage}/`
            : 'https://thelongbookclub.com/ledger/';

    const jsonLd = useMemo(() => {
        const baseUrl = 'https://thelongbookclub.com';
        return JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: pageTitle,
            description: pageDesc,
            url: canonicalPath,
            publisher: {
                '@type': 'Organization',
                name: 'The Long Book Club',
                url: baseUrl
            },
            mainEntity: {
                '@type': 'ItemList',
                numberOfItems: visibleItems.length,
                itemListElement: visibleItems.map((item, idx) => ({
                    '@type': 'ListItem',
                    position: idx + 1,
                    item: {
                        '@type': 'Article',
                        headline: item.headline,
                        description: item.subHeadline,
                        datePublished: item.publishedDate,
                        url: `${canonicalPath}#${item.id}`
                    }
                }))
            }
        });
    }, [pageTitle, pageDesc, canonicalPath, visibleItems]);

    const pagePath = (page: number) => (page <= 1 ? '/ledger/' : `/ledger/page/${page}/`);

    // Place a single tasteful horizontal AudiblePromoBanner after the top 2+ dispatches
    const promoAfterGroupIndex = useMemo(() => {
        if (dateGroups.length === 0) return -1;
        let seen = 0;
        for (let i = 0; i < dateGroups.length; i++) {
            seen += dateGroups[i].items.length;
            if (seen >= 2) return i;
        }
        return dateGroups.length - 1;
    }, [dateGroups]);

    return (
        <div className="ledger-page">
            <SEO
                title={pageTitle}
                description={pageDesc}
                canonical={canonicalPath}
                schema={jsonLd}
                themeColor="#eae8da"
            />

            {/* HERO SECTION — Matches TLBC Editorial Hub Aesthetic */}
            <section className="ledger-hero" aria-labelledby="ledger-hero-h1">
                <img
                    ref={heroImageRef}
                    src="/assets/genre-specific-gfx/genre-hero-background.gif"
                    alt=""
                    className="ledger-hero-bg"
                    fetchPriority="high"
                />
                <div className="ledger-hero-curve" aria-hidden="true" />

                <div className="ledger-hero-inner">
                    <div className="ledger-hero-icon" aria-hidden="true" />
                    <h1 id="ledger-hero-h1" className="ledger-hero-title">
                        The Long Book<br />Ledger
                    </h1>
                    <div className="ledger-hero-divider" aria-hidden="true" />
                    <h2 className="ledger-hero-subtitle">
                        Curated audiobook news, industry shifts, screen adaptations, and credit offers—filtered for listeners who go the distance.
                    </h2>

                    <button
                        type="button"
                        onClick={scrollToContent}
                        className="ledger-hero-scroll-btn"
                        aria-label="Scroll to latest audiobook news dispatches"
                    >
                        <span className="ledger-hero-chevron" aria-hidden="true" />
                    </button>
                </div>
            </section>

            {/* EDITORIAL BRIEFING STREAM */}
            <div id="ledger-content" className="ledger-content-shell">
                {/* Topic Filter Pills */}
                <div className="ledger-controls">
                    <div
                        className="ledger-filter-pills"
                        role="group"
                        aria-label="Filter audiobook news by topic"
                    >
                        {LEDGER_TOPICS.map(topic => {
                            const count = topicCounts.get(topic) || 0;
                            if (topic !== 'All' && count === 0) return null;
                            const active = selectedTopic === topic;
                            return (
                                <button
                                    key={topic}
                                    type="button"
                                    className="ledger-topic-pill"
                                    aria-pressed={active}
                                    onClick={() => handleSelectTopic(topic)}
                                >
                                    <span>{topic}</span>
                                    <span className="ledger-topic-pill-count">({count})</span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="ledger-status-bar">
                        <span>
                            {isFiltered ? (
                                <>
                                    Showing <strong>{visibleItems.length}</strong>{' '}
                                    {visibleItems.length === 1 ? 'dispatch' : 'dispatches'} in{' '}
                                    <strong>{selectedTopic}</strong>
                                </>
                            ) : (
                                <>
                                    <strong>{ledgerNewsItems.length}</strong> curated dispatches
                                    {totalPages > 1 ? ` · Page ${currentPage} of ${totalPages}` : ''}
                                </>
                            )}
                        </span>
                        {isFiltered && (
                            <button
                                type="button"
                                className="ledger-reset-link"
                                onClick={() => handleSelectTopic('All')}
                            >
                                Show all news
                            </button>
                        )}
                    </div>

                    {/* Centralized polite live region for filter & copy feedback */}
                    <div className="sr-only" aria-live="polite" aria-atomic="true">
                        {liveAnnouncement}
                    </div>
                </div>

                {/* Date-Grouped Pure Typographic Feed */}
                <div className="ledger-stream">
                    {dateGroups.map((group, groupIndex) => (
                        <Fragment key={group.isoDate}>
                            <section className="ledger-date-group">
                                <div className="ledger-date-header">
                                    <h2 className="ledger-date-heading">
                                        {group.isPinnedGroup ? (
                                            group.label
                                        ) : (
                                            <time dateTime={group.isoDate}>{group.label}</time>
                                        )}
                                    </h2>
                                    <span className="ledger-date-count">
                                        {group.items.length} {group.items.length === 1 ? 'dispatch' : 'dispatches'}
                                    </span>
                                </div>

                                <ol className="ledger-dispatch-list" role="list">
                                    {group.items.map(item => {
                                        const isCopied = copiedId === item.id;
                                        return (
                                            <li key={item.id} className="ledger-dispatch-item">
                                                <article id={item.id} className="ledger-dispatch">
                                                    {/* Left Meta Rail */}
                                                    <div className="ledger-dispatch-meta">
                                                        {item.pinned && (
                                                            <span className="ledger-pinned-badge">
                                                                Pinned
                                                            </span>
                                                        )}
                                                        <span className="ledger-category-badge">
                                                            {item.categoryTag}
                                                        </span>
                                                        <time
                                                            className="ledger-date-pill"
                                                            dateTime={item.publishedDate}
                                                        >
                                                            {item.dateString}
                                                        </time>
                                                        <button
                                                            type="button"
                                                            className="ledger-copy-btn"
                                                            data-copied={isCopied ? 'true' : 'false'}
                                                            onClick={() => handleCopyLink(item)}
                                                            aria-label={`Copy link to ${item.headline}`}
                                                        >
                                                            <svg
                                                                width="13"
                                                                height="13"
                                                                viewBox="0 0 24 24"
                                                                fill="none"
                                                                stroke="currentColor"
                                                                strokeWidth="2.2"
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                aria-hidden="true"
                                                            >
                                                                {isCopied ? (
                                                                    <polyline points="20 6 9 17 4 12" />
                                                                ) : (
                                                                    <>
                                                                        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                                                                        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                                                                    </>
                                                                )}
                                                            </svg>
                                                            <span>{isCopied ? 'Link copied' : 'Share link'}</span>
                                                        </button>
                                                    </div>

                                                    {/* Right Editorial Column */}
                                                    <div className="ledger-dispatch-body">
                                                        <h3 className="ledger-dispatch-headline">
                                                            {item.headline}
                                                        </h3>
                                                        <p className="ledger-dispatch-subheadline">
                                                            {item.subHeadline}
                                                        </p>
                                                        <LedgerRichParagraph
                                                            text={item.paragraph}
                                                            className="ledger-dispatch-paragraph"
                                                        />
                                                        {item.isExternal ? (
                                                            <a
                                                                href={item.ctaLink}
                                                                target="_blank"
                                                                rel="noopener noreferrer nofollow"
                                                                className="ledger-dispatch-cta"
                                                            >
                                                                {item.ctaText}
                                                            </a>
                                                        ) : (
                                                            <Link
                                                                to={item.ctaLink}
                                                                className="ledger-dispatch-cta"
                                                            >
                                                                {item.ctaText}
                                                            </Link>
                                                        )}
                                                    </div>
                                                </article>
                                            </li>
                                        );
                                    })}
                                </ol>
                            </section>

                            {groupIndex === promoAfterGroupIndex && (
                                <aside className="ledger-promo-slot" aria-label="Audible membership offer">
                                    <AudiblePromoBanner variant="horizontal" />
                                </aside>
                            )}
                        </Fragment>
                    ))}
                </div>

                {/* Crawlable Pagination (Shown in Full Archive View) */}
                {!isFiltered && totalPages > 1 && (
                    <nav className="ledger-pagination" aria-label="Ledger archive pagination">
                        {currentPage > 1 ? (
                            <Link to={pagePath(currentPage - 1)} className="ledger-page-link">
                                <span aria-hidden="true">←</span>
                                <span>Newer</span>
                            </Link>
                        ) : (
                            <span className="ledger-page-link ledger-page-link-disabled" aria-disabled="true">
                                <span aria-hidden="true">←</span>
                                <span>Newer</span>
                            </span>
                        )}

                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                            <Link
                                key={page}
                                to={pagePath(page)}
                                className="ledger-page-num"
                                aria-current={page === currentPage ? 'page' : undefined}
                                aria-label={`Page ${page}`}
                            >
                                {page}
                            </Link>
                        ))}

                        {currentPage < totalPages ? (
                            <Link to={pagePath(currentPage + 1)} className="ledger-page-link">
                                <span>Older</span>
                                <span aria-hidden="true">→</span>
                            </Link>
                        ) : (
                            <span className="ledger-page-link ledger-page-link-disabled" aria-disabled="true">
                                <span>Older</span>
                                <span aria-hidden="true">→</span>
                            </span>
                        )}
                    </nav>
                )}

                {/* Funnel Callout & Google Favorites */}
                <section className="ledger-bottom-panel" aria-labelledby="ledger-explore-more">
                    <h2 id="ledger-explore-more" className="ledger-bottom-heading">
                        Looking for your next 20+ hour listen?
                    </h2>
                    <p className="ledger-bottom-text">
                        Every Ledger dispatch links back to our vetted catalogue of marathon audiobooks, complete with narrator Soundchecks, credit-value math, and curated subgenre collections.
                    </p>
                    <div className="ledger-bottom-actions">
                        <Link to="/long-book-finder/" className="ledger-coral-cta-btn">
                            Open the Long Book Finder →
                        </Link>
                        <Link to="/collections/" className="ledger-outline-cta-btn">
                            Browse Curated Collections
                        </Link>
                    </div>

                    <GoogleFavoritesLink
                        prefix="See our audiobook news & guides first in Search & Discover — "
                        linkText="Add to favorites on Google"
                        style={{ marginTop: '1.25rem' }}
                    />
                </section>
            </div>
        </div>
    );
};
