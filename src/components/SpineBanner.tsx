import { type ReactNode } from 'react';

interface SpineBannerProps {
    backgroundImage: string;
    title?: ReactNode;
    subtitle?: ReactNode;
    buttonText?: ReactNode;
    onButtonClick?: () => void;
    minHeight?: string;
    fullWidth?: boolean;
    topGraphic?: ReactNode;
    subtitleColor?: string;
    separatorColor?: string;
    separatorMixBlendMode?: React.CSSProperties['mixBlendMode'];
    brightness?: number; // Added for adjustable background darkening
    children?: ReactNode;
}

const TOP_CURVE_MASK = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 -10 380.5 71.8'%3E%3Crect x='-2' y='-10' width='384.5' height='10.2' fill='%23000'/%3E%3Cpath fill='%23000' d='M123.9,17.8c19.2,6,34.6,12.8,45.3,20.3,10.9,7.7,16.4,15.6,16.7,23.7h8.5c.2-8.1,5.8-16,16.7-23.7,10.7-7.7,25.8-14.5,45.3-20.3C291.1,7.2,335.8.8,380.8-.2H-.1c44.7,1,89.3,7.4,124,18Z'/%3E%3C/svg%3E")`;
const BOTTOM_CURVE_MASK = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 380.5 71.8'%3E%3Crect x='-2' y='61.6' width='384.5' height='10.2' fill='%23000'/%3E%3Cpath fill='%23000' transform='rotate(180 190.25 30.9)' d='M123.9,17.8c19.2,6,34.6,12.8,45.3,20.3,10.9,7.7,16.4,15.6,16.7,23.7h8.5c.2-8.1,5.8-16,16.7-23.7,10.7-7.7,25.8-14.5,45.3-20.3C291.1,7.2,335.8.8,380.8-.2H-.1c44.7,1,89.3,7.4,124,18Z'/%3E%3C/svg%3E")`;

export const SpineBanner = ({
    backgroundImage,
    title,
    subtitle,
    buttonText,
    onButtonClick,
    minHeight = '560px',
    fullWidth = false,
    topGraphic,
    subtitleColor = '#cbd6ab', // Sage default
    separatorColor = '#cbd6ab', // Sage default
    separatorMixBlendMode,
    brightness = 0.8,
    children
}: SpineBannerProps) => {
    return (
        <section style={{
            width: '100%',
            maxWidth: fullWidth ? '100%' : '1280px',
            margin: '2rem auto 4rem auto',
            position: 'relative',
        }}>
            <div style={{
                position: 'relative',
                width: '100%',
                minHeight: minHeight,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                zIndex: 1,

                maskImage: `
                    linear-gradient(black, black),
                    ${TOP_CURVE_MASK},
                    ${BOTTOM_CURVE_MASK}
                `,
                WebkitMaskImage: `
                    linear-gradient(black, black),
                    ${TOP_CURVE_MASK},
                    ${BOTTOM_CURVE_MASK}
                `,
                maskPosition: 'center, 50% -10px, 50% calc(100% + 10px)',
                WebkitMaskPosition: 'center, 50% -10px, 50% calc(100% + 10px)',
                maskSize: '100% 100%, 356px 67px, 356px 67px',
                WebkitMaskSize: '100% 100%, 356px 67px, 356px 67px',
                maskRepeat: 'no-repeat',
                WebkitMaskRepeat: 'no-repeat',
                maskComposite: 'exclude',
                WebkitMaskComposite: 'xor',
            }}>
                {/* Background Image Layer (No Zoom as per user request) */}
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        backgroundImage: `url(${backgroundImage})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        zIndex: 0,
                        filter: `brightness(${brightness})` // Adjustable filter
                    }}
                />

                {/* Content Overlay */}
                <div style={{
                    position: 'relative',
                    zIndex: 10,
                    textAlign: 'center',
                    color: '#fff',
                    padding: '0',
                    width: '100%', // Ensure children can fill the width
                    maxWidth: 'none' // Allow full-width for immersive carousel
                }}>
                    {children ? (
                        children
                    ) : (
                        <>
                            {topGraphic && (
                                <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'center' }}>
                                    {topGraphic}
                                </div>
                            )}
                            <h2 style={{
                                fontFamily: 'var(--font-heading)',
                                fontSize: 'clamp(3.5rem, 8vw, 5rem)',
                                lineHeight: 0.9,
                                letterSpacing: '-0.02em',
                                color: '#eae8da', // Cloud
                                marginBottom: '0',
                                fontWeight: 400
                            }}>
                                {title}
                            </h2>

                            {/* Separator Line */}
                            <div style={{
                                width: '60px',
                                height: '2px',
                                backgroundColor: separatorColor,
                                margin: '1.5rem auto 1.5rem auto',
                                mixBlendMode: separatorMixBlendMode
                            }} />

                            {subtitle && (
                                <div style={{
                                    fontFamily: 'var(--font-serif-accent)',
                                    fontSize: 'clamp(1.4rem, 3vw, 1.6rem)',
                                    lineHeight: 1.4,
                                    color: subtitleColor,
                                    maxWidth: '600px',
                                    margin: '0 auto 2.5rem auto'
                                }}>
                                    {subtitle}
                                </div>
                            )}

                            <button
                                onClick={onButtonClick}
                                style={{
                                    backgroundColor: 'var(--color-brand-coral)',
                                    color: 'var(--color-brand-cloud)',
                                    border: 'none',
                                    padding: '1rem 2rem',
                                    borderRadius: '2rem',
                                    fontSize: 'clamp(1.1rem, 2vw, 1.5rem)',
                                    fontFamily: 'var(--font-serif-accent)',
                                    fontWeight: 400,
                                    cursor: 'pointer',
                                    transition: 'background 0.2s'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = '#cc563b';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'var(--color-brand-coral)';
                                }}
                            >
                                {buttonText}
                            </button>
                        </>
                    )}
                </div>
            </div>
        </section>
    );
};
