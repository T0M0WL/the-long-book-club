import React, { useEffect } from 'react';
import { useSetHeaderTheme } from '../context/HeaderContext';

export const PrivacyPolicy: React.FC = () => {
    useSetHeaderTheme({
        logoColor: 'var(--color-brand-forrest)',
        textColor: 'var(--color-brand-forrest)',
        hamburgerColor: 'var(--color-brand-forrest)',
        activeLink: '',
        activeLinkBg: 'var(--color-brand-forrest)',
        activeLinkText: 'var(--color-brand-cloud)'
    });

    // Scroll to top on mount
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '10rem 1.5rem 6rem' }}>
            <h1 style={{
                fontFamily: 'var(--font-serif-accent), Lora, Georgia, serif',
                fontStyle: 'italic',
                fontWeight: 400,
                fontSize: '2.5rem',
                marginBottom: 0
            }}>
                Privacy Policy & Disclosures
            </h1>

            <div
                aria-hidden="true"
                style={{
                    width: '72px',
                    height: '3px',
                    backgroundColor: 'var(--color-brand-sage)',
                    borderRadius: '2px',
                    margin: '1.75rem auto 2.75rem'
                }}
            />

            <section style={{ marginBottom: '2.5rem' }}>
                <h2>Amazon Affiliate Disclosure</h2>
                <p style={{ lineHeight: '1.7', marginBottom: '1rem' }}>
                    The Long Book Club is a participant in the Amazon Services LLC Associates Program, an affiliate advertising program designed to provide a means for sites to earn advertising fees by advertising and linking to Amazon.com and Amazon.co.uk.
                </p>
                <p style={{ lineHeight: '1.7' }}>
                    As an Amazon Associate, we earn from qualifying purchases.
                </p>
            </section>

            <section style={{ marginBottom: '2.5rem' }}>
                <h2>Audible & Subscriptions</h2>
                <p style={{ lineHeight: '1.7' }}>
                    We promote Audible memberships and audiobooks. We may receive a fixed "bounty" commission if you sign up for a free trial or paid membership through our links. This comes at no additional cost to you and helps support the site.
                </p>
            </section>
        </div>
    );
};
