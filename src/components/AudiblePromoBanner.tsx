import React, { useState, useEffect } from 'react';
import { FaAudible } from 'react-icons/fa6';
import { AUDIBLE_UK_BOUNTY_LANDING_URL } from '../utils/affiliateLinks';

interface AudiblePromoBannerProps {
    affiliateLink?: string;
    /** Optional ISO date string or Date object when this promotional offer expires.
     * When current time passes this date, the banner automatically disappears.
     */
    promoEndDate?: Date | string;
    /** Layout variant: 'sidebar' (default vertical card) or 'horizontal' (editorial inline strip for wide feeds like The Ledger). */
    variant?: 'sidebar' | 'horizontal';
}

// Configurable expiry dates for regional Audible New Year / holiday offers.
// UK: 4 months for 99p/mo + £10 bonus credit through 3 Jan 2027 (23:59 GMT).
// US: 4 months for $0.99/mo + $20 bonus credit through Jan 3, 2027 (11:59 PM PT).
const DEFAULT_UK_PROMO_EXPIRY = '2027-01-03T23:59:59Z';
const DEFAULT_US_PROMO_EXPIRY = '2027-01-04T07:59:59Z';
const UNVERIFIED_REGION_EXPIRY = '2026-12-16T23:59:59Z';

interface RegionalOfferInfo {
    months: number;
    amount: string;
    unit: string;
    shortUnit: string;
    bonusText: string;
    shortBonus: string;
    endsLabel: string;
    expiryIso: string;
}

export const AudiblePromoBanner: React.FC<AudiblePromoBannerProps> = ({
    affiliateLink = AUDIBLE_UK_BOUNTY_LANDING_URL,
    promoEndDate,
    variant = 'sidebar'
}) => {
    const finalLink = affiliateLink || AUDIBLE_UK_BOUNTY_LANDING_URL;
    const [isHovered, setIsHovered] = useState(false);
    const [offerInfo, setOfferInfo] = useState<RegionalOfferInfo>({
        months: 4,
        amount: '99p',
        unit: 'per month',
        shortUnit: '/mo',
        bonusText: '+ £10 Audible bonus credit',
        shortBonus: '+ £10 credit',
        endsLabel: 'Ends 3 Jan',
        expiryIso: DEFAULT_UK_PROMO_EXPIRY
    });

    // Detect visitor region/offer via timezone and locale
    useEffect(() => {
        try {
            const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
            const lang = (navigator.language || '').toLowerCase();

            const isCanada =
                tz.startsWith('Canada/') ||
                tz === 'America/Toronto' ||
                tz === 'America/Vancouver' ||
                tz === 'America/Montreal' ||
                tz === 'America/Edmonton' ||
                tz === 'America/Winnipeg' ||
                tz === 'America/Halifax' ||
                lang === 'en-ca' ||
                lang === 'fr-ca';

            if (
                tz === 'Europe/London' ||
                tz === 'Europe/Belfast' ||
                tz === 'Europe/Jersey' ||
                tz === 'Europe/Guernsey' ||
                tz === 'Europe/Isle_of_Man' ||
                lang.startsWith('en-gb')
            ) {
                // UK: 4 Months for 99p/mo + £10 bonus through 3 Jan 2027
                setOfferInfo({
                    months: 4,
                    amount: '99p',
                    unit: 'per month',
                    shortUnit: '/mo',
                    bonusText: '+ £10 Audible bonus credit',
                    shortBonus: '+ £10 credit',
                    endsLabel: 'Ends 3 Jan',
                    expiryIso: DEFAULT_UK_PROMO_EXPIRY
                });
            } else if (!isCanada && (tz.startsWith('America/') || tz.startsWith('US/') || lang === 'en-us')) {
                // US: 4 Months for $0.99/mo + $20 bonus through Jan 3, 2027
                setOfferInfo({
                    months: 4,
                    amount: '$0.99',
                    unit: 'per month',
                    shortUnit: '/mo',
                    bonusText: '+ $20 Audible bonus credit',
                    shortBonus: '+ $20 credit',
                    endsLabel: 'Ends Jan 3',
                    expiryIso: DEFAULT_US_PROMO_EXPIRY
                });
            } else {
                // Hide banner for unverified non-UK/US regions so we never display an inaccurate local offer
                setOfferInfo({
                    months: 4,
                    amount: '99p',
                    unit: 'per month',
                    shortUnit: '/mo',
                    bonusText: '',
                    shortBonus: '',
                    endsLabel: '',
                    expiryIso: UNVERIFIED_REGION_EXPIRY
                });
            }
        } catch {
            // Default UK fallback
            setOfferInfo({
                months: 4,
                amount: '99p',
                unit: 'per month',
                shortUnit: '/mo',
                bonusText: '+ £10 Audible bonus credit',
                shortBonus: '+ £10 credit',
                endsLabel: 'Ends 3 Jan',
                expiryIso: DEFAULT_UK_PROMO_EXPIRY
            });
        }
    }, []);

    // Check if promotional period has expired
    const effectiveExpiry = promoEndDate ?? offerInfo.expiryIso;
    if (effectiveExpiry) {
        const expiry = typeof effectiveExpiry === 'string' ? new Date(effectiveExpiry) : effectiveExpiry;
        if (!isNaN(expiry.getTime()) && new Date() > expiry) {
            return null; // Automatically removed after promotion ends
        }
    }

    if (!finalLink) return null;

    return (
        <>
            <style>{`
                .audible-promo-banner-mobile {
                    display: none;
                }
                @media (max-width: 850px) {
                    .audible-promo-banner-desktop {
                        display: none !important;
                    }
                    .audible-promo-banner-mobile {
                        display: flex !important;
                    }
                }
            `}</style>

            {/* Desktop Version: Editorial Card (Sidebar or Horizontal Strip) */}
            {variant === 'horizontal' ? (
                <a
                    href={finalLink}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="audible-promo-banner-desktop"
                    style={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '1.5rem',
                        backgroundColor: isHovered ? '#244438' : '#2c5143',
                        borderRadius: '1.25rem',
                        padding: '1.35rem 1.85rem',
                        textDecoration: 'none',
                        width: '100%',
                        boxSizing: 'border-box',
                        transition: 'background-color 0.2s ease',
                        cursor: 'pointer'
                    }}
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                >
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1.25rem',
                            minWidth: 0
                        }}
                    >
                        <FaAudible
                            size={38}
                            color="#ffffff"
                            style={{ flexShrink: 0 }}
                        />

                        <div style={{ textAlign: 'left', minWidth: 0 }}>
                            <div
                                style={{
                                    fontFamily: 'var(--font-body)',
                                    fontSize: '0.68rem',
                                    fontWeight: 700,
                                    letterSpacing: '0.09em',
                                    textTransform: 'uppercase',
                                    color: 'var(--color-brand-coral)',
                                    marginBottom: '0.2rem',
                                    lineHeight: 1.2
                                }}
                            >
                                Audible Holiday Offer{offerInfo.endsLabel ? ` • ${offerInfo.endsLabel}` : ''}
                            </div>
                            <div
                                style={{
                                    fontFamily: 'var(--font-serif-accent), Lora, Georgia, serif',
                                    fontStyle: 'italic',
                                    fontSize: '1.38rem',
                                    fontWeight: 400,
                                    color: '#ffffff',
                                    lineHeight: 1.2,
                                    marginBottom: '0.25rem'
                                }}
                            >
                                {offerInfo.months} Months for {offerInfo.amount} {offerInfo.unit}{offerInfo.shortBonus ? ` ${offerInfo.shortBonus}` : ''}
                            </div>
                            <div
                                style={{
                                    fontFamily: 'var(--font-body)',
                                    fontSize: '0.8rem',
                                    color: 'rgba(255, 255, 255, 0.8)',
                                    lineHeight: 1.35
                                }}
                            >
                                Limited-time New Year deal for eligible new &amp; returning listeners — ideal for 20+ hour epics.
                            </div>
                        </div>
                    </div>

                    <span
                        style={{
                            flexShrink: 0,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            backgroundColor: isHovered ? '#ffffff' : 'var(--color-brand-coral)',
                            color: isHovered ? '#2c5143' : '#ffffff',
                            fontFamily: 'var(--font-body)',
                            fontSize: '0.84rem',
                            fontWeight: 700,
                            letterSpacing: '0.03em',
                            padding: '0.68rem 1.35rem',
                            borderRadius: '9999px',
                            whiteSpace: 'nowrap',
                            transition: 'background-color 0.2s ease, color 0.2s ease'
                        }}
                    >
                        Claim Offer →
                    </span>
                </a>
            ) : (
                <a
                    href={finalLink}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="audible-promo-banner-desktop"
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center',
                        backgroundColor: isHovered ? '#244438' : '#2c5143',
                        borderRadius: '1.25rem',
                        padding: '1.25rem 1.15rem 1.15rem 1.15rem',
                        textDecoration: 'none',
                        marginTop: 0,
                        width: '100%',
                        boxSizing: 'border-box',
                        transition: 'background-color 0.2s ease',
                        cursor: 'pointer'
                    }}
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                >
                    <FaAudible
                        size={35}
                        color="#ffffff"
                        style={{
                            display: 'block',
                            marginBottom: '0.55rem'
                        }}
                    />

                    <span
                        style={{
                            fontFamily: 'var(--font-body)',
                            fontSize: '1.06rem',
                            fontWeight: 700,
                            color: isHovered ? '#ffffff' : 'var(--color-brand-coral)',
                            lineHeight: 1.2,
                            marginBottom: '0.15rem',
                            transition: 'color 0.2s ease'
                        }}
                    >
                        Audible Holiday Offer
                    </span>

                    <span
                        style={{
                            fontFamily: 'var(--font-body)',
                            fontSize: '1.06rem',
                            fontWeight: 700,
                            color: isHovered ? '#ffffff' : 'var(--color-brand-coral)',
                            lineHeight: 1.2,
                            marginBottom: '0.25rem',
                            transition: 'color 0.2s ease'
                        }}
                    >
                        {offerInfo.months} Months for {offerInfo.amount} {offerInfo.unit}
                    </span>

                    {offerInfo.bonusText && (
                        <span
                            style={{
                                fontFamily: 'var(--font-body)',
                                fontSize: '0.82rem',
                                fontWeight: 700,
                                color: '#ffffff',
                                lineHeight: 1.25,
                                marginBottom: '0.4rem'
                            }}
                        >
                            {offerInfo.bonusText}
                        </span>
                    )}

                    <span
                        style={{
                            fontFamily: 'var(--font-body)',
                            fontSize: '0.72rem',
                            color: 'rgba(255, 255, 255, 0.78)',
                            lineHeight: 1.35
                        }}
                    >
                        {offerInfo.endsLabel ? `${offerInfo.endsLabel} • ` : ''}Limited-time deal. Free trial also available
                    </span>
                </a>
            )}

            {/* Mobile Version: Sleek 1-Line Micro-Ribbon in Cloud on Forrest Green */}
            <a
                href={finalLink}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="audible-promo-banner-mobile"
                style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.45rem',
                    backgroundColor: 'var(--color-brand-forrest)',
                    color: 'var(--color-brand-cloud)',
                    borderRadius: '2rem',
                    padding: '0.45rem 0.85rem',
                    textDecoration: 'none',
                    width: '100%',
                    boxSizing: 'border-box',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden'
                }}
            >
                <FaAudible
                    size={15}
                    color="var(--color-brand-cloud)"
                    style={{ flexShrink: 0 }}
                />
                <span
                    style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        color: 'var(--color-brand-cloud)',
                        lineHeight: 1
                    }}
                >
                    {offerInfo.months} Mo for {offerInfo.amount}{offerInfo.shortUnit}{offerInfo.shortBonus ? ` ${offerInfo.shortBonus}` : ''}
                </span>
                <span
                    style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: '0.68rem',
                        fontWeight: 500,
                        color: 'var(--color-brand-cloud)',
                        opacity: 0.9,
                        lineHeight: 1
                    }}
                >
                    • {offerInfo.endsLabel || 'Limited Deal'} →
                </span>
            </a>
        </>
    );
};
