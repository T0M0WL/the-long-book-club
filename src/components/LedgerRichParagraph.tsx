import React from 'react';
import { Link } from 'react-router-dom';

interface LedgerRichParagraphProps {
    text: string;
    className?: string;
    style?: React.CSSProperties;
    linkClassName?: string;
}

const TOKEN_REGEX = /\[([^\]]+)\]\(([^)]+)\)|<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;

/**
 * Renders Ledger story paragraphs with support for inline Markdown links
 * (e.g. [sci-fi](/genre/science-fiction/)) as SPA React Router <Link>s,
 * plus external/legacy HTML <a> links cleanly and safely.
 */
export const LedgerRichParagraph: React.FC<LedgerRichParagraphProps> = ({
    text,
    className,
    style,
    linkClassName = 'ledger-inline-link'
}) => {
    const nodes: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    const regex = new RegExp(TOKEN_REGEX.source, 'gi');

    while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIndex) {
            nodes.push(text.slice(lastIndex, match.index));
        }

        const label = match[1] ?? match[4]?.replace(/<[^>]*>/g, '') ?? '';
        const href = (match[2] ?? match[3] ?? '').trim();
        const isInternal = href.startsWith('/');
        const key = `${match.index}-${href}`;

        if (isInternal) {
            nodes.push(
                <Link key={key} to={href} className={linkClassName}>
                    {label}
                </Link>
            );
        } else {
            nodes.push(
                <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className={linkClassName}
                >
                    {label}
                </a>
            );
        }

        lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
        nodes.push(text.slice(lastIndex));
    }

    return (
        <p className={className} style={style}>
            {nodes}
        </p>
    );
};
