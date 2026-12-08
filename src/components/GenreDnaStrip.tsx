import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
    getAllResolvedAtlasNodes,
    type ResolvedAtlasNode
} from '../data/genreAtlas';

interface GenreDnaStripProps {
    node: ResolvedAtlasNode;
    mode: 'collection' | 'genre';
}

export const GenreDnaStrip: React.FC<GenreDnaStripProps> = ({ node, mode }) => {
    const allNodes = useMemo(() => getAllResolvedAtlasNodes(), []);

    const parentNodes = node.parents.map(pid => allNodes[pid]).filter(Boolean);
    const childNodes = node.children.map(cid => allNodes[cid]).filter(Boolean);
    const bridgeNodes = node.bridges.map(b => ({
        ...b,
        resolved: allNodes[b.targetId]
    })).filter(b => b.resolved);

    if (mode === 'collection') {
        const primaryParent = parentNodes[0];
        const nextBranches = [
            ...childNodes.map(c => ({ id: c.id, title: c.title, url: `/genre-atlas/?node=${c.id}` })),
            ...bridgeNodes.map(b => ({ id: b.targetId, title: b.label, url: `/genre-atlas/?node=${b.targetId}` }))
        ];

        return (
            <div
                style={{
                    maxWidth: '960px',
                    margin: '0 auto 3.5rem auto',
                    backgroundColor: '#f2f1e7',
                    border: '1px solid rgba(44, 81, 67, 0.16)',
                    borderRadius: '12px',
                    padding: '1.25rem 1.5rem',
                    boxSizing: 'border-box'
                }}
            >
                {/* Header Row */}
                <div
                    style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        paddingBottom: '0.85rem',
                        marginBottom: '1rem',
                        borderBottom: '1px solid rgba(44, 81, 67, 0.12)'
                    }}
                >
                    <div
                        style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            letterSpacing: '0.12em',
                            textTransform: 'uppercase',
                            color: 'var(--color-brand-forrest)'
                        }}
                    >
                        GENRE DNA &amp; LITERARY LINEAGE {node.coinedBy ? `• ${node.coinedBy}` : ''}
                    </div>
                    <Link
                        to={`/genre-atlas/?node=${node.id}`}
                        style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            color: 'var(--color-brand-coral)',
                            textDecoration: 'underline',
                            textUnderlineOffset: '3px'
                        }}
                    >
                        Explore in Full Genre Atlas &rarr;
                    </Link>
                </div>

                {/* 3-Step Lineage Grid */}
                <div className="dna-strip-grid">
                    {/* 1. Root Ancestor */}
                    <div
                        style={{
                            backgroundColor: 'rgba(255,255,255,0.75)',
                            border: '1px solid rgba(44, 81, 67, 0.12)',
                            borderRadius: '8px',
                            padding: '0.85rem 1rem',
                            textAlign: 'left'
                        }}
                    >
                        <div
                            style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.08em',
                                color: 'var(--color-brand-slate)',
                                opacity: 0.75,
                                marginBottom: '0.25rem'
                            }}
                        >
                            &larr; Root Ancestor
                        </div>
                        {primaryParent ? (
                            <Link
                                to={`/genre-atlas/?node=${primaryParent.id}`}
                                style={{
                                    fontFamily: 'var(--font-serif-accent)',
                                    fontStyle: 'italic',
                                    fontSize: '1.05rem',
                                    color: 'var(--color-brand-forrest)',
                                    textDecoration: 'none',
                                    fontWeight: 500,
                                    display: 'block'
                                }}
                            >
                                {primaryParent.title}
                            </Link>
                        ) : (
                            <div
                                style={{
                                    fontFamily: 'var(--font-serif-accent)',
                                    fontStyle: 'italic',
                                    fontSize: '1.05rem',
                                    color: 'var(--color-brand-forrest)',
                                    fontWeight: 500
                                }}
                            >
                                Primary Classic Root
                            </div>
                        )}
                        <div
                            style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '0.75rem',
                                color: 'var(--color-brand-slate)',
                                opacity: 0.8,
                                marginTop: '0.2rem'
                            }}
                        >
                            {primaryParent ? primaryParent.era : node.era}
                        </div>
                    </div>

                    {/* 2. Current Node */}
                    <div
                        style={{
                            backgroundColor: 'var(--color-brand-forrest)',
                            border: '2px solid var(--color-brand-coral)',
                            borderRadius: '8px',
                            padding: '0.85rem 1rem',
                            textAlign: 'center',
                            color: 'var(--color-brand-cloud)'
                        }}
                    >
                        <div
                            style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.1em',
                                color: 'var(--color-brand-coral)',
                                marginBottom: '0.2rem'
                            }}
                        >
                            You Are Here
                        </div>
                        <div
                            style={{
                                fontFamily: 'var(--font-serif-accent)',
                                fontStyle: 'italic',
                                fontSize: '1.15rem',
                                fontWeight: 400
                            }}
                        >
                            {node.title}
                        </div>
                        <div
                            style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '0.75rem',
                                opacity: 0.85,
                                marginTop: '0.2rem'
                            }}
                        >
                            {node.bookCount} Curated Long Listens
                        </div>
                    </div>

                    {/* 3. Evolved Into / Crossovers */}
                    <div
                        style={{
                            backgroundColor: 'rgba(255,255,255,0.75)',
                            border: '1px solid rgba(44, 81, 67, 0.12)',
                            borderRadius: '8px',
                            padding: '0.85rem 1rem',
                            textAlign: 'left'
                        }}
                    >
                        <div
                            style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.08em',
                                color: 'var(--color-brand-slate)',
                                opacity: 0.75,
                                marginBottom: '0.35rem'
                            }}
                        >
                            &#8644; Connected Branches
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                            {nextBranches.length > 0 ? (
                                nextBranches.slice(0, 3).map(b => (
                                    <Link
                                        key={b.id}
                                        to={b.url}
                                        style={{
                                            fontFamily: 'var(--font-serif-accent)',
                                            fontStyle: 'italic',
                                            fontSize: '0.9rem',
                                            color: 'var(--color-brand-forrest)',
                                            backgroundColor: '#f2f1e7',
                                            padding: '0.15rem 0.55rem',
                                            borderRadius: '999px',
                                            border: '1px solid rgba(44, 81, 67, 0.2)',
                                            textDecoration: 'none'
                                        }}
                                    >
                                        {b.title} &rarr;
                                    </Link>
                                ))
                            ) : (
                                <Link
                                    to={`/genre-atlas/?node=${node.id}`}
                                    style={{
                                        fontFamily: 'var(--font-serif-accent)',
                                        fontStyle: 'italic',
                                        fontSize: '0.95rem',
                                        color: 'var(--color-brand-forrest)',
                                        textDecoration: 'underline'
                                    }}
                                >
                                    View full family tree &rarr;
                                </Link>
                            )}
                        </div>
                    </div>
                </div>

                <style>{`
                    .dna-strip-grid {
                        display: grid;
                        grid-template-columns: repeat(3, 1fr);
                        gap: 0.85rem;
                        align-items: stretch;
                    }
                    @media (max-width: 768px) {
                        .dna-strip-grid {
                            grid-template-columns: 1fr;
                        }
                    }
                `}</style>
            </div>
        );
    }

    // MODE === 'genre' (Full Genre DNA Dossier Banner on /genre/:slug/ pages)
    return (
        <section
            style={{
                maxWidth: '1200px',
                margin: '0 auto 3.5rem auto',
                backgroundColor: '#f2f1e7',
                border: '1px solid rgba(44, 81, 67, 0.16)',
                borderRadius: '12px',
                padding: 'clamp(1.5rem, 3vw, 2.25rem)',
                boxSizing: 'border-box',
                textAlign: 'left'
            }}
        >
            <div className="genre-dna-banner-grid">
                {/* Left Column: Origin Story & Lineage Pills */}
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                        <div
                            style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                letterSpacing: '0.14em',
                                textTransform: 'uppercase',
                                color: 'var(--color-brand-coral)',
                                marginBottom: '0.4rem'
                            }}
                        >
                            GENRE DNA DOSSIER • {node.era}
                        </div>
                        <h2
                            style={{
                                fontFamily: 'var(--font-serif-accent), Lora, Georgia, serif',
                                fontStyle: 'italic',
                                fontWeight: 400,
                                fontSize: 'clamp(1.6rem, 2.5vw, 2.1rem)',
                                color: 'var(--color-brand-forrest)',
                                margin: '0 0 0.75rem 0',
                                lineHeight: 1.15
                            }}
                        >
                            Where {node.title} Came From
                        </h2>
                        <p
                            style={{
                                fontFamily: 'var(--font-body)',
                                fontSize: '0.95rem',
                                lineHeight: 1.6,
                                color: 'var(--color-brand-slate)',
                                margin: '0 0 1rem 0'
                            }}
                        >
                            {node.originStory}
                        </p>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center', paddingTop: '0.5rem' }}>
                        {node.matchedCollection && (
                            <Link
                                to={`/collections/${node.matchedCollection.slug}/`}
                                style={{
                                    display: 'inline-block',
                                    backgroundColor: 'var(--color-brand-coral)',
                                    color: '#fff',
                                    fontFamily: 'var(--font-serif-accent)',
                                    fontSize: '0.9rem',
                                    padding: '0.45rem 1.1rem',
                                    borderRadius: '999px',
                                    textDecoration: 'none'
                                }}
                            >
                                View Curated Collection &rarr;
                            </Link>
                        )}
                        <Link
                            to={`/genre-atlas/?node=${node.id}`}
                            style={{
                                display: 'inline-block',
                                backgroundColor: '#fff',
                                color: 'var(--color-brand-forrest)',
                                border: '1px solid rgba(44, 81, 67, 0.25)',
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '0.8rem',
                                fontWeight: 600,
                                padding: '0.45rem 1rem',
                                borderRadius: '999px',
                                textDecoration: 'none'
                            }}
                        >
                            Explore on Genre Atlas Tree &rarr;
                        </Link>
                    </div>
                </div>

                {/* Right Column: The 3-Book Genre DNA Trio */}
                <div>
                    <div
                        style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            letterSpacing: '0.1em',
                            textTransform: 'uppercase',
                            color: 'var(--color-brand-forrest)',
                            opacity: 0.8,
                            marginBottom: '0.85rem'
                        }}
                    >
                        The {node.resolvedDnaBooks.length}-Book Genre DNA (Origin • Pillar • Marathon)
                    </div>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: `repeat(${node.resolvedDnaBooks.length}, 1fr)`,
                            gap: '0.85rem'
                        }}
                        className="genre-dna-trio-grid"
                    >
                        {node.resolvedDnaBooks.map((b, idx) => {
                            const cardInner = (
                                <div
                                    style={{
                                        backgroundColor: '#fff',
                                        border: '1px solid rgba(44, 81, 67, 0.12)',
                                        borderRadius: '8px',
                                        padding: '0.85rem',
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'space-between',
                                        boxSizing: 'border-box'
                                    }}
                                >
                                    <div>
                                        <div
                                            style={{
                                                fontFamily: 'Inter, sans-serif',
                                                fontSize: '0.65rem',
                                                fontWeight: 700,
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.06em',
                                                color: 'var(--color-brand-coral)',
                                                marginBottom: '0.45rem'
                                            }}
                                        >
                                            {idx + 1}. {b.role}
                                        </div>
                                        {b.coverUrl && (
                                            <img
                                                src={b.coverUrl}
                                                alt={b.title}
                                                loading="lazy"
                                                style={{
                                                    width: '56px',
                                                    height: '56px',
                                                    objectFit: 'cover',
                                                    borderRadius: '4px',
                                                    marginBottom: '0.5rem',
                                                    display: 'block'
                                                }}
                                            />
                                        )}
                                        <div
                                            style={{
                                                fontFamily: 'var(--font-serif-accent)',
                                                fontStyle: 'italic',
                                                fontSize: '0.98rem',
                                                color: 'var(--color-brand-forrest)',
                                                fontWeight: 600,
                                                lineHeight: 1.25,
                                                marginBottom: '0.2rem'
                                            }}
                                        >
                                            {b.title}
                                        </div>
                                        <div
                                            style={{
                                                fontFamily: 'Inter, sans-serif',
                                                fontSize: '0.75rem',
                                                color: 'var(--color-brand-slate)',
                                                opacity: 0.85,
                                                marginBottom: '0.5rem'
                                            }}
                                        >
                                            {b.author} • {b.length}
                                        </div>
                                    </div>
                                    <div
                                        style={{
                                            fontFamily: 'Inter, sans-serif',
                                            fontSize: '0.72rem',
                                            fontWeight: 700,
                                            color: b.isOnSite ? 'var(--color-brand-forrest)' : 'var(--color-brand-coral)',
                                            textDecoration: 'underline'
                                        }}
                                    >
                                        {b.isOnSite ? 'Read TLBC Review →' : 'Audible UK ↗'}
                                    </div>
                                </div>
                            );

                            return b.isOnSite && b.internalUrl ? (
                                <Link key={b.title} to={b.internalUrl} style={{ textDecoration: 'none', color: 'inherit' }}>
                                    {cardInner}
                                </Link>
                            ) : (
                                <a
                                    key={b.title}
                                    href={b.externalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer nofollow"
                                    style={{ textDecoration: 'none', color: 'inherit' }}
                                >
                                    {cardInner}
                                </a>
                            );
                        })}
                    </div>
                </div>
            </div>

            <style>{`
                .genre-dna-banner-grid {
                    display: grid;
                    grid-template-columns: 5fr 7fr;
                    gap: 2rem;
                    align-items: center;
                }
                @media (max-width: 960px) {
                    .genre-dna-banner-grid {
                        grid-template-columns: 1fr;
                    }
                    .genre-dna-trio-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </section>
    );
};
