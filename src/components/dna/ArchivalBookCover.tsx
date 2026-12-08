import React from 'react';

interface ArchivalBookCoverProps {
    title: string;
    author?: string | null;
    year: string;
    seed: number;
    compact?: boolean;
}

const ARCHIVAL_PALETTES = [
    {
        bg: '#2c5143',
        insetBg: '#eae8da',
        border: '#cbd6ab',
        titleColor: '#2c5143',
        metaColor: '#b5563b',
        authorColor: '#eae8da',
        spine: 'rgba(15, 29, 24, 0.35)'
    },
    {
        bg: '#f2efe4',
        insetBg: '#faf8f2',
        border: '#2c5143',
        titleColor: '#2c5143',
        metaColor: '#c95c41',
        authorColor: '#353d3d',
        spine: 'rgba(44, 81, 67, 0.14)'
    },
    {
        bg: '#cfd8b6',
        insetBg: '#f4f2e8',
        border: '#2c5143',
        titleColor: '#244236',
        metaColor: '#9b4a33',
        authorColor: '#244236',
        spine: 'rgba(44, 81, 67, 0.18)'
    },
    {
        bg: '#384643',
        insetBg: '#2c5143',
        border: '#cbd6ab',
        titleColor: '#f3f1e7',
        metaColor: '#ff9c85',
        authorColor: '#cbd6ab',
        spine: 'rgba(14, 20, 19, 0.38)'
    }
];

export const ArchivalBookCover: React.FC<ArchivalBookCoverProps> = ({
    title,
    author,
    year,
    seed,
    compact = false
}) => {
    const palette = ARCHIVAL_PALETTES[Math.abs(seed) % ARCHIVAL_PALETTES.length];
    const displayTitle = title.length > 42 ? `${title.slice(0, 39).trim()}…` : title;

    return (
        <div
            aria-hidden="true"
            style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                backgroundColor: palette.bg,
                borderRadius: compact ? '3px' : '4px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: compact ? '5px 5px 5px 8px' : '8px 8px 8px 13px',
                boxShadow: 'inset 0 0 0 1px rgba(44, 81, 67, 0.22)',
                userSelect: 'none',
                textAlign: 'left'
            }}
        >
            {/* Vintage spine crease */}
            <div
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    bottom: 0,
                    width: compact ? '5px' : '8px',
                    background: `linear-gradient(90deg, ${palette.spine} 0%, rgba(255,255,255,0.12) 60%, transparent 100%)`,
                    borderRight: '1px solid rgba(255, 255, 255, 0.12)'
                }}
            />

            {/* Inset archival label plate */}
            <div
                style={{
                    position: 'relative',
                    flex: 1,
                    backgroundColor: palette.insetBg,
                    border: `1px solid ${palette.border}`,
                    borderRadius: '2px',
                    padding: compact ? '4px 4px' : '7px 6px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    minHeight: 0
                }}
            >
                <div
                    style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: compact ? '0.52rem' : '0.58rem',
                        fontWeight: 700,
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        color: palette.metaColor,
                        borderBottom: `1px solid ${palette.border}`,
                        paddingBottom: compact ? '2px' : '3px',
                        lineHeight: 1.1
                    }}
                >
                    {year}
                </div>

                <div
                    style={{
                        fontFamily: 'var(--font-serif-accent), Lora, Georgia, serif',
                        fontStyle: 'italic',
                        fontWeight: 600,
                        fontSize: compact ? '0.62rem' : title.length > 26 ? '0.72rem' : '0.82rem',
                        lineHeight: 1.16,
                        color: palette.titleColor,
                        margin: compact ? '2px 0' : '4px 0',
                        overflow: 'hidden',
                        display: '-webkit-box',
                        WebkitLineClamp: compact ? 3 : 4,
                        WebkitBoxOrient: 'vertical'
                    }}
                >
                    {displayTitle}
                </div>

                <div
                    style={{
                        height: '1px',
                        backgroundColor: palette.border,
                        opacity: 0.65
                    }}
                />
            </div>

            {author && (
                <div
                    style={{
                        position: 'relative',
                        marginTop: compact ? '3px' : '5px',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: compact ? '0.48rem' : '0.54rem',
                        fontWeight: 700,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        color: palette.authorColor,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        lineHeight: 1.1
                    }}
                >
                    {author.replace(/\s*\(Ed\.?\)\s*/gi, '')}
                </div>
            )}
        </div>
    );
};
