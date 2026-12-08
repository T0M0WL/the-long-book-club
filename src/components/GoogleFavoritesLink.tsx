import React from 'react';

const GOOGLE_FAVORITES_URL = 'https://www.google.com/preferences/favorites?q=thelongbookclub.com';

interface GoogleFavoritesLinkProps {
    prefix?: string;
    linkText?: string;
    suffix?: string;
    align?: 'left' | 'center';
    style?: React.CSSProperties;
}

export const GoogleFavoritesLink: React.FC<GoogleFavoritesLinkProps> = ({
    prefix = 'Want our audiobook news & guides in your Google feed? ',
    linkText = 'Add to favorites on Google',
    suffix = '',
    align = 'center',
    style
}) => {
    return (
        <p
            style={{
                fontFamily: 'var(--font-serif-accent), Lora, Georgia, serif',
                fontStyle: 'italic',
                fontWeight: 400,
                fontSize: '0.95rem',
                lineHeight: 1.6,
                color: 'var(--color-brand-slate)',
                opacity: 0.85,
                textAlign: align,
                margin: 0,
                ...style
            }}
        >
            {prefix}
            <a
                href={GOOGLE_FAVORITES_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                    color: 'var(--color-brand-forrest)',
                    fontWeight: 500,
                    textDecoration: 'underline',
                    textUnderlineOffset: '3px',
                    textDecorationThickness: '1px',
                    transition: 'color 0.2s ease'
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--color-brand-coral)';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--color-brand-forrest)';
                }}
            >
                {linkText}
            </a>
            {suffix}
        </p>
    );
};
