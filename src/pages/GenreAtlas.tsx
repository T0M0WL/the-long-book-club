import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { useSetHeaderTheme } from '../context/HeaderContext';
import {
    ATLAS_FAMILIES,
    AUDIO_FORMAT_FILTERS,
    getAllResolvedAtlasNodes,
    type AtlasFamilyId,
    type AudioFormatFilter,
    type ResolvedAtlasNode
} from '../data/genreAtlas';
import { getGenreDnaStory } from '../data/dna';

const NODE_W = 174;
const NODE_H = 62;

const wrapNodeTitle = (title: string, maxChars = 19): string[] => {
    if (title.length <= maxChars) return [title];
    const words = title.split(' ');
    const lines: string[] = [];
    let current = '';
    for (const word of words) {
        const next = current ? `${current} ${word}` : word;
        if (next.length > maxChars && current) {
            lines.push(current);
            current = word;
        } else {
            current = next;
        }
    }
    if (current) lines.push(current);
    if (lines.length > 2) {
        return [lines[0], lines.slice(1).join(' ')];
    }
    return lines;
};

export const GenreAtlas: React.FC = () => {
    useSetHeaderTheme({
        logoColor: 'var(--color-brand-forrest)',
        textColor: 'var(--color-brand-forrest)',
        hamburgerColor: 'var(--color-brand-forrest)',
        activeLink: 'collections',
        activeLinkBg: 'var(--color-brand-forrest)',
        activeLinkText: 'var(--color-brand-cloud)'
    });

    const [searchParams, setSearchParams] = useSearchParams();
    const heroImageRef = useRef<HTMLImageElement>(null);

    const allNodes = useMemo(() => getAllResolvedAtlasNodes(), []);
    const allNodesList = useMemo(() => Object.values(allNodes), [allNodes]);

    const initialNodeId = searchParams.get('node') || 'dark-academia';
    const initialNode = allNodes[initialNodeId] || allNodes['dark-academia'];

    const [activeFamily, setActiveFamily] = useState<AtlasFamilyId>(initialNode.family);
    const [activeNodeId, setActiveNodeId] = useState<string>(initialNode.id);
    const [activeFormat, setActiveFormat] = useState<AudioFormatFilter>('all');

    // Sync if ?node= query param changes
    useEffect(() => {
        const paramNode = searchParams.get('node');
        if (paramNode && allNodes[paramNode]) {
            setActiveFamily(allNodes[paramNode].family);
            setActiveNodeId(paramNode);
        }
    }, [searchParams, allNodes]);

    // Hero scroll scale effect
    useEffect(() => {
        let ticking = false;
        const handleScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    if (!heroImageRef.current) return;
                    const progress = Math.min(window.scrollY / window.innerHeight, 1);
                    heroImageRef.current.style.transform = `scale(${1 + progress * 0.5})`;
                    ticking = false;
                });
                ticking = true;
            }
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const selectFamily = (famId: AtlasFamilyId, targetNodeId?: string) => {
        setActiveFamily(famId);
        if (targetNodeId && allNodes[targetNodeId]) {
            setActiveNodeId(targetNodeId);
            setSearchParams({ node: targetNodeId }, { replace: true });
        } else {
            const firstInFamily = allNodesList.find(n => n.family === famId);
            if (firstInFamily) {
                setActiveNodeId(firstInFamily.id);
                setSearchParams({ node: firstInFamily.id }, { replace: true });
            }
        }
    };

    const selectNode = (nodeId: string) => {
        const target = allNodes[nodeId];
        if (!target) return;
        if (target.family !== activeFamily) {
            setActiveFamily(target.family);
        }
        setActiveNodeId(nodeId);
        setSearchParams({ node: nodeId }, { replace: true });
    };

    const familyNodes = useMemo(
        () => allNodesList.filter(n => n.family === activeFamily),
        [allNodesList, activeFamily]
    );

    const activeNode: ResolvedAtlasNode = allNodes[activeNodeId] || familyNodes[0];
    const currentFamilyMeta = ATLAS_FAMILIES.find(f => f.id === activeFamily)!;
    const activeDnaStory = import.meta.env.DEV
        ? (getGenreDnaStory(activeNode.id) ||
            getGenreDnaStory(activeNode.genreSlug) ||
            getGenreDnaStory(activeNode.collectionSlug))
        : undefined;

    const getCoords = (n: ResolvedAtlasNode) => ({
        x: n.x,
        y: n.y
    });

    const svgHeight = useMemo(() => {
        const maxBottom = familyNodes.reduce((acc, n) => {
            const leafBridgeExtra = n.children.length === 0 && n.bridges.length > 0
                ? 24 + n.bridges.length * 26
                : 0;
            return Math.max(acc, n.y + NODE_H / 2 + leafBridgeExtra);
        }, 320);
        return Math.max(360, maxBottom + 36);
    }, [familyNodes]);

    const scrollToAtlas = () => {
        const el = document.getElementById('atlas-workspace');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', overflowX: 'clip' }}>
            <SEO
                title="The Subgenre Atlas & Literary DNA Map"
                description="Explore our interactive genealogy of 32 audiobook subgenres—tracing origin stories, foundation classics, divergent schisms, and 20+ hour marathon listens."
                canonical="https://thelongbookclub.com/genre-atlas/"
                themeColor="#eae8da"
            />

            {/* HERO SECTION */}
            <section
                style={{
                    position: 'relative',
                    width: '100%',
                    minHeight: '560px',
                    padding: '10.5rem 1rem 7.5rem 1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    backgroundColor: '#eae8da',
                    marginBottom: '2rem',
                    overflow: 'hidden'
                }}
            >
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

                {/* Bottom Curved Paper Mask */}
                <div
                    style={{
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
                    }}
                />

                <div style={{ position: 'relative', zIndex: 2, maxWidth: '820px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div
                        style={{
                            display: 'inline-block',
                            padding: '0.35rem 1.2rem',
                            backgroundColor: 'var(--color-brand-forrest)',
                            color: 'var(--color-brand-cloud)',
                            borderRadius: '2rem',
                            fontSize: '0.78rem',
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: 700,
                            letterSpacing: '0.12em',
                            textTransform: 'uppercase',
                            marginBottom: '1.75rem'
                        }}
                    >
                        Interactive Literary Genealogy • 32 Subgenres
                    </div>

                    <h1
                        style={{
                            fontFamily: 'var(--font-heading)',
                            fontSize: 'clamp(3.2rem, 6vw, 4.75rem)',
                            color: 'var(--color-brand-forrest)',
                            marginBottom: '1rem',
                            lineHeight: 1.04,
                            fontWeight: 400,
                            opacity: 0.9
                        }}
                    >
                        The Subgenre Atlas
                    </h1>

                    <div
                        style={{
                            width: '50px',
                            height: '1px',
                            backgroundColor: 'var(--color-brand-forrest)',
                            margin: '1.25rem auto',
                            opacity: 0.6
                        }}
                    />

                    <p
                        style={{
                            fontFamily: 'var(--font-serif-accent)',
                            fontSize: 'clamp(1.15rem, 2vw, 1.38rem)',
                            color: 'var(--color-brand-forrest)',
                            maxWidth: '680px',
                            margin: '0 auto',
                            lineHeight: 1.6,
                            opacity: 0.95
                        }}
                    >
                        Genres don’t live in flat folders—they evolve through rebellions, schisms, and cross-pollinations. Trace every modern audiobook niche back to its classic roots, foundation texts, and 20+ hour marathon peaks.
                    </p>

                    <div
                        onClick={scrollToAtlas}
                        style={{
                            marginTop: '2.5rem',
                            cursor: 'pointer',
                            opacity: 0.8
                        }}
                    >
                        <img
                            src="/assets/down-chevron.svg"
                            alt="Scroll Down"
                            style={{
                                width: '44px',
                                height: 'auto',
                                filter: 'brightness(0) saturate(100%) invert(26%) sepia(13%) saturate(1989%) hue-rotate(106deg) brightness(96%) contrast(92%)'
                            }}
                        />
                    </div>
                </div>
            </section>

            {/* MAIN ATLAS WORKSPACE */}
            <div id="atlas-workspace" className="page-container" style={{ maxWidth: '1440px', margin: '0 auto', paddingBottom: '6rem' }}>

                {/* STEP 1 & 2 CONTROL BAR: Root Families + Audio Format Lens */}
                <div
                    style={{
                        backgroundColor: '#f2f1e7',
                        border: '1px solid rgba(44, 81, 67, 0.16)',
                        borderRadius: '14px',
                        padding: '1.5rem 1.75rem',
                        marginBottom: '2.5rem',
                        textAlign: 'left'
                    }}
                >
                    <div className="atlas-controls-grid">
                        {/* 1. Root Family Selector */}
                        <div>
                            <div
                                style={{
                                    fontFamily: 'Inter, sans-serif',
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    letterSpacing: '0.12em',
                                    textTransform: 'uppercase',
                                    color: 'var(--color-brand-forrest)',
                                    marginBottom: '0.75rem'
                                }}
                            >
                                1. Select a Classic Root Family
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                {ATLAS_FAMILIES.map(fam => {
                                    const isSelected = activeFamily === fam.id;
                                    return (
                                        <button
                                            key={fam.id}
                                            onClick={() => selectFamily(fam.id)}
                                            style={{
                                                fontFamily: 'var(--font-serif-accent)',
                                                fontStyle: 'italic',
                                                fontSize: '0.98rem',
                                                padding: '0.55rem 1.15rem',
                                                borderRadius: '999px',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s ease',
                                                backgroundColor: isSelected ? 'var(--color-brand-forrest)' : '#fff',
                                                color: isSelected ? 'var(--color-brand-cloud)' : 'var(--color-brand-forrest)',
                                                border: isSelected ? '2px solid var(--color-brand-coral)' : '1px solid rgba(44, 81, 67, 0.22)',
                                                fontWeight: isSelected ? 600 : 400
                                            }}
                                        >
                                            <span style={{ fontFamily: 'Inter, sans-serif', fontStyle: 'normal', fontSize: '0.72rem', fontWeight: 700, opacity: 0.75, marginRight: '0.35rem' }}>
                                                {fam.number}
                                            </span>
                                            {fam.shortTitle}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* 2. Audio Format Highlighter Lens */}
                        <div>
                            <div
                                style={{
                                    fontFamily: 'Inter, sans-serif',
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    letterSpacing: '0.12em',
                                    textTransform: 'uppercase',
                                    color: 'var(--color-brand-forrest)',
                                    marginBottom: '0.75rem'
                                }}
                            >
                                2. Audio Format Highlighter Lens
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                                {AUDIO_FORMAT_FILTERS.map(fmt => {
                                    const isSelected = activeFormat === fmt.id;
                                    return (
                                        <button
                                            key={fmt.id}
                                            onClick={() => setActiveFormat(fmt.id)}
                                            style={{
                                                fontFamily: 'Inter, sans-serif',
                                                fontSize: '0.78rem',
                                                fontWeight: 600,
                                                padding: '0.45rem 0.9rem',
                                                borderRadius: '999px',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s ease',
                                                backgroundColor: isSelected ? 'var(--color-brand-coral)' : '#fff',
                                                color: isSelected ? '#fff' : 'var(--color-brand-slate)',
                                                border: isSelected ? '1px solid var(--color-brand-coral)' : '1px solid rgba(44, 81, 67, 0.18)'
                                            }}
                                        >
                                            {fmt.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ACTIVE FAMILY HEADER */}
                <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
                    <h2
                        style={{
                            fontFamily: 'var(--font-serif-accent), Lora, Georgia, serif',
                            fontStyle: 'italic',
                            fontWeight: 400,
                            fontSize: 'clamp(1.85rem, 3vw, 2.45rem)',
                            color: 'var(--color-brand-forrest)',
                            margin: '0 0 0.5rem 0',
                            lineHeight: 1.2
                        }}
                    >
                        {currentFamilyMeta.title}
                    </h2>
                    <p
                        style={{
                            fontFamily: 'var(--font-body)',
                            fontSize: '1rem',
                            color: 'var(--color-brand-slate)',
                            maxWidth: '680px',
                            margin: '0 auto 1.25rem auto'
                        }}
                    >
                        {currentFamilyMeta.subtitle}
                    </p>
                    <div
                        style={{
                            width: '42px',
                            height: '1px',
                            backgroundColor: 'var(--color-brand-forrest)',
                            margin: '0 auto',
                            opacity: 0.55
                        }}
                    />
                </div>

                {/* DESKTOP SPLIT ATLAS (> 960px): Interactive SVG Tree + Sticky Curved Dossier */}
                <div className="atlas-desktop-split">

                    {/* LEFT COLUMN: Interactive SVG Genealogy Tree */}
                    <div
                        style={{
                            backgroundColor: '#f2f1e7',
                            border: '1px solid rgba(44, 81, 67, 0.16)',
                            borderRadius: '14px',
                            padding: '1.5rem',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'flex-start'
                        }}
                    >
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: '0.5rem',
                                borderBottom: '1px solid rgba(44, 81, 67, 0.12)',
                                paddingBottom: '0.75rem',
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                letterSpacing: '0.1em',
                                textTransform: 'uppercase',
                                color: 'var(--color-brand-slate)',
                                opacity: 0.8
                            }}
                        >
                            <span>Top-Down Literary Genealogy</span>
                            <span style={{ fontWeight: 600, opacity: 0.85 }}>
                                Classic Root &darr; 1st-Gen Evolution &darr; Modern Niches
                            </span>
                        </div>

                        <div style={{ width: '100%', position: 'relative', margin: '0.75rem 0' }}>
                            <svg
                                viewBox={`0 0 860 ${svgHeight}`}
                                style={{ width: '100%', height: 'auto', display: 'block', userSelect: 'none' }}
                            >
                                {/* 1. Parent -> Child Vertical Curved Bezier Branches */}
                                {familyNodes.map(n => {
                                    const p1 = getCoords(n);
                                    return n.children.map(cid => {
                                        const child = allNodes[cid];
                                        if (!child || child.family !== activeFamily) return null;
                                        const p2 = getCoords(child);
                                        const startY = p1.y + NODE_H / 2;
                                        const endY = p2.y - NODE_H / 2;
                                        const midY = (startY + endY) / 2;
                                        const isHighlighted = activeNode.id === n.id || activeNode.id === child.id;
                                        return (
                                            <g key={`${n.id}-${cid}`}>
                                                <path
                                                    d={`M ${p1.x} ${startY} C ${p1.x} ${midY}, ${p2.x} ${midY}, ${p2.x} ${endY}`}
                                                    fill="none"
                                                    stroke={isHighlighted ? '#ed835e' : 'rgba(44, 81, 67, 0.34)'}
                                                    strokeWidth={isHighlighted ? 2.6 : 1.75}
                                                />
                                                <circle
                                                    cx={p2.x}
                                                    cy={endY}
                                                    r={isHighlighted ? 3.5 : 2.5}
                                                    fill={isHighlighted ? '#ed835e' : 'rgba(44, 81, 67, 0.45)'}
                                                />
                                            </g>
                                        );
                                    });
                                })}

                                {/* 2. Cross-Tree Bridge Pills */}
                                {familyNodes.map(n => {
                                    const p1 = getCoords(n);
                                    const isLeaf = n.children.length === 0;
                                    return n.bridges.map((b, idx) => {
                                        const bx = isLeaf ? p1.x : p1.x + NODE_W / 2 + 68;
                                        const by = isLeaf
                                            ? p1.y + NODE_H / 2 + 24 + idx * 26
                                            : p1.y + idx * 26;
                                        const lineStartX = isLeaf ? p1.x : p1.x + NODE_W / 2;
                                        const lineStartY = isLeaf ? p1.y + NODE_H / 2 : p1.y;
                                        const lineEndX = isLeaf ? bx : bx - 57;
                                        const lineEndY = isLeaf ? by - 11 : by;
                                        return (
                                            <g
                                                key={`${n.id}-bridge-${b.targetId}`}
                                                onClick={() => selectFamily(b.family, b.targetId)}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                <line
                                                    x1={lineStartX}
                                                    y1={lineStartY}
                                                    x2={lineEndX}
                                                    y2={lineEndY}
                                                    stroke="#2c5143"
                                                    strokeWidth="1.25"
                                                    strokeDasharray="4 3"
                                                    opacity="0.55"
                                                />
                                                <rect
                                                    x={bx - 58}
                                                    y={by - 11}
                                                    width="116"
                                                    height="22"
                                                    rx="11"
                                                    fill="#fff"
                                                    stroke="rgba(44, 81, 67, 0.35)"
                                                />
                                                <text
                                                    x={bx}
                                                    y={by + 3.5}
                                                    textAnchor="middle"
                                                    fill="#2c5143"
                                                    fontSize="9.5"
                                                    fontFamily="Inter, sans-serif"
                                                    fontWeight="600"
                                                >
                                                    &#8644; {b.label}
                                                </text>
                                            </g>
                                        );
                                    });
                                })}

                                {/* 3. Genre Nodes (Top-Down Cards) */}
                                {familyNodes.map(n => {
                                    const { x, y } = getCoords(n);
                                    const isSelected = activeNode.id === n.id;
                                    const matchesFormat = n.activeFormats.has(activeFormat);
                                    const nodeColor = n.isLiveCollection
                                        ? '#2c5143'
                                        : n.isPipeline
                                            ? '#d97706'
                                            : '#ed835e';
                                    const titleLines = wrapNodeTitle(n.title);
                                    const cardLeft = x - NODE_W / 2;
                                    const cardTop = y - NODE_H / 2;

                                    return (
                                        <g
                                            key={n.id}
                                            onClick={() => selectNode(n.id)}
                                            style={{ cursor: 'pointer', transition: 'opacity 0.25s ease' }}
                                            opacity={matchesFormat ? 1 : 0.22}
                                        >
                                            {isSelected && (
                                                <rect
                                                    x={cardLeft - 5}
                                                    y={cardTop - 5}
                                                    width={NODE_W + 10}
                                                    height={NODE_H + 10}
                                                    rx="14"
                                                    fill="#ed835e"
                                                    opacity="0.18"
                                                />
                                            )}
                                            <rect
                                                x={cardLeft}
                                                y={cardTop}
                                                width={NODE_W}
                                                height={NODE_H}
                                                rx="10"
                                                fill={isSelected ? '#fffaf7' : '#ffffff'}
                                                stroke={isSelected ? '#ed835e' : 'rgba(44, 81, 67, 0.25)'}
                                                strokeWidth={isSelected ? 2.4 : 1.25}
                                            />
                                            {/* Status Accent Dot */}
                                            <circle
                                                cx={cardLeft + 14}
                                                cy={cardTop + 14}
                                                r="4.5"
                                                fill={nodeColor}
                                            />
                                            {/* Book Count / Pipeline Pill */}
                                            <text
                                                x={x + NODE_W / 2 - 12}
                                                y={cardTop + 17}
                                                textAnchor="end"
                                                fill="#353d3d"
                                                fontFamily="Inter, sans-serif"
                                                fontSize="9"
                                                fontWeight="700"
                                                letterSpacing="0.04em"
                                                opacity="0.72"
                                            >
                                                {n.isPipeline ? 'PIPELINE' : `${n.bookCount} BOOKS`}
                                            </text>
                                            {/* 1 or 2-line Node Title */}
                                            {titleLines.length === 1 ? (
                                                <text
                                                    x={x}
                                                    y={y + 11}
                                                    textAnchor="middle"
                                                    fill="#2c5143"
                                                    fontFamily="Lora, Georgia, serif"
                                                    fontStyle="italic"
                                                    fontSize="12.5"
                                                    fontWeight={isSelected ? '700' : '600'}
                                                >
                                                    {titleLines[0]}
                                                </text>
                                            ) : (
                                                <>
                                                    <text
                                                        x={x}
                                                        y={y + 3}
                                                        textAnchor="middle"
                                                        fill="#2c5143"
                                                        fontFamily="Lora, Georgia, serif"
                                                        fontStyle="italic"
                                                        fontSize="11.8"
                                                        fontWeight={isSelected ? '700' : '600'}
                                                    >
                                                        {titleLines[0]}
                                                    </text>
                                                    <text
                                                        x={x}
                                                        y={y + 17}
                                                        textAnchor="middle"
                                                        fill="#2c5143"
                                                        fontFamily="Lora, Georgia, serif"
                                                        fontStyle="italic"
                                                        fontSize="11.8"
                                                        fontWeight={isSelected ? '700' : '600'}
                                                    >
                                                        {titleLines[1]}
                                                    </text>
                                                </>
                                            )}
                                        </g>
                                    );
                                })}
                            </svg>
                        </div>

                        {/* Map Legend */}
                        <div
                            style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '0.75rem',
                                paddingTop: '0.85rem',
                                borderTop: '1px solid rgba(44, 81, 67, 0.12)',
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '0.75rem',
                                color: 'var(--color-brand-slate)'
                            }}
                        >
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.15rem', alignItems: 'center' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#2c5143', display: 'inline-block' }} />
                                    Live Curated Collection
                                </span>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#ed835e', display: 'inline-block' }} />
                                    Live Genre Hub
                                </span>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#d97706', display: 'inline-block' }} />
                                    Pipeline Collection
                                </span>
                            </div>
                            <span style={{ fontWeight: 600, color: 'var(--color-brand-forrest)' }}>
                                Click any node to inspect its 3-Book DNA
                            </span>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Sticky Curved Genre DNA Dossier Card */}
                    <aside style={{ textAlign: 'left' }}>
                        <div style={{ position: 'sticky', top: '90px' }}>
                            {/* Top Curve */}
                            <img
                                src="/assets/Collections-Cards-Gfx/collectionsCard_bottom-Curve.svg"
                                alt=""
                                style={{
                                    width: '100%',
                                    display: 'block',
                                    transform: 'scaleY(-1)',
                                    filter: 'brightness(0) invert(1)',
                                    marginBottom: '-1px',
                                    pointerEvents: 'none'
                                }}
                            />

                            <div
                                style={{
                                    backgroundColor: '#fff',
                                    padding: '1.85rem 1.75rem 1.75rem 1.75rem'
                                }}
                            >
                                {/* Status + Era Header */}
                                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                                    <span
                                        style={{
                                            display: 'inline-block',
                                            backgroundColor: activeNode.isPipeline ? '#fef3c7' : 'var(--color-brand-forrest)',
                                            color: activeNode.isPipeline ? '#92400e' : '#fff',
                                            fontFamily: 'Inter, sans-serif',
                                            fontSize: '0.68rem',
                                            fontWeight: 700,
                                            letterSpacing: '0.08em',
                                            textTransform: 'uppercase',
                                            padding: '0.3rem 0.75rem',
                                            borderRadius: '999px'
                                        }}
                                    >
                                        {activeNode.isLiveCollection
                                            ? `LIVE COLLECTION • ${activeNode.bookCount} BOOKS`
                                            : activeNode.isPipeline
                                                ? 'PIPELINE SUBGENRE'
                                                : `LIVE GENRE HUB • ${activeNode.bookCount} BOOKS`}
                                    </span>
                                    <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.75rem', color: 'var(--color-brand-slate)', opacity: 0.8 }}>
                                        {activeNode.era}
                                    </span>
                                </div>

                                {/* Genre Title */}
                                <h3
                                    style={{
                                        fontFamily: 'var(--font-serif-accent), Lora, Georgia, serif',
                                        fontStyle: 'italic',
                                        fontWeight: 400,
                                        fontSize: '2.1rem',
                                        color: 'var(--color-brand-forrest)',
                                        margin: '0 0 0.35rem 0',
                                        lineHeight: 1.15
                                    }}
                                >
                                    {activeNode.title}
                                </h3>

                                {activeNode.coinedBy && (
                                    <div style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-brand-coral)', marginBottom: '1rem' }}>
                                        Key Architects / Coinage: {activeNode.coinedBy}
                                    </div>
                                )}

                                {/* Origin & Schism Notes */}
                                <div
                                    style={{
                                        borderTop: '1px solid rgba(44, 81, 67, 0.12)',
                                        borderBottom: '1px solid rgba(44, 81, 67, 0.12)',
                                        padding: '1rem 0',
                                        marginBottom: '1.25rem',
                                        fontFamily: 'var(--font-body)',
                                        fontSize: '0.92rem',
                                        lineHeight: 1.58,
                                        color: 'var(--color-brand-slate)'
                                    }}
                                >
                                    <p style={{ margin: '0 0 0.65rem 0' }}>
                                        <strong style={{ color: 'var(--color-brand-forrest)' }}>Origin Story:</strong> {activeNode.originStory}
                                    </p>
                                    <p style={{ margin: 0 }}>
                                        <strong style={{ color: 'var(--color-brand-forrest)' }}>Divergent Path:</strong> {activeNode.divergenceNote}
                                    </p>
                                </div>

                                {/* THE 3-BOOK GENRE DNA TRIO */}
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            marginBottom: '0.75rem'
                                        }}
                                    >
                                        <span
                                            style={{
                                                fontFamily: 'Inter, sans-serif',
                                                fontSize: '0.72rem',
                                                fontWeight: 700,
                                                letterSpacing: '0.1em',
                                                textTransform: 'uppercase',
                                                color: 'var(--color-brand-forrest)'
                                            }}
                                        >
                                            The {activeNode.resolvedDnaBooks.length}-Book Genre DNA
                                        </span>
                                        {activeNode.resolvedDnaBooks.length === 2 && (
                                            <span style={{ fontFamily: 'var(--font-serif-accent)', fontStyle: 'italic', fontSize: '0.78rem', color: 'var(--color-brand-slate)', opacity: 0.75 }}>
                                                Origin &amp; Marathon merged
                                            </span>
                                        )}
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                                        {activeNode.resolvedDnaBooks.map((b, idx) => {
                                            const rowContent = (
                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '0.85rem',
                                                        backgroundColor: '#f2f1e7',
                                                        border: '1px solid rgba(44, 81, 67, 0.14)',
                                                        borderRadius: '8px',
                                                        padding: '0.7rem 0.85rem',
                                                        transition: 'transform 0.2s ease'
                                                    }}
                                                >
                                                    {b.coverUrl ? (
                                                        <img
                                                            src={b.coverUrl}
                                                            alt={b.title}
                                                            loading="lazy"
                                                            style={{
                                                                width: '52px',
                                                                height: '52px',
                                                                objectFit: 'cover',
                                                                borderRadius: '4px',
                                                                flexShrink: 0
                                                            }}
                                                        />
                                                    ) : (
                                                        <div
                                                            style={{
                                                                width: '52px',
                                                                height: '52px',
                                                                borderRadius: '4px',
                                                                backgroundColor: 'var(--color-brand-forrest)',
                                                                color: 'var(--color-brand-cloud)',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                fontFamily: 'var(--font-serif-accent)',
                                                                fontStyle: 'italic',
                                                                fontSize: '0.75rem',
                                                                textAlign: 'center',
                                                                padding: '0.2rem',
                                                                flexShrink: 0
                                                            }}
                                                        >
                                                            Classic
                                                        </div>
                                                    )}

                                                    <div style={{ flex: 1, minWidth: 0 }}>
                                                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.35rem 0.45rem', marginBottom: '0.15rem' }}>
                                                            <span
                                                                style={{
                                                                    fontFamily: 'Inter, sans-serif',
                                                                    fontSize: '0.65rem',
                                                                    fontWeight: 700,
                                                                    textTransform: 'uppercase',
                                                                    letterSpacing: '0.06em',
                                                                    color: 'var(--color-brand-coral)'
                                                                }}
                                                            >
                                                                {idx + 1}. {b.role}
                                                            </span>
                                                            <span
                                                                style={{
                                                                    fontFamily: 'Inter, sans-serif',
                                                                    fontSize: '0.68rem',
                                                                    fontWeight: 600,
                                                                    backgroundColor: '#fff',
                                                                    padding: '0.05rem 0.4rem',
                                                                    borderRadius: '4px',
                                                                    color: 'var(--color-brand-forrest)',
                                                                    whiteSpace: 'nowrap',
                                                                    flexShrink: 0
                                                                }}
                                                            >
                                                                {b.length}
                                                            </span>
                                                        </div>
                                                        <div
                                                            style={{
                                                                fontFamily: 'var(--font-serif-accent)',
                                                                fontStyle: 'italic',
                                                                fontSize: '1rem',
                                                                fontWeight: 600,
                                                                color: 'var(--color-brand-forrest)',
                                                                whiteSpace: 'nowrap',
                                                                overflow: 'hidden',
                                                                textOverflow: 'ellipsis'
                                                            }}
                                                        >
                                                            {b.title}
                                                        </div>
                                                        <div style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.75rem', color: 'var(--color-brand-slate)', opacity: 0.85 }}>
                                                            {b.author}
                                                        </div>
                                                    </div>

                                                    <div
                                                        style={{
                                                            fontFamily: 'Inter, sans-serif',
                                                            fontSize: '0.72rem',
                                                            fontWeight: 700,
                                                            color: b.isOnSite ? 'var(--color-brand-forrest)' : 'var(--color-brand-coral)',
                                                            flexShrink: 0
                                                        }}
                                                    >
                                                        {b.isOnSite ? 'Review →' : 'Audible ↗'}
                                                    </div>
                                                </div>
                                            );

                                            return b.isOnSite && b.internalUrl ? (
                                                <Link key={b.title} to={b.internalUrl} style={{ textDecoration: 'none', color: 'inherit' }}>
                                                    {rowContent}
                                                </Link>
                                            ) : (
                                                <a
                                                    key={b.title}
                                                    href={b.externalUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer nofollow"
                                                    style={{ textDecoration: 'none', color: 'inherit' }}
                                                >
                                                    {rowContent}
                                                </a>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                    {activeDnaStory && (
                                        <Link
                                            to={`/dna/${activeDnaStory.genre_slug}/`}
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                width: '100%',
                                                backgroundColor: 'var(--color-brand-forrest)',
                                                color: 'var(--color-brand-cloud)',
                                                fontFamily: 'var(--font-serif-accent)',
                                                fontSize: '1rem',
                                                padding: '0.75rem 1.5rem',
                                                borderRadius: '999px',
                                                textDecoration: 'none',
                                                boxSizing: 'border-box'
                                            }}
                                        >
                                            Launch Interactive {activeDnaStory.genre_name} DNA Story →
                                        </Link>
                                    )}

                                    <Link
                                        to={activeNode.targetUrl}
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            width: '100%',
                                            backgroundColor: 'var(--color-brand-coral)',
                                            color: '#fff',
                                            fontFamily: 'var(--font-serif-accent)',
                                            fontSize: '1rem',
                                            padding: '0.75rem 1.5rem',
                                            borderRadius: '999px',
                                            textDecoration: 'none',
                                            boxSizing: 'border-box'
                                        }}
                                    >
                                        {activeNode.isLiveCollection
                                            ? `Explore ${activeNode.title} Collection →`
                                            : `Browse ${activeNode.title} Shelf →`}
                                    </Link>

                                    {activeNode.matchedJournal && (
                                        <Link
                                            to={`/journal/${activeNode.matchedJournal.slug}/`}
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                width: '100%',
                                                backgroundColor: '#f2f1e7',
                                                color: 'var(--color-brand-forrest)',
                                                border: '1px solid rgba(44, 81, 67, 0.25)',
                                                fontFamily: 'Inter, sans-serif',
                                                fontSize: '0.82rem',
                                                fontWeight: 600,
                                                padding: '0.6rem 1.25rem',
                                                borderRadius: '999px',
                                                textDecoration: 'none',
                                                boxSizing: 'border-box'
                                            }}
                                        >
                                            Read Our Journal Deep-Dive &rarr;
                                        </Link>
                                    )}
                                </div>
                            </div>

                            {/* Bottom Curve */}
                            <img
                                src="/assets/Collections-Cards-Gfx/collectionsCard_bottom-Curve.svg"
                                alt=""
                                style={{
                                    width: '100%',
                                    display: 'block',
                                    filter: 'brightness(0) invert(1)',
                                    marginTop: '-1px',
                                    pointerEvents: 'none'
                                }}
                            />
                        </div>
                    </aside>
                </div>

                {/* MOBILE RESPONSIVE TUBE-MAP ACCORDION (<= 960px) */}
                <div className="atlas-mobile-timeline">
                    {familyNodes.map(n => {
                        const isOpen = activeNode.id === n.id;
                        return (
                            <div
                                key={n.id}
                                style={{
                                    backgroundColor: isOpen ? '#fff' : '#f2f1e7',
                                    border: isOpen ? '2px solid var(--color-brand-coral)' : '1px solid rgba(44, 81, 67, 0.18)',
                                    borderRadius: '12px',
                                    overflow: 'hidden',
                                    marginBottom: '0.85rem',
                                    textAlign: 'left'
                                }}
                            >
                                <button
                                    onClick={() => selectNode(n.id)}
                                    style={{
                                        width: '100%',
                                        padding: '1rem 1.15rem',
                                        background: 'none',
                                        border: 'none',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        cursor: 'pointer',
                                        textAlign: 'left'
                                    }}
                                >
                                    <div>
                                        <div style={{ fontFamily: 'var(--font-serif-accent)', fontStyle: 'italic', fontSize: '1.2rem', color: 'var(--color-brand-forrest)', fontWeight: 500 }}>
                                            {n.title}
                                        </div>
                                        <div style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.75rem', color: 'var(--color-brand-slate)', opacity: 0.8 }}>
                                            {n.era} • {n.isPipeline ? 'Pipeline' : `${n.bookCount} Books`}
                                        </div>
                                    </div>
                                    <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-brand-coral)' }}>
                                        {isOpen ? '−' : '+'}
                                    </span>
                                </button>

                                {isOpen && (
                                    <div style={{ padding: '0 1.15rem 1.25rem 1.15rem', borderTop: '1px solid rgba(44, 81, 67, 0.12)' }}>
                                        <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', lineHeight: 1.55, color: 'var(--color-brand-slate)', margin: '0.85rem 0' }}>
                                            {n.originStory}
                                        </p>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                                            {n.resolvedDnaBooks.map((b, idx) => (
                                                <div
                                                    key={b.title}
                                                    style={{
                                                        backgroundColor: '#f2f1e7',
                                                        borderRadius: '6px',
                                                        padding: '0.6rem 0.75rem',
                                                        fontSize: '0.82rem'
                                                    }}
                                                >
                                                    <strong style={{ color: 'var(--color-brand-coral)', textTransform: 'uppercase', fontSize: '0.68rem', display: 'block' }}>
                                                        {idx + 1}. {b.role} ({b.length})
                                                    </strong>
                                                    <span style={{ fontFamily: 'var(--font-serif-accent)', fontStyle: 'italic', fontWeight: 600, color: 'var(--color-brand-forrest)' }}>
                                                        {b.title}
                                                    </span>{' '}
                                                    — {b.author}
                                                </div>
                                            ))}
                                        </div>
                                        {(() => {
                                            const nodeDna = import.meta.env.DEV
                                                ? (getGenreDnaStory(n.id) ||
                                                    getGenreDnaStory(n.genreSlug) ||
                                                    getGenreDnaStory(n.collectionSlug))
                                                : undefined;
                                            return nodeDna ? (
                                                <Link
                                                    to={`/dna/${nodeDna.genre_slug}/`}
                                                    style={{
                                                        display: 'block',
                                                        textAlign: 'center',
                                                        backgroundColor: 'var(--color-brand-forrest)',
                                                        color: 'var(--color-brand-cloud)',
                                                        fontFamily: 'var(--font-serif-accent)',
                                                        padding: '0.65rem 1rem',
                                                        borderRadius: '999px',
                                                        textDecoration: 'none',
                                                        marginBottom: '0.55rem'
                                                    }}
                                                >
                                                    Launch Interactive {nodeDna.genre_name} DNA Story &rarr;
                                                </Link>
                                            ) : null;
                                        })()}
                                        <Link
                                            to={n.targetUrl}
                                            style={{
                                                display: 'block',
                                                textAlign: 'center',
                                                backgroundColor: 'var(--color-brand-coral)',
                                                color: '#fff',
                                                fontFamily: 'var(--font-serif-accent)',
                                                padding: '0.65rem 1rem',
                                                borderRadius: '999px',
                                                textDecoration: 'none'
                                            }}
                                        >
                                            Explore {n.title} &rarr;
                                        </Link>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            <style>{`
                .atlas-controls-grid {
                    display: grid;
                    grid-template-columns: 3fr 2fr;
                    gap: 2rem;
                    align-items: start;
                }
                .atlas-desktop-split {
                    display: grid;
                    grid-template-columns: minmax(0, 1fr) 430px;
                    gap: 2rem;
                    align-items: stretch;
                }
                .atlas-mobile-timeline {
                    display: none;
                }
                @media (max-width: 960px) {
                    .atlas-controls-grid {
                        grid-template-columns: 1fr;
                        gap: 1.25rem;
                    }
                    .atlas-desktop-split {
                        display: none;
                    }
                    .atlas-mobile-timeline {
                        display: block;
                    }
                }
            `}</style>
        </div>
    );
};
