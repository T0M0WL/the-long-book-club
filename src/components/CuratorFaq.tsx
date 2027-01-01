import React from 'react';
import { Link } from 'react-router-dom';

export interface CuratorFaqItem {
    question: string;
    answer: string;
}

interface CuratorFaqProps {
    eyebrow?: string;
    heading?: string;
    items?: CuratorFaqItem[];
}

export function stripMarkdownForSchema(text: string): string {
    return text
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/\*([^*]+)\*/g, '$1')
        .replace(/\s+/g, ' ')
        .trim();
}

export function buildFaqSchemaNode(items?: CuratorFaqItem[]) {
    if (!items || items.length === 0) return null;
    return {
        '@type': 'FAQPage',
        mainEntity: items.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
                '@type': 'Answer',
                text: stripMarkdownForSchema(item.answer),
            },
        })),
    };
}

function renderAnswerInline(text: string): React.ReactNode[] {
    const nodes: React.ReactNode[] = [];
    const tokenRegex = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let key = 0;

    while ((match = tokenRegex.exec(text)) !== null) {
        if (match.index > lastIndex) {
            nodes.push(text.slice(lastIndex, match.index));
        }
        if (match[1] && match[2]) {
            const label = match[1];
            const href = match[2];
            if (href.startsWith('/')) {
                nodes.push(
                    <Link
                        key={`faq-link-${key++}`}
                        to={href}
                        style={{
                            color: 'var(--color-brand-forrest)',
                            fontWeight: 600,
                            textDecoration: 'underline',
                            textUnderlineOffset: '3px',
                        }}
                    >
                        {label}
                    </Link>
                );
            } else {
                nodes.push(
                    <a
                        key={`faq-ext-${key++}`}
                        href={href}
                        style={{
                            color: 'var(--color-brand-forrest)',
                            fontWeight: 600,
                            textDecoration: 'underline',
                            textUnderlineOffset: '3px',
                        }}
                    >
                        {label}
                    </a>
                );
            }
        } else if (match[3]) {
            nodes.push(<strong key={`faq-b-${key++}`}>{match[3]}</strong>);
        } else if (match[4]) {
            nodes.push(<em key={`faq-i-${key++}`}>{match[4]}</em>);
        }
        lastIndex = tokenRegex.lastIndex;
    }

    if (lastIndex < text.length) {
        nodes.push(text.slice(lastIndex));
    }
    return nodes;
}

export const CuratorFaq: React.FC<CuratorFaqProps> = ({
    eyebrow = "Curator's Quick Guide",
    heading = 'Frequently Asked Questions',
    items,
}) => {
    if (!items || items.length === 0) return null;

    return (
        <section
            aria-label={heading}
            className="curator-faq-section"
            style={{
                maxWidth: '760px',
                margin: '5rem auto 0 auto',
                padding: '1rem 1rem 0.5rem 1rem',
                textAlign: 'center',
            }}
        >
            <style>{`
                .curator-faq-details summary {
                    list-style: none;
                }
                .curator-faq-details summary::-webkit-details-marker {
                    display: none;
                }
                .curator-faq-details summary::marker {
                    display: none;
                    content: '';
                }
                .curator-faq-chevron {
                    transition: transform 0.25s ease, color 0.2s ease;
                }
                .curator-faq-details[open] .curator-faq-chevron {
                    transform: rotate(180deg);
                }
                .curator-faq-details summary:hover .curator-faq-chevron {
                    color: var(--color-brand-forrest);
                }
            `}</style>

            <div style={{ marginBottom: '2.5rem' }}>
                <div
                    style={{
                        display: 'inline-block',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        letterSpacing: '0.14em',
                        textTransform: 'uppercase',
                        color: 'var(--color-brand-coral)',
                        marginBottom: '1.25rem',
                    }}
                >
                    {eyebrow}
                </div>
                <div
                    style={{
                        width: '42px',
                        height: '1px',
                        backgroundColor: 'var(--color-brand-forrest)',
                        margin: '0 auto 1.5rem auto',
                        opacity: 0.55,
                    }}
                />
                <h2
                    style={{
                        fontFamily: 'var(--font-serif-accent), Lora, Georgia, serif',
                        fontStyle: 'italic',
                        fontSize: 'clamp(1.85rem, 3.2vw, 2.45rem)',
                        fontWeight: 500,
                        color: 'var(--color-brand-forrest)',
                        margin: 0,
                        lineHeight: 1.2,
                    }}
                >
                    {heading}
                </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {items.map((item, idx) => (
                    <details
                        key={item.question}
                        open={idx === 0}
                        className="curator-faq-details"
                        style={{
                            width: '100%',
                            padding: '1.75rem 0.5rem',
                            borderTop: '1px solid rgba(44, 81, 67, 0.14)',
                            borderBottom: idx === items.length - 1 ? '1px solid rgba(44, 81, 67, 0.14)' : 'none',
                        }}
                    >
                        <summary
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '0.65rem',
                                cursor: 'pointer',
                                outline: 'none',
                            }}
                        >
                            <span
                                style={{
                                    fontFamily: 'var(--font-serif-accent), Lora, Georgia, serif',
                                    fontStyle: 'italic',
                                    fontSize: 'clamp(1.18rem, 2.1vw, 1.38rem)',
                                    fontWeight: 500,
                                    color: 'var(--color-brand-forrest)',
                                    lineHeight: 1.38,
                                    maxWidth: '640px',
                                }}
                            >
                                {item.question}
                            </span>
                            <span
                                className="curator-faq-chevron"
                                aria-hidden="true"
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'var(--color-brand-coral)',
                                    padding: '0.2rem',
                                }}
                            >
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.1"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <polyline points="6 9 12 15 18 9" />
                                </svg>
                            </span>
                        </summary>
                        <p
                            style={{
                                fontFamily: 'var(--font-body), Inter, sans-serif',
                                fontSize: '0.99rem',
                                lineHeight: 1.72,
                                color: 'var(--color-brand-slate)',
                                margin: '1rem auto 0 auto',
                                maxWidth: '640px',
                                textAlign: 'center',
                            }}
                        >
                            {renderAnswerInline(item.answer)}
                        </p>
                    </details>
                ))}
            </div>
        </section>
    );
};
