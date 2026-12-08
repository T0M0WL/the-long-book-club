import React from 'react';
import { FaInstagram, FaTiktok, FaYoutube } from 'react-icons/fa6';
import { Newsletter } from './Newsletter';

export const Footer: React.FC = () => {
    return (
        <>
            <Newsletter />
            <footer style={{
                position: 'relative', // Context for z-index
                zIndex: 10000, // Sit above global noise overlay
                padding: '3rem 1rem',
                backgroundImage: "url('/assets/collections-hero-images/LongBookClub-Collections-background-01.gif')",
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                borderTop: 'none',
                color: 'var(--color-brand-cloud)', // User Update: Cloud Text
                fontSize: '0.875rem',
                textAlign: 'center'
            }}>
                <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

                    {/* Brand Logo - Tinted to Cloud */}
                    <div className="footer-logo" style={{
                        width: '225px', // Increased by 25% (180 -> 225)
                        height: '125px', // Increased by 25% (100 -> 125)
                        backgroundColor: 'var(--color-brand-cloud)', // Cloud Color
                        maskImage: 'url(/assets/lbc-logo-stack-v2.svg)',
                        maskSize: 'contain',
                        maskRepeat: 'no-repeat',
                        maskPosition: 'center',
                        WebkitMaskImage: 'url(/assets/lbc-logo-stack-v2.svg)',
                        WebkitMaskSize: 'contain',
                        WebkitMaskRepeat: 'no-repeat',
                        WebkitMaskPosition: 'center',
                        marginBottom: '2rem'
                    }} />

                    {/* Social Links */}
                    <div style={{
                        display: 'flex',
                        gap: '1.5rem',
                        marginBottom: '2rem',
                        justifyContent: 'center'
                    }}>
                        <a href="https://www.instagram.com/thelongbookclub" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-brand-cloud)', fontSize: '1.5rem', transition: 'color 0.3s, transform 0.3s' }} onMouseEnter={e => { e.currentTarget.style.color = 'var(--color-brand-forrest)'; e.currentTarget.style.transform = 'scale(1.1)'; }} onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-brand-cloud)'; e.currentTarget.style.transform = 'scale(1)'; }}>
                            <FaInstagram />
                        </a>
                        <a href="https://www.tiktok.com/@thelongbookclub" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-brand-cloud)', fontSize: '1.5rem', transition: 'color 0.3s, transform 0.3s' }} onMouseEnter={e => { e.currentTarget.style.color = 'var(--color-brand-forrest)'; e.currentTarget.style.transform = 'scale(1.1)'; }} onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-brand-cloud)'; e.currentTarget.style.transform = 'scale(1)'; }}>
                            <FaTiktok />
                        </a>
                        <a href="https://www.youtube.com/@TheLongBookClub" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-brand-cloud)', fontSize: '1.5rem', transition: 'color 0.3s, transform 0.3s' }} onMouseEnter={e => { e.currentTarget.style.color = 'var(--color-brand-forrest)'; e.currentTarget.style.transform = 'scale(1.1)'; }} onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-brand-cloud)'; e.currentTarget.style.transform = 'scale(1)'; }}>
                            <FaYoutube />
                        </a>
                    </div>

                    {/* Top-Level Directory Navigation */}
                    <nav
                        aria-label="Footer Navigation"
                        style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: 'clamp(0.75rem, 2.5vw, 1.5rem)',
                            marginBottom: '2rem',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '0.85rem',
                            fontWeight: 700,
                            letterSpacing: '0.08em',
                            textTransform: 'uppercase'
                        }}
                    >
                        <a href="/collections/" style={{ color: 'var(--color-brand-cloud)', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--color-brand-forrest)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--color-brand-cloud)'}>Collections</a>
                        <span style={{ opacity: 0.4 }}>•</span>
                        <a href="/authors/" style={{ color: 'var(--color-brand-cloud)', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--color-brand-forrest)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--color-brand-cloud)'}>Authors</a>
                        <span style={{ opacity: 0.4 }}>•</span>
                        <a href="/narrators/" style={{ color: 'var(--color-brand-cloud)', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--color-brand-forrest)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--color-brand-cloud)'}>Narrators</a>
                        <span style={{ opacity: 0.4 }}>•</span>
                        <a href="/long-book-finder/" style={{ color: 'var(--color-brand-cloud)', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--color-brand-forrest)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--color-brand-cloud)'}>Finder</a>
                        <span style={{ opacity: 0.4 }}>•</span>
                        <a href="/journal/" style={{ color: 'var(--color-brand-cloud)', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--color-brand-forrest)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--color-brand-cloud)'}>Journal</a>
                        <span style={{ opacity: 0.4 }}>•</span>
                        <a href="/ledger/" style={{ color: 'var(--color-brand-cloud)', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--color-brand-forrest)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--color-brand-cloud)'}>Ledger</a>
                    </nav>

                    <p style={{ marginBottom: '1.5rem', opacity: 0.9 }}>
                        &copy; {new Date().getFullYear()} All rights reserved. | <a href="/privacy/" style={{ color: 'inherit', textDecoration: 'underline', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--color-brand-forrest)'} onMouseLeave={e => e.currentTarget.style.color = 'inherit'}>Privacy Policy</a>
                    </p>

                    {/* Amazon Associates Disclosure */}
                    <p style={{
                        fontSize: '0.75rem',
                        fontStyle: 'italic',
                        opacity: 0.7,
                        maxWidth: '600px',
                        margin: '0 auto'
                    }}>
                        As an Amazon Associate we may earn a small amount from qualifying purchases.
                    </p>
                </div>
            </footer>
        </>
    );
};
