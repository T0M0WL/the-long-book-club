import React from 'react';
import { Link } from 'react-router-dom';
import AudioPlayer from './AudioPlayer';
import type { AlternateEdition } from '../data/alternateEditions';
import { isQualifyingNarrator, parseNarrators } from '../utils/creatorUtils';
import { slugify } from '../utils/slugify';
import { resolveAudibleAffiliateUrl } from '../utils/affiliateLinks';

interface AlternateEditionCardProps {
    edition: AlternateEdition;
}

const renderNarrators = (rawNarrator: string) => {
    const parsed = parseNarrators(rawNarrator);
    if (parsed.length === 0) return rawNarrator;

    const qualifying = parsed.filter(name => isQualifyingNarrator(name));
    if (qualifying.length === 0) return rawNarrator;

    const escaped = qualifying.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    const regex = new RegExp(`(${escaped})`, 'g');
    return rawNarrator.split(regex).map((part, idx) =>
        qualifying.includes(part) ? (
            <Link
                key={idx}
                to={`/narrator/${slugify(part)}/`}
                style={{
                    color: 'var(--color-brand-coral)',
                    textDecoration: 'none',
                    transition: 'color 0.2s ease, border-color 0.2s ease',
                    borderBottom: '1px dotted var(--color-brand-coral)'
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--color-brand-forrest)';
                    e.currentTarget.style.borderBottomColor = 'var(--color-brand-forrest)';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--color-brand-coral)';
                    e.currentTarget.style.borderBottomColor = 'var(--color-brand-coral)';
                }}
            >
                {part}
            </Link>
        ) : (
            part
        )
    );
};

export const AlternateEditionCard: React.FC<AlternateEditionCardProps> = ({ edition }) => {
    const audibleUrl = resolveAudibleAffiliateUrl(edition.affiliateLink);

    return (
        <section
            id="alternate-edition"
            aria-label="Alternate Audiobook Edition Soundcheck"
            style={{
                backgroundColor: 'rgba(255, 255, 255, 0.5)',
                borderRadius: '1.5rem',
                padding: '2.5rem',
                marginTop: '0',
                width: '100%',
                maxWidth: '100%',
                marginBottom: '3.75rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                scrollMarginTop: '6rem',
                boxSizing: 'border-box'
            }}
        >
            {/* Lozenge Badge */}
            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '0.65rem',
                marginBottom: '1rem'
            }}>
                <span style={{
                    display: 'inline-block',
                    backgroundColor: 'var(--color-brand-coral)',
                    color: '#ffffff',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    letterSpacing: '0.09em',
                    textTransform: 'uppercase',
                    padding: '0.32rem 0.8rem',
                    borderRadius: '999px'
                }}>
                    {edition.badge}
                </span>
                <span style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--color-brand-forrest)',
                    opacity: 0.72
                }}>
                    {edition.releaseLabel} · {edition.length}
                </span>
            </div>

            {/* Title - Matched to SoundCheckCard */}
            <h3 style={{
                fontFamily: 'var(--font-serif-accent)', // Lora
                fontStyle: 'italic',
                fontWeight: 400,
                letterSpacing: '-0.02em',
                color: 'var(--color-brand-forrest)',
                fontSize: '28px',
                margin: '0 0 1.25rem 0',
                lineHeight: 1.1,
                textAlign: 'left'
            }}>
                Narrator Soundcheck: {edition.title}
            </h3>

            {/* Narrator - Matched to SoundCheckCard */}
            <p style={{
                fontFamily: 'var(--font-body)',
                fontSize: '1rem',
                color: 'var(--color-brand-forrest)',
                fontWeight: 700,
                marginBottom: '1.5rem',
                textAlign: 'left'
            }}>
                Narrator: {renderNarrators(edition.narrator)}
            </p>

            {/* Audio Player Preview - Matched to SoundCheckCard */}
            {edition.audioPreviewUrl && (
                <div style={{ marginBottom: '1.5rem', width: '100%' }}>
                    <AudioPlayer src={edition.audioPreviewUrl} />
                    <p style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: '11px',
                        color: 'var(--color-brand-forrest)',
                        opacity: 0.7,
                        marginTop: '0.35rem',
                        textAlign: 'center',
                        fontStyle: 'italic'
                    }}>
                        Apple Books preview (2026 edition). Narration may vary.
                    </p>
                </div>
            )}

            {/* Review Text - Matched to SoundCheckCard */}
            <p style={{
                fontFamily: 'var(--font-body)',
                fontSize: '1rem',
                lineHeight: 1.6,
                color: 'var(--color-brand-forrest)',
                marginBottom: '2rem',
                opacity: 0.9,
                textAlign: 'left',
                maxWidth: '100%'
            }}>
                {edition.verdict}
            </p>

            {/* Footer Link - Matched to SoundCheckCard */}
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                marginTop: 'auto',
                width: '100%'
            }}>
                <a
                    href={audibleUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        textDecoration: 'none',
                        color: 'var(--color-brand-coral)',
                        fontWeight: 600,
                        fontSize: '0.95rem',
                        fontFamily: 'var(--font-body)',
                        borderBottom: '1px solid var(--color-brand-coral)',
                        width: 'fit-content'
                    }}
                >
                    {edition.ctaLabel || 'Listen on Audible'}
                    <svg width="10" height="12" viewBox="0 0 10 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M10 6L0 12L0 0L10 6Z" fill="currentColor" />
                    </svg>
                </a>
            </div>
        </section>
    );
};

export default AlternateEditionCard;
