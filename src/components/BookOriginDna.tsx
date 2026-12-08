import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
    getAllResolvedAtlasNodes,
    type ResolvedAtlasNode
} from '../data/genreAtlas';

interface BookOriginDnaProps {
    bookTitle: string;
    bookGenres: string | string[];
}

export const BookOriginDna: React.FC<BookOriginDnaProps> = ({ bookTitle, bookGenres }) => {
    const genreList = useMemo(
        () => (Array.isArray(bookGenres) ? bookGenres : [bookGenres]).map(g => g.trim()).filter(Boolean),
        [bookGenres]
    );

    const { chain, crossover } = useMemo(() => {
        const allNodes = getAllResolvedAtlasNodes();
        const nodesList = Object.values(allNodes);
        const lowerGenres = new Set(genreList.map(g => g.toLowerCase()));

        // Score every Atlas node against this book's genres (prefer deeper/more specific nodes over root nodes)
        let bestNode: ResolvedAtlasNode | undefined;
        let bestScore = -1;

        for (const node of nodesList) {
            // Skip meta-parent Dark Academia Hub if a specific camp isn't split, or score both cleanly
            const tagMatches = node.genreTags.filter(t => lowerGenres.has(t.toLowerCase())).length;
            if (tagMatches === 0) continue;

            // Specificity bonus: nodes with parents/higher col beat broad root nodes
            const depthScore = node.col * 2 + (node.parents.length > 0 ? 3 : 0);
            const score = tagMatches * 5 + depthScore;

            if (score > bestScore) {
                bestScore = score;
                bestNode = node;
            }
        }

        if (!bestNode) {
            return { chain: [] as ResolvedAtlasNode[], crossover: undefined as ResolvedAtlasNode | undefined };
        }

        // Walk upward through parents to form [Root, ..., SpecificNode]
        const visited = new Set<string>();
        const ancestors: ResolvedAtlasNode[] = [];
        let curr: ResolvedAtlasNode | undefined = bestNode;

        while (curr && !visited.has(curr.id)) {
            visited.add(curr.id);
            ancestors.unshift(curr);
            const parentId: string | undefined = curr.parents[0];
            curr = parentId ? allNodes[parentId] : undefined;
        }

        // Pick one meaningful crossover bridge if present
        const firstBridge = bestNode.bridges[0];
        const crossoverNode = firstBridge ? allNodes[firstBridge.targetId] : undefined;

        return { chain: ancestors, crossover: crossoverNode };
    }, [genreList]);

    if (chain.length === 0) return null;

    const primaryNode = chain[chain.length - 1];

    return (
        <div
            style={{
                backgroundColor: 'rgba(255, 255, 255, 0.5)',
                borderRadius: '1.5rem',
                padding: '2.5rem 2rem',
                width: '100%',
                marginBottom: '2rem',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
            }}
        >
            {/* Title matching Commute & Value Calculators */}
            <h3
                style={{
                    fontFamily: 'var(--font-serif-accent)',
                    fontWeight: 400,
                    color: 'var(--color-brand-coral)',
                    fontSize: '28px',
                    margin: '0 0 1.75rem 0',
                    lineHeight: 1.15,
                    textAlign: 'center'
                }}
            >
                <span style={{ fontStyle: 'italic' }}>{bookTitle}</span>
                <br />
                Genre DNA History
            </h3>

            {/* Simple Vertical Flow Nodes */}
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    width: '100%',
                    maxWidth: '280px',
                    gap: '0.45rem'
                }}
            >
                {chain.map((step, idx) => {
                    const isLast = idx === chain.length - 1;
                    const stepLabel =
                        idx === 0
                            ? 'Classic Root'
                            : isLast
                                ? 'Subgenre Branch'
                                : 'Evolved Into';

                    return (
                        <React.Fragment key={step.id}>
                            <Link
                                to={step.targetUrl}
                                style={{
                                    width: '100%',
                                    backgroundColor: isLast ? 'var(--color-brand-coral)' : '#fff',
                                    color: isLast ? 'var(--color-brand-cloud)' : 'var(--color-brand-forrest)',
                                    border: isLast ? 'none' : '1px solid rgba(0,0,0,0.06)',
                                    borderRadius: '1rem',
                                    padding: '0.75rem 1rem',
                                    textAlign: 'center',
                                    textDecoration: 'none',
                                    boxSizing: 'border-box',
                                    transition: 'transform 0.15s ease'
                                }}
                                onMouseEnter={e => {
                                    e.currentTarget.style.transform = 'translateY(-1px)';
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                }}
                            >
                                <div
                                    style={{
                                        fontFamily: 'Inter, sans-serif',
                                        fontSize: '10px',
                                        fontWeight: 700,
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.06em',
                                        opacity: isLast ? 0.92 : 0.65,
                                        marginBottom: '0.15rem'
                                    }}
                                >
                                    {stepLabel}
                                </div>
                                <div
                                    style={{
                                        fontFamily: 'var(--font-serif-accent)',
                                        fontStyle: 'italic',
                                        fontSize: '16px',
                                        fontWeight: isLast ? 600 : 400,
                                        lineHeight: 1.25
                                    }}
                                >
                                    {step.title}
                                </div>
                            </Link>

                            {!isLast && (
                                <div
                                    aria-hidden="true"
                                    style={{
                                        fontFamily: 'Inter, sans-serif',
                                        fontSize: '13px',
                                        fontWeight: 700,
                                        color: 'var(--color-brand-forrest)',
                                        opacity: 0.5,
                                        lineHeight: 1
                                    }}
                                >
                                    &darr;
                                </div>
                            )}
                        </React.Fragment>
                    );
                })}
                {/* Optional Crossover White Pill matching above pills */}
                {crossover && (
                    <>
                        <div
                            aria-hidden="true"
                            style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '13px',
                                fontWeight: 700,
                                color: 'var(--color-brand-forrest)',
                                opacity: 0.5,
                                lineHeight: 1
                            }}
                        >
                            &#8644;
                        </div>
                        <Link
                            to={crossover.targetUrl}
                            style={{
                                width: '100%',
                                backgroundColor: '#fff',
                                color: 'var(--color-brand-forrest)',
                                border: '1px solid rgba(0,0,0,0.06)',
                                borderRadius: '1rem',
                                padding: '0.75rem 1rem',
                                textAlign: 'center',
                                textDecoration: 'none',
                                boxSizing: 'border-box',
                                transition: 'transform 0.15s ease'
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.transform = 'translateY(-1px)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.transform = 'translateY(0)';
                            }}
                        >
                            <div
                                style={{
                                    fontFamily: 'Inter, sans-serif',
                                    fontSize: '10px',
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.06em',
                                    opacity: 0.65,
                                    marginBottom: '0.15rem'
                                }}
                            >
                                Crossover DNA
                            </div>
                            <div
                                style={{
                                    fontFamily: 'var(--font-serif-accent)',
                                    fontStyle: 'italic',
                                    fontSize: '16px',
                                    fontWeight: 400,
                                    lineHeight: 1.25
                                }}
                            >
                                {crossover.title}
                            </div>
                        </Link>
                    </>
                )}
            </div>

            {/* Simple Bottom Link to Full Atlas */}
            <Link
                to={`/genre-atlas/?node=${primaryNode.id}`}
                style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: 'var(--color-brand-coral)',
                    textDecoration: 'underline',
                    textUnderlineOffset: '3px',
                    marginTop: '1.25rem'
                }}
            >
                Explore Genre Atlas &rarr;
            </Link>
        </div>
    );
};
