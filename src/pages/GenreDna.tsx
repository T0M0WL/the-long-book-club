import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { NotFound } from './NotFound';
import {
    getGenreDnaStory,
    getStoryEraSpan,
    resolveCatalogBook,
    type GenreDnaStep,
    type GenreDnaStory
} from '../data/dna';
import { resolveStepCover } from '../data/dna/covers';
import { getGenreDnaTheme, type DnaMoodPalette } from '../data/dna/themes';
import {
    buildAmazonBookSearchUrl,
    detectAmazonStorefront,
    toInternalSitePath,
    type AmazonStorefrontDomain
} from '../utils/affiliateLinks';
import { DnaBookCover } from '../components/dna/DnaBookCover';
import './GenreDna.css';

function padStep(n: number): string {
    return String(n).padStart(2, '0');
}

function buildDnaStructuredData(story: GenreDnaStory, eraSpan: string, leadImage?: string | null): string {
    const pageUrl = `https://thelongbookclub.com/dna/${story.genre_slug}/`;
    const bookMilestones = story.timeline.filter(s => s.node_type === 'book');

    return JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Article',
                headline: `${story.genre_name} Genre DNA (${eraSpan}): Interactive Literary Lineage`,
                description: story.subtitle,
                mainEntityOfPage: pageUrl,
                url: pageUrl,
                ...(leadImage ? { image: `https://thelongbookclub.com${leadImage}` } : {}),
                author: {
                    '@type': 'Organization',
                    name: 'The Long Book Club',
                    url: 'https://thelongbookclub.com/'
                },
                publisher: {
                    '@type': 'Organization',
                    name: 'The Long Book Club',
                    url: 'https://thelongbookclub.com/',
                    logo: {
                        '@type': 'ImageObject',
                        url: 'https://thelongbookclub.com/assets/lbc-fav.svg'
                    }
                },
                about: {
                    '@type': 'Thing',
                    name: story.genre_name
                }
            },
            {
                '@type': 'ItemList',
                name: `${story.genre_name} Literary Lineage (${eraSpan})`,
                description: story.subtitle,
                numberOfItems: bookMilestones.length,
                itemListOrder: 'https://schema.org/ItemListOrderAscending',
                itemListElement: bookMilestones.map((step, idx) => ({
                    '@type': 'ListItem',
                    position: idx + 1,
                    item: {
                        '@type': 'Book',
                        name: step.title,
                        ...(step.author ? { author: { '@type': 'Person', name: step.author } } : {}),
                        datePublished: String(step.sort_year),
                        description: step.description,
                        ...(step.review_url ? { url: step.review_url } : {})
                    }
                }))
            }
        ]
    });
}

export const GenreDna: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const story = useMemo(() => getGenreDnaStory(slug), [slug]);

    if (!story) {
        return <NotFound />;
    }

    return <GenreDnaMonograph key={story.genre_slug} story={story} />;
};

const GenreDnaMonograph: React.FC<{ story: GenreDnaStory }> = ({ story }) => {
    const theme = useMemo(() => getGenreDnaTheme(story.genre_slug), [story.genre_slug]);
    const eraSpan = useMemo(() => getStoryEraSpan(story), [story]);
    const totalSteps = story.timeline.length;

    const resolvedCovers = useMemo(
        () => story.timeline.map(step => resolveStepCover(story.genre_slug, step)),
        [story]
    );

    const leadCatalogCover = useMemo(() => {
        const firstPayoff = story.payoff_dna_books[0];
        if (firstPayoff) {
            const matched = resolveCatalogBook(firstPayoff.title, firstPayoff.author, firstPayoff.review_url);
            if (matched?.coverUrl) return matched.coverUrl;
        }
        return resolvedCovers.find(c => c.src)?.src || null;
    }, [story, resolvedCovers]);

    const jsonLdSchema = useMemo(
        () => buildDnaStructuredData(story, eraSpan, leadCatalogCover),
        [story, eraSpan, leadCatalogCover]
    );

    // Geo-aware Amazon storefront (defaults to UK during SSR, resolves on client mount)
    const [amazonDomain] = useState<AmazonStorefrontDomain>(() => detectAmazonStorefront());
    const [activeIndex, setActiveIndex] = useState<number>(0);
    const [sectionZone, setSectionZone] = useState<'hero' | 'wheel' | 'payoff'>('hero');
    const [isDragging, setIsDragging] = useState<boolean>(false);

    const runwayRef = useRef<HTMLDivElement | null>(null);
    const arcItemRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const watermarkRef = useRef<HTMLDivElement | null>(null);

    // Continuous inertial lerp state (kept out of React render loop for silky 60-120fps motion)
    const physicsRef = useRef({
        target: 0,
        current: 0,
        rafId: 0,
        activeIndex: 0,
        zone: 'hero' as 'hero' | 'wheel' | 'payoff',
        reducedMotion: false
    });

    const dragRef = useRef({
        pointerId: -1,
        startX: 0,
        startY: 0,
        startScrollY: 0,
        axis: null as 'x' | 'y' | null,
        hasDragged: false
    });

    // Helper: compute vertical scroll position corresponding to exact step index on the runway
    const getScrollTopForIndex = useCallback(
        (index: number) => {
            const runway = runwayRef.current;
            if (!runway) return 0;
            const rect = runway.getBoundingClientRect();
            const runwayTop = window.scrollY + rect.top;
            const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
            const clamped = Math.max(0, Math.min(totalSteps - 1, index));
            const ratio = totalSteps > 1 ? clamped / (totalSteps - 1) : 0;
            return runwayTop + ratio * scrollable;
        },
        [totalSteps]
    );

    const glideToIndex = useCallback(
        (index: number) => {
            const clamped = Math.max(0, Math.min(totalSteps - 1, index));
            const top = getScrollTopForIndex(clamped);
            window.scrollTo({
                top,
                behavior: physicsRef.current.reducedMotion ? 'auto' : 'smooth'
            });
        },
        [getScrollTopForIndex, totalSteps]
    );

    // Paint the arching wheel positions imperatively on the compositor thread
    const applyArcTransforms = useCallback((progress: number) => {
        const vw = window.innerWidth;
        const isMobile = vw < 768;
        const isCompact = vw >= 768 && vw < 1100;
        const spacing = isMobile ? Math.min(220, vw * 0.56) : isCompact ? 268 : 318;
        const curveDrop = isMobile ? 22 : 28;
        const maxTilt = isMobile ? 11 : 10.5;

        for (let i = 0; i < arcItemRefs.current.length; i++) {
            const el = arcItemRefs.current[i];
            if (!el) continue;
            const delta = i - progress;
            const absDelta = Math.abs(delta);

            if (absDelta > 3.6) {
                el.style.opacity = '0';
                el.style.pointerEvents = 'none';
                el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${(delta * spacing).toFixed(1)}px, ${(absDelta * absDelta * curveDrop).toFixed(1)}px, 0) scale(0.68)`;
                continue;
            }

            const x = delta * spacing;
            const y = delta * delta * curveDrop;
            const rotate = Math.max(-24, Math.min(24, delta * maxTilt));
            const scale = Math.max(0.72, 1 - absDelta * 0.115);
            const opacity = Math.max(0, 1 - absDelta * 0.31);
            const zIndex = 30 - Math.round(absDelta * 6);

            el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rotate.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
            el.style.opacity = opacity.toFixed(3);
            el.style.zIndex = String(zIndex);
            el.style.pointerEvents = opacity > 0.12 ? 'auto' : 'none';
        }

        // Subtle horizontal parallax drift on the giant background year watermark
        const wm = watermarkRef.current;
        if (wm) {
            const nearest = Math.round(progress);
            const frac = progress - nearest;
            const driftX = -frac * (isMobile ? 28 : 54);
            wm.style.transform = `translate3d(calc(-50% + ${driftX.toFixed(1)}px), -50%, 0)`;
        }
    }, []);

    // Continuous scroll-linked inertial rAF loop
    useEffect(() => {
        const physics = physicsRef.current;
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        physics.reducedMotion = mediaQuery.matches;
        const onMotionChange = (e: MediaQueryListEvent) => {
            physics.reducedMotion = e.matches;
        };
        mediaQuery.addEventListener('change', onMotionChange);

        const readTargetFromScroll = () => {
            const runway = runwayRef.current;
            if (!runway) return;
            const rect = runway.getBoundingClientRect();
            const vh = window.innerHeight || 800;
            const scrollable = Math.max(1, runway.offsetHeight - vh);
            const rawScroll = -rect.top;
            const ratio = Math.max(0, Math.min(1, rawScroll / scrollable));
            physics.target = ratio * Math.max(0, totalSteps - 1);

            const nextZone: 'hero' | 'wheel' | 'payoff' =
                rect.top > vh * 0.38
                    ? 'hero'
                    : rect.bottom < vh * 0.62
                        ? 'payoff'
                        : 'wheel';

            if (nextZone !== physics.zone) {
                physics.zone = nextZone;
                setSectionZone(nextZone);
            }
        };

        const tick = () => {
            physics.rafId = 0;
            const diff = physics.target - physics.current;

            if (physics.reducedMotion || Math.abs(diff) < 0.0006) {
                physics.current = physics.target;
            } else {
                // Smooth Lenis-style inertial damping
                physics.current += diff * 0.115;
            }

            applyArcTransforms(physics.current);

            const nearest = Math.max(0, Math.min(totalSteps - 1, Math.round(physics.current)));
            if (nearest !== physics.activeIndex) {
                physics.activeIndex = nearest;
                setActiveIndex(nearest);
            }

            if (!physics.reducedMotion && Math.abs(physics.target - physics.current) >= 0.0006) {
                physics.rafId = window.requestAnimationFrame(tick);
            }
        };

        const kick = () => {
            readTargetFromScroll();
            if (!physics.rafId) {
                physics.rafId = window.requestAnimationFrame(tick);
            }
        };

        // Initial layout sync
        readTargetFromScroll();
        physics.current = physics.target;
        applyArcTransforms(physics.current);

        window.addEventListener('scroll', kick, { passive: true });
        window.addEventListener('resize', kick, { passive: true });

        return () => {
            window.removeEventListener('scroll', kick);
            window.removeEventListener('resize', kick);
            mediaQuery.removeEventListener('change', onMotionChange);
            if (physics.rafId) {
                window.cancelAnimationFrame(physics.rafId);
            }
        };
    }, [applyArcTransforms, totalSteps]);

    // Keyboard ← / → navigation across the arching wheel
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            const tag = (e.target as HTMLElement | null)?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
            if (e.metaKey || e.ctrlKey || e.altKey) return;

            if (e.key === 'ArrowRight') {
                e.preventDefault();
                if (sectionZone === 'hero') {
                    glideToIndex(0);
                } else if (physicsRef.current.activeIndex < totalSteps - 1) {
                    glideToIndex(physicsRef.current.activeIndex + 1);
                }
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                if (physicsRef.current.activeIndex > 0) {
                    glideToIndex(physicsRef.current.activeIndex - 1);
                }
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [glideToIndex, sectionZone, totalSteps]);

    // Direct pointer / touch horizontal drag on the arching wheel (synced to runway scroll)
    const onArcPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        dragRef.current = {
            pointerId: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            startScrollY: window.scrollY,
            axis: null,
            hasDragged: false
        };
    };

    const onArcPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        const d = dragRef.current;
        if (d.pointerId !== e.pointerId) return;

        const dx = e.clientX - d.startX;
        const dy = e.clientY - d.startY;

        if (!d.axis) {
            if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
            d.axis = Math.abs(dx) >= Math.abs(dy) * 1.1 ? 'x' : 'y';
            if (d.axis === 'x') {
                d.hasDragged = true;
                setIsDragging(true);
                e.currentTarget.setPointerCapture(e.pointerId);
            }
        }

        if (d.axis === 'x') {
            const runway = runwayRef.current;
            if (!runway) return;
            const rect = runway.getBoundingClientRect();
            const runwayTop = window.scrollY + rect.top;
            const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
            const sensitivity = window.innerWidth < 768 ? 1.55 : 1.35;
            const nextScrollY = Math.max(
                runwayTop,
                Math.min(runwayTop + scrollable, d.startScrollY - dx * sensitivity)
            );
            window.scrollTo({ top: nextScrollY, behavior: 'instant' as ScrollBehavior });
        }
    };

    const onArcPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
        const d = dragRef.current;
        if (d.pointerId !== e.pointerId) return;
        if (d.axis === 'x' && e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
        }
        d.pointerId = -1;
        d.axis = null;
        setIsDragging(false);
        window.setTimeout(() => {
            dragRef.current.hasDragged = false;
        }, 60);
    };

    const activeStep: GenreDnaStep = story.timeline[activeIndex] || story.timeline[0];
    const activePhase =
        story.phases.find(p => p.id === activeStep.phase_id) || story.phases[0];

    const activeMoodId =
        sectionZone === 'hero'
            ? theme.heroMoodId
            : sectionZone === 'payoff'
                ? theme.payoffMoodId
                : theme.resolveStepMoodId(activeStep);

    const activeMood: DnaMoodPalette =
        theme.moods.find(m => m.id === activeMoodId) || theme.moods[0];

    const moodVars = {
        '--dna-bg': activeMood.bgBase,
        '--dna-ink': activeMood.ink,
        '--dna-body-ink': activeMood.bodyInk,
        '--dna-muted-ink': activeMood.mutedInk,
        '--dna-hairline': activeMood.hairline,
        '--dna-watermark-ink': activeMood.watermarkInk,
        '--dna-accent': activeMood.accent,
        '--dna-accent-hover': activeMood.accentHover,
        '--dna-focus-ring': activeMood.focusRing
    } as React.CSSProperties;

    const pageTitle = `${story.genre_name} Genre DNA (${eraSpan}) — Interactive Lineage`;

    // Keep document.title and mobile browser theme-color synchronized without re-mounting Helmet on scroll
    useEffect(() => {
        document.title = `${pageTitle} | The Long Book Club`;
    }, [pageTitle]);

    useEffect(() => {
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
            meta.setAttribute('content', activeMood.themeColor);
        }
    }, [activeMood.themeColor]);

    const exitPath = import.meta.env.DEV ? '/genre-atlas/' : '/collections/';
    const runwayScrollPerStep = 340;
    const runwayHeightCss = `calc(100svh + ${(totalSteps - 1) * runwayScrollPerStep}px)`;

    return (
        <div
            className={`dna-monograph${activeMood.isDark ? ' is-dark' : ''}`}
            data-tone={activeMood.isDark ? 'dark' : 'light'}
            style={moodVars}
        >
            <SEO
                title={pageTitle}
                description={story.subtitle}
                canonical={`https://thelongbookclub.com/dna/${story.genre_slug}/`}
                image={leadCatalogCover || undefined}
                type="article"
                themeColor={theme.moods[0]?.themeColor || '#2c5143'}
                schema={jsonLdSchema}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: jsonLdSchema }}
            />

            {/* FIXED AMBIENT PASTEL & DARK MOOD BACKDROP + ULTRA-FINE GRAIN */}
            <div className="dna-ambient-root" aria-hidden="true">
                {theme.moods.map(mood => (
                    <div
                        key={mood.id}
                        className={`dna-mood-layer${mood.id === activeMood.id ? ' is-active' : ''}`}
                        style={
                            {
                                '--mood-bg': mood.bgBase,
                                '--mood-orb-a': mood.orbA,
                                '--mood-orb-b': mood.orbB,
                                '--mood-orb-c': mood.orbC
                            } as React.CSSProperties
                        }
                    >
                        <div className="dna-mood-orb is-a" />
                        <div className="dna-mood-orb is-b" />
                        <div className="dna-mood-orb is-c" />
                    </div>
                ))}
                <div className="dna-grain-overlay" />
            </div>

            {/* ULTRA-MINIMAL FLOATING TOP NAVIGATION */}
            <header
                className={`dna-floating-nav${sectionZone === 'payoff' ? ' is-scrolled-payoff' : ''}`}
            >
                <Link to={exitPath} className="dna-nav-back">
                    <span aria-hidden="true">←</span>
                    <span>All Genres</span>
                </Link>

                <div className="dna-nav-center">
                    <span className="dna-nav-genre">{story.genre_name}</span>
                    <span className="dna-nav-divider" aria-hidden="true">
                        —
                    </span>
                    <span className="dna-nav-phase">
                        {sectionZone === 'hero'
                            ? eraSpan
                            : sectionZone === 'payoff'
                                ? 'The 3-Book Genre DNA'
                                : activePhase.title}
                    </span>
                </div>

                <span className="dna-nav-counter" aria-label={`Milestone ${activeIndex + 1} of ${totalSteps}`}>
                    {padStep(activeIndex + 1)} / {padStep(totalSteps)}
                </span>
            </header>

            <div className="dna-content-layer">
                {/* ATMOSPHERIC HERO SCREEN (NO 3-BOX PHASE PREVIEW GRID) */}
                <section className="dna-hero">
                    <div className="dna-hero-inner">
                        <p className="dna-hero-era">{eraSpan}</p>
                        <h1 className="dna-hero-title">{story.genre_name}</h1>
                        <div className="dna-hero-rule" aria-hidden="true" />
                        <p className="dna-hero-subtitle">{story.subtitle}</p>
                        <button
                            type="button"
                            className="dna-hero-cue"
                            onClick={() => glideToIndex(0)}
                        >
                            <span>Begin Journey</span>
                            <span aria-hidden="true">↓</span>
                        </button>
                    </div>
                </section>

                {/* PINNED ARCHING WHEEL RUNWAY */}
                <div
                    ref={runwayRef}
                    className="dna-wheel-runway"
                    style={{ height: runwayHeightCss }}
                >
                    <div className="dna-wheel-sticky">
                        {/* Giant Drifting Serif Background Year Watermark */}
                        <div
                            ref={watermarkRef}
                            className="dna-year-watermark"
                            aria-hidden="true"
                        >
                            {activeStep.year_display}
                        </div>

                        {/* Upper-Middle Interactive Arching Wheel */}
                        <div
                            className={`dna-arc-stage${isDragging ? ' is-dragging' : ''}`}
                            role="region"
                            aria-label={`${story.genre_name} chronological book wheel`}
                            onPointerDown={onArcPointerDown}
                            onPointerMove={onArcPointerMove}
                            onPointerUp={onArcPointerEnd}
                            onPointerCancel={onArcPointerEnd}
                        >
                            {story.timeline.map((step, idx) => {
                                const isFocused = idx === activeIndex;
                                const cover = resolvedCovers[idx];
                                const isInitialEager = idx <= 3;

                                return (
                                    <button
                                        key={step.step_number}
                                        ref={el => {
                                            arcItemRefs.current[idx] = el;
                                        }}
                                        type="button"
                                        className={`dna-arc-item${isFocused ? ' is-focused' : ''}`}
                                        aria-current={isFocused ? 'step' : undefined}
                                        aria-label={`${step.year_display}: ${step.title}${step.author ? ` by ${step.author}` : ''}`}
                                        onClick={() => {
                                            if (!dragRef.current.hasDragged && idx !== activeIndex) {
                                                glideToIndex(idx);
                                            }
                                        }}
                                    >
                                        {step.node_type === 'hiatus' ? (
                                            <div className="dna-hiatus-medallion">
                                                <span className="dna-hiatus-medallion-tick is-top" aria-hidden="true" />
                                                <span className="dna-hiatus-medallion-era">
                                                    {step.year_display}
                                                </span>
                                                <span className="dna-hiatus-medallion-rule" aria-hidden="true" />
                                                <span className="dna-hiatus-medallion-role">
                                                    {step.dna_role}
                                                </span>
                                                <span className="dna-hiatus-medallion-tick is-bottom" aria-hidden="true" />
                                            </div>
                                        ) : (
                                            <DnaBookCover
                                                src={cover.src}
                                                title={step.title}
                                                author={step.author}
                                                year={step.year_display}
                                                seed={step.step_number}
                                                width={cover.width}
                                                height={cover.height}
                                                isAudiobookSquare={cover.isAudiobookSquare}
                                                eager={isInitialEager}
                                                priority={idx === 0 ? 'high' : idx <= 2 ? 'auto' : 'low'}
                                            />
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        {/* FLAT, LEVEL LOWER EDITORIAL STAGE (ALL 14 ARTICLES PERSISTENT IN DOM FOR SEO) */}
                        <div className="dna-editorial-stage">
                            {story.timeline.map((step, idx) => {
                                const isActive = idx === activeIndex;
                                const isCatalog = step.link_type === 'tlbc_review';
                                const isExternal = step.link_type === 'external_amazon';
                                const linkTabIndex = isActive ? 0 : -1;

                                return (
                                    <article
                                        key={step.step_number}
                                        className={`dna-editorial-entry${isActive ? ' is-active' : ''}`}
                                        aria-hidden={!isActive}
                                    >
                                        <p className="dna-meta-line">
                                            <span>{step.year_display}</span>
                                            <span aria-hidden="true"> · </span>
                                            <span>{step.dna_role}</span>
                                            {isCatalog && step.runtime && (
                                                <>
                                                    <span aria-hidden="true"> · </span>
                                                    <span>{step.runtime}</span>
                                                </>
                                            )}
                                            {isCatalog && step.audio_format && (
                                                <>
                                                    <span aria-hidden="true"> · </span>
                                                    <span>{step.audio_format}</span>
                                                </>
                                            )}
                                            {isExternal && step.external_format_note && (
                                                <>
                                                    <span aria-hidden="true"> · </span>
                                                    <span>{step.external_format_note}</span>
                                                </>
                                            )}
                                            {step.recurring_architect && (
                                                <>
                                                    <span aria-hidden="true"> · </span>
                                                    <span className="dna-meta-accent">★ Recurring Architect</span>
                                                </>
                                            )}
                                        </p>

                                        <h2 className="dna-entry-title">{step.title}</h2>
                                        {step.author && (
                                            <p className="dna-entry-author">by {step.author}</p>
                                        )}

                                        <p className="dna-entry-desc">{step.description}</p>

                                        {step.transition_from_previous && (
                                            <p className="dna-mutation-line">
                                                {step.transition_from_previous.mutation_note}
                                            </p>
                                        )}

                                        <div className="dna-entry-actions">
                                            {isCatalog && step.review_url && (
                                                <Link
                                                    to={toInternalSitePath(step.review_url)}
                                                    className="dna-cta-primary"
                                                    tabIndex={linkTabIndex}
                                                >
                                                    <span>Read Club Review</span>
                                                    <span aria-hidden="true">→</span>
                                                    <span className="sr-only"> of {step.title}</span>
                                                </Link>
                                            )}

                                            {isExternal && (
                                                <a
                                                    href={buildAmazonBookSearchUrl(
                                                        step.title,
                                                        step.author,
                                                        amazonDomain
                                                    )}
                                                    target="_blank"
                                                    rel="noopener noreferrer sponsored"
                                                    className="dna-cta-archival"
                                                    tabIndex={linkTabIndex}
                                                >
                                                    <span>Find Print / Kindle on Amazon</span>
                                                    <span aria-hidden="true">↗</span>
                                                    <span className="sr-only">
                                                        {' '}
                                                        for {step.title}
                                                        {step.author ? ` by ${step.author}` : ''}
                                                    </span>
                                                </a>
                                            )}

                                            {step.crossover_offshoot && (
                                                <Link
                                                    to={toInternalSitePath(step.crossover_offshoot.target_url)}
                                                    className="dna-crossover-branch"
                                                    tabIndex={linkTabIndex}
                                                >
                                                    <span>Explore the Crossover</span>
                                                    <span aria-hidden="true">→</span>
                                                    <strong>{step.crossover_offshoot.target_collection}</strong>
                                                </Link>
                                            )}
                                        </div>
                                    </article>
                                );
                            })}
                        </div>

                        <div className="dna-wheel-hint" aria-hidden="true">
                            Scroll · Drag Arc · ← → Keys
                        </div>
                    </div>
                </div>

                {/* END-OF-ARC FULL-BLEED PAYOFF CONVERSION SPREAD */}
                <section className="dna-payoff">
                    <div className="dna-payoff-inner">
                        <div className="dna-payoff-header">
                            <p className="dna-payoff-eyebrow">Where to Begin Listening</p>
                            <h2 className="dna-payoff-title">
                                The 3-Book {story.genre_name} Genre DNA
                            </h2>
                            <p className="dna-payoff-subtitle">
                                Three essential long-form audiobooks capturing the maker origins, watershed
                                mechanics, and full-cast zenith of {story.genre_name}.
                            </p>
                        </div>

                        <div className="dna-payoff-columns">
                            {story.payoff_dna_books.map((book, idx) => {
                                const matched = resolveCatalogBook(
                                    book.title,
                                    book.author,
                                    book.review_url
                                );
                                return (
                                    <article key={book.tier_label} className="dna-payoff-col">
                                        <p className="dna-payoff-tier">{book.tier_label}</p>
                                        <div className="dna-payoff-cover-wrap">
                                            <DnaBookCover
                                                src={matched?.coverUrl || null}
                                                title={book.title}
                                                author={book.author}
                                                year={String(book.firstPublished)}
                                                seed={idx + 20}
                                                width={500}
                                                height={500}
                                                isAudiobookSquare
                                            />
                                        </div>
                                        <h3 className="dna-payoff-book-title">{book.title}</h3>
                                        <p className="dna-payoff-book-author">
                                            {book.author} · {book.firstPublished}
                                        </p>
                                        <p className="dna-payoff-book-meta">
                                            {book.runtime} · {book.audio_format}
                                        </p>
                                        <p className="dna-payoff-focus">{book.dna_focus}</p>
                                        <Link
                                            to={toInternalSitePath(book.review_url)}
                                            className="dna-cta-primary"
                                        >
                                            <span>Read Club Review</span>
                                            <span aria-hidden="true">→</span>
                                            <span className="sr-only"> of {book.title}</span>
                                        </Link>
                                    </article>
                                );
                            })}
                        </div>

                        <div className="dna-payoff-footer-cta">
                            <Link to={toInternalSitePath(story.target_hub_url)} className="dna-hub-cta">
                                <span>Explore {story.genre_name} Hub</span>
                                <span aria-hidden="true">→</span>
                            </Link>

                            <button
                                type="button"
                                className="dna-restart-cue"
                                onClick={() => glideToIndex(0)}
                            >
                                ↑ Return to {story.timeline[0]?.year_display}
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};
