import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaAudible, FaSpotify } from 'react-icons/fa6';
import { detectAmazonStorefront, resolveAudibleAffiliateUrl } from '../utils/affiliateLinks';
import {
    PLATFORM_PRICING,
    calculatePlatformComparison,
    type PricingCurrency,
} from '../data/platformPricing';

interface Props {
    initialBookLength?: string;
    bookTitle?: string;
    bookSlug?: string;
    affiliateLink?: string;
}

function getDefaultCurrency(): PricingCurrency {
    const storefront = detectAmazonStorefront();
    if (
        storefront === 'www.amazon.com' ||
        storefront === 'www.amazon.ca' ||
        storefront === 'www.amazon.com.au'
    ) {
        return 'USD';
    }
    return 'GBP';
}

const AudiobookValueCalculator: React.FC<Props> = ({
    initialBookLength,
    bookTitle,
    bookSlug,
    affiliateLink,
}) => {
    const [hours, setHours] = useState<number>(0);
    const [minutes, setMinutes] = useState<number>(0);

    const [currency, setCurrency] = useState<PricingCurrency>(() => getDefaultCurrency());
    const [creditCost, setCreditCost] = useState<string>(() =>
        PLATFORM_PRICING[getDefaultCurrency()].audibleCredit.toFixed(2)
    );
    const [hasSpotifyPremium, setHasSpotifyPremium] = useState<boolean>(false);
    const [showCustomCredit, setShowCustomCredit] = useState<boolean>(false);

    useEffect(() => {
        if (initialBookLength) {
            const hMatch = initialBookLength.match(/(\d+)\s*(h|hr|hours|hour)/i);
            const mMatch = initialBookLength.match(/(\d+)\s*(m|min|mins|minutes|minute)/i);

            if (hMatch) setHours(parseInt(hMatch[1], 10));
            setMinutes(mMatch ? parseInt(mMatch[1], 10) : 0);
        }
    }, [initialBookLength]);

    const handleCurrencySwitch = (next: PricingCurrency) => {
        setCurrency(next);
        setCreditCost(PLATFORM_PRICING[next].audibleCredit.toFixed(2));
    };

    const totalDecimalHours = hours + minutes / 60;
    const numericCreditCost = parseFloat(creditCost);
    const safeCreditCost = Number.isFinite(numericCreditCost) && numericCreditCost >= 0
        ? numericCreditCost
        : PLATFORM_PRICING[currency].audibleCredit;

    const comparison = calculatePlatformComparison({
        totalHours: totalDecimalHours,
        hours,
        minutes,
        currency,
        creditCost: safeCreditCost,
        hasSpotifyPremium,
        bookTitle,
        bookSlug,
    });

    const isSpotifyWinner = comparison.winner === 'spotify';
    const sealBg = isSpotifyWinner ? 'var(--color-brand-forrest)' : 'var(--color-brand-coral)';
    const accentColor = isSpotifyWinner || comparison.winner === 'close'
        ? 'var(--color-brand-forrest)'
        : 'var(--color-brand-coral)';

    const hasAudibleLink = Boolean(affiliateLink && !affiliateLink.includes('libro.fm'));
    const resolvedAudibleUrl = hasAudibleLink && affiliateLink
        ? resolveAudibleAffiliateUrl(affiliateLink)
        : undefined;

    const symbol = PLATFORM_PRICING[currency].symbol;

    return (
        <>
            <style>{`
                .value-calc-mobile {
                    display: none;
                }
                .value-calc-input::-webkit-inner-spin-button,
                .value-calc-input::-webkit-outer-spin-button {
                    -webkit-appearance: none;
                    margin: 0;
                }
                .value-calc-input {
                    -moz-appearance: textfield;
                }
                .value-calc-cta-primary {
                    background-color: var(--color-brand-coral);
                    color: #ffffff;
                    border: 1.5px solid var(--color-brand-coral);
                    transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.15s ease;
                }
                .value-calc-cta-primary:hover {
                    background-color: var(--color-brand-forrest);
                    border-color: var(--color-brand-forrest);
                    transform: translateY(-1px);
                }
                .value-calc-cta-outline {
                    background-color: transparent;
                    color: var(--color-brand-forrest);
                    border: 1.5px solid rgba(44, 81, 67, 0.42);
                    transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
                }
                .value-calc-cta-outline:hover {
                    background-color: var(--color-brand-forrest);
                    border-color: var(--color-brand-forrest);
                    color: var(--color-brand-cloud);
                }
                @media (max-width: 850px) {
                    .value-calc-desktop {
                        display: none !important;
                    }
                    .value-calc-mobile {
                        display: flex !important;
                    }
                }
            `}</style>

            {/* Desktop Version (> 850px): Editorial Verdict Card */}
            <div
                className="value-calc-desktop"
                style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.54)',
                    borderRadius: '1.5rem',
                    padding: '1.75rem 1.75rem 1.65rem 1.75rem',
                    width: '100%',
                    marginBottom: '2rem',
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                }}
            >
                {/* 1. Whisper-quiet utility bar: Eyebrow + minimal £/$ switch */}
                <div
                    style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '1.25rem',
                    }}
                >
                    <span
                        style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '0.64rem',
                            fontWeight: 700,
                            letterSpacing: '0.11em',
                            textTransform: 'uppercase',
                            color: 'var(--color-brand-forrest)',
                            opacity: 0.72,
                        }}
                    >
                        Where to Listen
                    </span>

                    <div
                        role="group"
                        aria-label="Currency selector"
                        style={{
                            display: 'inline-flex',
                            backgroundColor: 'rgba(255, 255, 255, 0.85)',
                            border: '1px solid rgba(44, 81, 67, 0.12)',
                            borderRadius: '999px',
                            padding: '2px',
                        }}
                    >
                        <button
                            type="button"
                            onClick={() => handleCurrencySwitch('GBP')}
                            style={{
                                border: 'none',
                                borderRadius: '999px',
                                padding: '2px 10px',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                fontFamily: 'Inter, sans-serif',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                backgroundColor: currency === 'GBP' ? 'var(--color-brand-forrest)' : 'transparent',
                                color: currency === 'GBP' ? 'var(--color-brand-cloud)' : 'var(--color-brand-forrest)',
                            }}
                        >
                            £
                        </button>
                        <button
                            type="button"
                            onClick={() => handleCurrencySwitch('USD')}
                            style={{
                                border: 'none',
                                borderRadius: '999px',
                                padding: '2px 10px',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                fontFamily: 'Inter, sans-serif',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                backgroundColor: currency === 'USD' ? 'var(--color-brand-forrest)' : 'transparent',
                                color: currency === 'USD' ? 'var(--color-brand-cloud)' : 'var(--color-brand-forrest)',
                            }}
                        >
                            $
                        </button>
                    </div>
                </div>

                {/* 2. Single Iconic Verdict Seal with Brand SVG Mark */}
                <div
                    style={{
                        width: '180px',
                        height: '180px',
                        flexShrink: 0,
                        backgroundColor: sealBg,
                        borderRadius: '50%',
                        margin: '0 auto 1.15rem auto',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '1.1rem',
                        boxSizing: 'border-box',
                        textAlign: 'center',
                        color: 'var(--color-brand-cloud)',
                        transition: 'background-color 0.25s ease',
                    }}
                >
                    <div style={{ marginBottom: '4px', opacity: 0.95, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {isSpotifyWinner ? (
                            <FaSpotify size={20} aria-hidden="true" />
                        ) : (
                            <FaAudible size={22} aria-hidden="true" />
                        )}
                    </div>
                    <div
                        style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '0.58rem',
                            fontWeight: 700,
                            letterSpacing: '0.11em',
                            textTransform: 'uppercase',
                            opacity: 0.88,
                            marginBottom: '1px',
                        }}
                    >
                        {comparison.sealEyebrow}
                    </div>
                    <div
                        style={{
                            fontFamily: 'var(--font-serif-accent)',
                            fontSize: '31px',
                            lineHeight: 1.05,
                            fontWeight: 700,
                            fontStyle: 'italic',
                        }}
                    >
                        {comparison.sealPlatform}
                    </div>
                    <div
                        style={{
                            width: '28px',
                            height: '1px',
                            backgroundColor: 'rgba(234, 232, 218, 0.45)',
                            margin: '8px 0 7px 0',
                        }}
                    />
                    <div
                        style={{
                            fontFamily: 'var(--font-serif-accent)',
                            fontSize: '1.02rem',
                            lineHeight: 1.1,
                            fontWeight: 600,
                            fontStyle: 'italic',
                        }}
                    >
                        {comparison.sealRate}
                    </div>
                    <div
                        style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '0.62rem',
                            fontWeight: 600,
                            opacity: 0.9,
                            marginTop: '3px',
                        }}
                    >
                        {comparison.sealNote}
                    </div>
                </div>

                {/* Crisp 1-sentence editorial verdict */}
                <p
                    style={{
                        fontFamily: 'var(--font-serif-accent)',
                        fontStyle: 'italic',
                        color: 'var(--color-brand-forrest)',
                        fontSize: '1.02rem',
                        lineHeight: 1.38,
                        textAlign: 'center',
                        margin: '0 0 1.25rem 0',
                        padding: '0 0.25rem',
                    }}
                >
                    {comparison.headlinePrefix}
                    <strong style={{ color: accentColor, fontWeight: 700 }}>
                        {comparison.headlineAccent}
                    </strong>
                    {comparison.headlineSuffix}
                </p>

                {/* 3. Hairline-Ruled 2-Row Book Ledger (Zero nested boxes) */}
                <div
                    style={{
                        width: '100%',
                        borderTop: '1px solid rgba(44, 81, 67, 0.16)',
                        borderBottom: '1px solid rgba(44, 81, 67, 0.16)',
                        marginBottom: '1.25rem',
                    }}
                >
                    {/* Audible Row */}
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.75rem',
                            padding: '0.75rem 0',
                            borderBottom: '1px solid rgba(44, 81, 67, 0.1)',
                        }}
                    >
                        <div style={{ minWidth: 0, textAlign: 'left' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                <FaAudible
                                    size={15}
                                    aria-hidden="true"
                                    style={{
                                        color: isSpotifyWinner ? 'rgba(44, 81, 67, 0.5)' : 'var(--color-brand-coral)',
                                        flexShrink: 0,
                                    }}
                                />
                                <span
                                    style={{
                                        fontFamily: 'Inter, sans-serif',
                                        fontSize: '0.84rem',
                                        fontWeight: 700,
                                        color: 'var(--color-brand-forrest)',
                                    }}
                                >
                                    Audible
                                </span>
                            </div>
                            <div
                                style={{
                                    fontFamily: 'Inter, sans-serif',
                                    fontSize: '0.68rem',
                                    color: 'var(--color-brand-slate)',
                                    opacity: 0.78,
                                    marginTop: '2px',
                                    paddingLeft: '22px',
                                    lineHeight: 1.3,
                                }}
                            >
                                {comparison.audiblePlanLabel}
                            </div>
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                            <div
                                style={{
                                    fontFamily: 'var(--font-serif-accent)',
                                    fontStyle: 'italic',
                                    fontWeight: 700,
                                    fontSize: '1.1rem',
                                    lineHeight: 1.1,
                                    color: 'var(--color-brand-forrest)',
                                    opacity: isSpotifyWinner ? 0.78 : 1,
                                }}
                            >
                                {comparison.audibleRateLabel}
                            </div>
                            <div
                                style={{
                                    fontFamily: 'Inter, sans-serif',
                                    fontSize: '0.65rem',
                                    color: 'var(--color-brand-forrest)',
                                    opacity: 0.68,
                                    marginTop: '2px',
                                }}
                            >
                                {comparison.audibleTotalLabel}
                            </div>
                        </div>
                    </div>

                    {/* Spotify Row */}
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.75rem',
                            padding: '0.75rem 0',
                        }}
                    >
                        <div style={{ minWidth: 0, textAlign: 'left' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                <FaSpotify
                                    size={14}
                                    aria-hidden="true"
                                    style={{
                                        color: isSpotifyWinner || comparison.winner === 'close'
                                            ? 'var(--color-brand-forrest)'
                                            : 'rgba(44, 81, 67, 0.45)',
                                        flexShrink: 0,
                                    }}
                                />
                                <span
                                    style={{
                                        fontFamily: 'Inter, sans-serif',
                                        fontSize: '0.84rem',
                                        fontWeight: 700,
                                        color: 'var(--color-brand-forrest)',
                                    }}
                                >
                                    Spotify
                                </span>
                            </div>
                            <div
                                style={{
                                    fontFamily: 'Inter, sans-serif',
                                    fontSize: '0.68rem',
                                    color: 'var(--color-brand-slate)',
                                    opacity: 0.78,
                                    marginTop: '2px',
                                    paddingLeft: '21px',
                                    lineHeight: 1.3,
                                }}
                            >
                                {comparison.spotifyPlanLabel}
                            </div>
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                            <div
                                style={{
                                    fontFamily: 'var(--font-serif-accent)',
                                    fontStyle: 'italic',
                                    fontWeight: isSpotifyWinner ? 700 : 600,
                                    fontSize: isSpotifyWinner ? '1.1rem' : '1.02rem',
                                    lineHeight: 1.1,
                                    color: isSpotifyWinner ? 'var(--color-brand-forrest)' : 'var(--color-brand-slate)',
                                    opacity: isSpotifyWinner ? 1 : comparison.winner === 'close' ? 0.92 : 0.72,
                                }}
                            >
                                {comparison.spotifyRateLabel}
                            </div>
                            <div
                                style={{
                                    fontFamily: 'Inter, sans-serif',
                                    fontSize: '0.65rem',
                                    color: 'var(--color-brand-slate)',
                                    opacity: 0.64,
                                    marginTop: '2px',
                                }}
                            >
                                {comparison.spotifyTotalLabel}
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3b. Sleek 1-Tap Spotify Premium Subscriber Toggle (hidden on Audible Exclusives) */}
                {!comparison.isAudibleExclusive && (
                    <div
                        style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.75rem',
                            marginTop: '-0.55rem',
                            marginBottom: '1.1rem',
                            padding: '0.45rem 0.75rem',
                            borderRadius: '0.85rem',
                            backgroundColor: 'rgba(255, 255, 255, 0.55)',
                            border: '1px solid rgba(44, 81, 67, 0.1)',
                            boxSizing: 'border-box',
                        }}
                    >
                        <span
                            style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '0.7rem',
                                fontWeight: 600,
                                color: 'var(--color-brand-forrest)',
                                textAlign: 'left',
                            }}
                        >
                            Already pay for Spotify Premium?
                        </span>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={hasSpotifyPremium}
                            onClick={() => setHasSpotifyPremium(prev => !prev)}
                            style={{
                                position: 'relative',
                                width: '36px',
                                height: '20px',
                                borderRadius: '999px',
                                border: 'none',
                                padding: 0,
                                cursor: 'pointer',
                                flexShrink: 0,
                                transition: 'background-color 0.2s ease',
                                backgroundColor: hasSpotifyPremium
                                    ? 'var(--color-brand-forrest)'
                                    : 'rgba(44, 81, 67, 0.22)',
                            }}
                        >
                            <span
                                style={{
                                    position: 'absolute',
                                    top: '2px',
                                    left: hasSpotifyPremium ? '18px' : '2px',
                                    width: '16px',
                                    height: '16px',
                                    borderRadius: '50%',
                                    backgroundColor: '#ffffff',
                                    transition: 'left 0.2s ease',
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.18)',
                                }}
                            />
                        </button>
                    </div>
                )}

                {/* 4. Context-Aware Audible CTA (Clean — no static price on button) */}
                {resolvedAudibleUrl && (
                    <a
                        href={resolvedAudibleUrl}
                        target="_blank"
                        rel="noopener noreferrer nofollow sponsored"
                        className={comparison.ctaPrimary ? 'value-calc-cta-primary' : 'value-calc-cta-outline'}
                        style={{
                            width: '100%',
                            padding: '0.78rem 1.25rem',
                            borderRadius: '999px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '0.88rem',
                            fontWeight: 700,
                            textDecoration: 'none',
                            boxSizing: 'border-box',
                            marginBottom: '1rem',
                        }}
                    >
                        {comparison.ctaPrimary ? (
                            <>
                                <span>Listen on Audible</span>
                                <img
                                    src="/audible-chevron.png"
                                    alt=""
                                    style={{ width: '18px', height: 'auto', display: 'block' }}
                                />
                            </>
                        ) : (
                            <span>Or own permanently on Audible &rarr;</span>
                        )}
                    </a>
                )}

                {/* 5. Quiet Offset Editorial Paragraph + Progressive Disclosure */}
                <div
                    style={{
                        width: '100%',
                        textAlign: 'left',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '0.69rem',
                        color: 'var(--color-brand-forrest)',
                        opacity: 0.78,
                        lineHeight: 1.5,
                    }}
                >
                    <p style={{ margin: '0 0 0.55rem 0' }}>{comparison.explanationParagraph}</p>

                    <div
                        style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.5rem',
                            paddingTop: '0.15rem',
                        }}
                    >
                        <button
                            type="button"
                            onClick={() => setShowCustomCredit(prev => !prev)}
                            style={{
                                border: 'none',
                                background: 'transparent',
                                padding: 0,
                                cursor: 'pointer',
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '0.69rem',
                                color: 'var(--color-brand-forrest)',
                                textDecoration: 'underline',
                                textUnderlineOffset: '2px',
                                opacity: 0.9,
                            }}
                        >
                            {showCustomCredit ? 'Hide credit cost' : 'Custom credit price?'}
                        </button>

                        <Link
                            to="/journal/spotify-vs-audible-for-40-hour-audiobooks/"
                            style={{
                                fontFamily: 'var(--font-serif-accent)',
                                fontStyle: 'italic',
                                fontSize: '0.78rem',
                                color: 'var(--color-brand-coral)',
                                textDecoration: 'underline',
                                textUnderlineOffset: '2px',
                            }}
                        >
                            Full comparison guide &rarr;
                        </Link>
                    </div>

                    {showCustomCredit && (
                        <div
                            style={{
                                marginTop: '0.7rem',
                                paddingTop: '0.7rem',
                                borderTop: '1px dashed rgba(44, 81, 67, 0.22)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '0.5rem',
                            }}
                        >
                            <label
                                htmlFor="desktop-credit-cost-input"
                                style={{
                                    fontSize: '0.72rem',
                                    fontWeight: 600,
                                    color: 'var(--color-brand-forrest)',
                                }}
                            >
                                Your Audible credit cost:
                            </label>
                            <div style={{ position: 'relative', width: '108px', height: '32px', display: 'flex' }}>
                                <span
                                    style={{
                                        position: 'absolute',
                                        left: '0.7rem',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        color: 'var(--color-brand-forrest)',
                                        fontWeight: 600,
                                        fontSize: '0.82rem',
                                    }}
                                >
                                    {symbol}
                                </span>
                                <input
                                    id="desktop-credit-cost-input"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={creditCost}
                                    onChange={(e) => setCreditCost(e.target.value)}
                                    className="value-calc-input"
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        padding: '0 0.65rem 0 1.55rem',
                                        borderRadius: '999px',
                                        border: '1px solid rgba(44, 81, 67, 0.22)',
                                        fontFamily: 'Inter, sans-serif',
                                        fontSize: '0.82rem',
                                        color: 'var(--color-brand-forrest)',
                                        backgroundColor: '#ffffff',
                                        boxSizing: 'border-box',
                                        outline: 'none',
                                    }}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Mobile Version (<= 850px): Compact, no duplicate Coral button competing with sticky dock */}
            <div
                className="value-calc-mobile"
                style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.54)',
                    borderRadius: '1.25rem',
                    padding: '1.15rem 1.05rem',
                    width: '100%',
                    marginBottom: '1.25rem',
                    boxSizing: 'border-box',
                    flexDirection: 'column',
                    gap: '0.85rem',
                }}
            >
                {/* Top row: Compact circle + verdict + £/$ switcher */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
                    <div
                        style={{
                            width: '92px',
                            height: '92px',
                            borderRadius: '50%',
                            backgroundColor: sealBg,
                            color: 'var(--color-brand-cloud)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            textAlign: 'center',
                            padding: '0.5rem',
                            boxSizing: 'border-box',
                            flexShrink: 0,
                        }}
                    >
                        <div style={{ marginBottom: '2px', opacity: 0.95 }}>
                            {isSpotifyWinner ? (
                                <FaSpotify size={14} aria-hidden="true" />
                            ) : (
                                <FaAudible size={15} aria-hidden="true" />
                            )}
                        </div>
                        <div
                            style={{
                                fontFamily: 'var(--font-serif-accent)',
                                fontStyle: 'italic',
                                fontWeight: 700,
                                fontSize: '1.18rem',
                                lineHeight: 1.05,
                            }}
                        >
                            {comparison.sealPlatform}
                        </div>
                        <div
                            style={{
                                fontFamily: 'var(--font-serif-accent)',
                                fontStyle: 'italic',
                                fontSize: '0.72rem',
                                marginTop: '2px',
                                opacity: 0.95,
                            }}
                        >
                            {comparison.sealRate.replace(' / ', '/')}
                        </div>
                    </div>

                    <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                marginBottom: '0.25rem',
                            }}
                        >
                            <span
                                style={{
                                    fontFamily: 'Inter, sans-serif',
                                    fontSize: '0.6rem',
                                    fontWeight: 700,
                                    letterSpacing: '0.1em',
                                    textTransform: 'uppercase',
                                    color: 'var(--color-brand-forrest)',
                                    opacity: 0.68,
                                }}
                            >
                                Where to Listen
                            </span>
                            <div
                                style={{
                                    display: 'inline-flex',
                                    backgroundColor: 'rgba(255, 255, 255, 0.85)',
                                    border: '1px solid rgba(44, 81, 67, 0.12)',
                                    borderRadius: '999px',
                                    padding: '1px',
                                }}
                            >
                                <button
                                    type="button"
                                    onClick={() => handleCurrencySwitch('GBP')}
                                    style={{
                                        border: 'none',
                                        borderRadius: '999px',
                                        padding: '1px 8px',
                                        fontSize: '0.66rem',
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                        backgroundColor: currency === 'GBP' ? 'var(--color-brand-forrest)' : 'transparent',
                                        color: currency === 'GBP' ? 'var(--color-brand-cloud)' : 'var(--color-brand-forrest)',
                                    }}
                                >
                                    £
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleCurrencySwitch('USD')}
                                    style={{
                                        border: 'none',
                                        borderRadius: '999px',
                                        padding: '1px 8px',
                                        fontSize: '0.66rem',
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                        backgroundColor: currency === 'USD' ? 'var(--color-brand-forrest)' : 'transparent',
                                        color: currency === 'USD' ? 'var(--color-brand-cloud)' : 'var(--color-brand-forrest)',
                                    }}
                                >
                                    $
                                </button>
                            </div>
                        </div>

                        <p
                            style={{
                                fontFamily: 'var(--font-serif-accent)',
                                fontStyle: 'italic',
                                fontSize: '0.88rem',
                                lineHeight: 1.32,
                                color: 'var(--color-brand-forrest)',
                                margin: 0,
                            }}
                        >
                            {comparison.headlinePrefix}
                            <strong style={{ color: accentColor, fontWeight: 700 }}>
                                {comparison.headlineAccent}
                            </strong>
                            {comparison.headlineSuffix}
                        </p>
                    </div>
                </div>

                {/* Compact 2-line ledger */}
                <div
                    style={{
                        borderTop: '1px solid rgba(44, 81, 67, 0.14)',
                        borderBottom: '1px solid rgba(44, 81, 67, 0.14)',
                        fontSize: '0.76rem',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0.5rem 0',
                            borderBottom: '1px solid rgba(44, 81, 67, 0.08)',
                        }}
                    >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-brand-forrest)', fontWeight: 700 }}>
                            <FaAudible size={13} style={{ color: isSpotifyWinner ? 'rgba(44, 81, 67, 0.5)' : 'var(--color-brand-coral)' }} />
                            Audible
                            <span style={{ fontWeight: 400, opacity: 0.72, fontSize: '0.7rem' }}>
                                ({symbol}{safeCreditCost.toFixed(2)}, own)
                            </span>
                        </span>
                        <span style={{ fontFamily: 'var(--font-serif-accent)', fontStyle: 'italic', fontWeight: 700, color: 'var(--color-brand-forrest)' }}>
                            {comparison.audibleRateLabel}
                        </span>
                    </div>
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0.5rem 0',
                        }}
                    >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-brand-forrest)', fontWeight: 600 }}>
                            <FaSpotify size={12} style={{ color: isSpotifyWinner ? 'var(--color-brand-forrest)' : 'rgba(44, 81, 67, 0.45)' }} />
                            Spotify
                            <span style={{ fontWeight: 400, opacity: 0.72, fontSize: '0.7rem' }}>
                                ({comparison.spotifyShortPlan})
                            </span>
                        </span>
                        <span style={{ fontFamily: 'var(--font-serif-accent)', fontStyle: 'italic', fontWeight: isSpotifyWinner ? 700 : 600, color: isSpotifyWinner ? 'var(--color-brand-forrest)' : 'var(--color-brand-slate)', opacity: isSpotifyWinner ? 1 : 0.75 }}>
                            {comparison.spotifyRateLabel}
                        </span>
                    </div>
                </div>

                {/* Mobile 1-Tap Spotify Premium Toggle */}
                {!comparison.isAudibleExclusive && (
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.5rem',
                            padding: '0.4rem 0.65rem',
                            borderRadius: '0.75rem',
                            backgroundColor: 'rgba(255, 255, 255, 0.55)',
                            border: '1px solid rgba(44, 81, 67, 0.1)',
                        }}
                    >
                        <span
                            style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '0.68rem',
                                fontWeight: 600,
                                color: 'var(--color-brand-forrest)',
                            }}
                        >
                            Already pay for Spotify Premium?
                        </span>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={hasSpotifyPremium}
                            onClick={() => setHasSpotifyPremium(prev => !prev)}
                            style={{
                                position: 'relative',
                                width: '34px',
                                height: '19px',
                                borderRadius: '999px',
                                border: 'none',
                                padding: 0,
                                cursor: 'pointer',
                                flexShrink: 0,
                                transition: 'background-color 0.2s ease',
                                backgroundColor: hasSpotifyPremium
                                    ? 'var(--color-brand-forrest)'
                                    : 'rgba(44, 81, 67, 0.22)',
                            }}
                        >
                            <span
                                style={{
                                    position: 'absolute',
                                    top: '2px',
                                    left: hasSpotifyPremium ? '17px' : '2px',
                                    width: '15px',
                                    height: '15px',
                                    borderRadius: '50%',
                                    backgroundColor: '#ffffff',
                                    transition: 'left 0.2s ease',
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.18)',
                                }}
                            />
                        </button>
                    </div>
                )}

                {/* Quiet mobile footer */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.64rem', color: 'var(--color-brand-forrest)', opacity: 0.68 }}>
                        Spotify licensing varies by publisher
                    </span>
                    <Link
                        to="/journal/spotify-vs-audible-for-40-hour-audiobooks/"
                        style={{
                            fontFamily: 'var(--font-serif-accent)',
                            fontStyle: 'italic',
                            fontSize: '0.75rem',
                            color: 'var(--color-brand-coral)',
                            textDecoration: 'underline',
                            textUnderlineOffset: '2px',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        Full guide &rarr;
                    </Link>
                </div>
            </div>
        </>
    );
};

export default AudiobookValueCalculator;
