import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { journalPosts, type JournalPost } from '../data/journal';

interface FeaturedJournalProps {
    featuredSlug?: string;
}

function estimateReadMinutes(markdown: string): number {
    const words = markdown
        .replace(/[#*_`[\]()>-]/g, ' ')
        .split(/\s+/)
        .filter(Boolean).length;
    return Math.max(3, Math.round(words / 220));
}

function formatJournalDate(isoDate: string): string {
    const parsed = new Date(`${isoDate}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return parsed.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC'
    });
}

export const FeaturedJournal: React.FC<FeaturedJournalProps> = ({ featuredSlug }) => {
    const post: JournalPost | undefined = useMemo(() => {
        if (featuredSlug) {
            const match = journalPosts.find(p => p.slug === featuredSlug);
            if (match) return match;
        }
        return journalPosts[0];
    }, [featuredSlug]);

    if (!post) return null;

    const readMinutes = estimateReadMinutes(post.content);
    const formattedDate = formatJournalDate(post.updatedDate || post.date);
    const postPath = `/journal/${post.slug}/`;

    return (
        <section
            aria-label="Featured Journal"
            style={{
                width: '100%',
                maxWidth: '1280px',
                margin: '0 auto 6rem auto',
                padding: '0 1rem',
                boxSizing: 'border-box'
            }}
        >
            <style>{`
                .featured-journal-media {
                    position: relative;
                    display: block;
                    width: 100%;
                    aspect-ratio: 16 / 9;
                    border-radius: 16px;
                    overflow: hidden;
                    background: #1f332c;
                    box-shadow: 0 18px 40px rgba(26, 46, 39, 0.12);
                    transition: transform 0.25s ease, box-shadow 0.25s ease;
                }
                .featured-journal-media:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 24px 48px rgba(26, 46, 39, 0.16);
                }
                .featured-journal-media img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    display: block;
                    transition: transform 0.45s ease;
                }
                .featured-journal-media:hover img {
                    transform: scale(1.02);
                }
                .featured-journal-cta-primary {
                    background-color: var(--color-brand-coral);
                    color: var(--color-brand-cloud);
                    text-decoration: none;
                    padding: 0.85rem 1.75rem;
                    border-radius: 2rem;
                    font-size: 1.05rem;
                    font-family: var(--font-serif-accent);
                    font-weight: 600;
                    display: inline-flex;
                    align-items: center;
                    gap: 0.4rem;
                    transition: background-color 0.2s ease;
                }
                .featured-journal-cta-primary:hover {
                    background-color: #cc563b;
                    color: #ffffff !important;
                }
                .featured-journal-cta-secondary {
                    color: var(--color-brand-forrest);
                    text-decoration: none;
                    font-family: Inter, sans-serif;
                    font-size: 0.85rem;
                    font-weight: 700;
                    letter-spacing: 0.04em;
                    text-transform: uppercase;
                    border-bottom: 1px solid rgba(35, 62, 52, 0.35);
                    padding-bottom: 2px;
                    transition: color 0.2s ease, border-color 0.2s ease;
                }
                .featured-journal-cta-secondary:hover {
                    color: var(--color-brand-coral);
                    border-color: var(--color-brand-coral);
                }
            `}</style>

            {/* Section Header */}
            <div style={{ textAlign: 'center', marginBottom: '2.75rem' }}>
                <div
                    style={{
                        width: '66px',
                        height: '48px',
                        backgroundColor: 'var(--color-brand-forrest)',
                        maskImage: 'url("/assets/journal-icon.svg")',
                        WebkitMaskImage: 'url("/assets/journal-icon.svg")',
                        maskRepeat: 'no-repeat',
                        WebkitMaskRepeat: 'no-repeat',
                        maskSize: 'contain',
                        WebkitMaskSize: 'contain',
                        maskPosition: 'center',
                        WebkitMaskPosition: 'center',
                        margin: '0 auto 1rem auto',
                        opacity: 0.9
                    }}
                />

                <h2
                    style={{
                        fontFamily: 'Lora, Georgia, serif',
                        fontStyle: 'italic',
                        fontWeight: 400,
                        fontSize: 'clamp(2rem, 3.2vw, 2.75rem)',
                        color: 'var(--color-brand-forrest)',
                        margin: 0,
                        lineHeight: 1.15,
                        letterSpacing: '-0.02em'
                    }}
                >
                    From The Journal
                </h2>

                <div
                    style={{
                        width: '60px',
                        height: '1px',
                        backgroundColor: 'var(--color-brand-forrest)',
                        margin: '1.25rem auto 0 auto',
                        opacity: 0.65
                    }}
                />
            </div>

            {/* Full-Width 16:9 Editorial Artwork + Centered Transparent Text Block */}
            <article>
                {post.coverUrl && (
                    <Link
                        to={postPath}
                        className="featured-journal-media"
                        aria-label={`Read ${post.title}`}
                    >
                        <img
                            src={post.coverUrl}
                            alt={post.title}
                            loading="lazy"
                        />
                    </Link>
                )}

                <div
                    style={{
                        maxWidth: '820px',
                        margin: '0 auto',
                        padding: 'clamp(1.75rem, 3.5vw, 2.5rem) 0.5rem 0 0.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center'
                    }}
                >
                    {/* Eyebrow Metadata */}
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexWrap: 'wrap',
                            gap: '0.55rem',
                            marginBottom: '1rem',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            letterSpacing: '0.09em',
                            textTransform: 'uppercase',
                            color: 'var(--color-brand-slate)'
                        }}
                    >
                        <span
                            style={{
                                backgroundColor: 'var(--color-brand-forrest)',
                                color: '#eae8da',
                                padding: '0.24rem 0.65rem',
                                borderRadius: '999px'
                            }}
                        >
                            Featured Journal
                        </span>
                        <span style={{ opacity: 0.4 }}>•</span>
                        <span>{formattedDate}</span>
                        <span style={{ opacity: 0.4 }}>•</span>
                        <span>{readMinutes} min read</span>
                    </div>

                    {/* Title */}
                    <h3
                        style={{
                            fontFamily: 'Lora, Georgia, serif',
                            fontStyle: 'italic',
                            fontWeight: 500,
                            fontSize: 'clamp(1.5rem, 2.5vw, 2rem)',
                            lineHeight: 1.25,
                            color: 'var(--color-brand-forrest)',
                            margin: '0 0 1.1rem 0'
                        }}
                    >
                        <Link
                            to={postPath}
                            style={{
                                color: 'inherit',
                                textDecoration: 'none'
                            }}
                        >
                            {post.title}
                        </Link>
                    </h3>

                    {/* Excerpt */}
                    <p
                        style={{
                            fontFamily: 'var(--font-body)',
                            fontSize: '1.02rem',
                            lineHeight: 1.65,
                            color: 'var(--color-brand-slate)',
                            margin: '0 0 1.4rem 0',
                            opacity: 0.92
                        }}
                    >
                        {post.excerpt}
                    </p>

                    {/* Tags */}
                    {post.tags && post.tags.length > 0 && (
                        <div
                            style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                justifyContent: 'center',
                                gap: '0.45rem',
                                marginBottom: '1.75rem'
                            }}
                        >
                            {post.tags.slice(0, 3).map(tag => (
                                <span
                                    key={tag}
                                    style={{
                                        fontFamily: 'Inter, sans-serif',
                                        fontSize: '0.72rem',
                                        fontWeight: 600,
                                        color: 'var(--color-brand-forrest)',
                                        backgroundColor: 'rgba(35, 62, 52, 0.08)',
                                        padding: '0.25rem 0.65rem',
                                        borderRadius: '999px'
                                    }}
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    )}

                    {/* Actions */}
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexWrap: 'wrap',
                            gap: '1.25rem'
                        }}
                    >
                        <Link to={postPath} className="featured-journal-cta-primary">
                            Read Article →
                        </Link>
                        <Link to="/journal/" className="featured-journal-cta-secondary">
                            View the Journal →
                        </Link>
                    </div>
                </div>
            </article>
        </section>
    );
};
