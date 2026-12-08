
import { collections } from '../data/collections';
import { CollectionCard } from '../components/CollectionCard';
import { SEO } from '../components/SEO';
import { Hero } from '../components/Hero';
import { useSetHeaderTheme } from '../context/HeaderContext';
import { GoogleFavoritesLink } from '../components/GoogleFavoritesLink';

export const Collections = () => {
    useSetHeaderTheme({
        logoColor: 'var(--color-brand-cloud)',
        textColor: 'var(--color-brand-cloud)',
        hamburgerColor: 'var(--color-brand-cloud)',
        activeLink: 'collections',
        activeLinkBg: 'var(--color-brand-cloud)',
        activeLinkText: 'var(--color-brand-coral)'
    });

    const trendingSlugs = ['winter-audiobooks', 'best-long-books-2026', 'dark-academia', 'graphic-audio'];
    const trendingCollections = trendingSlugs
        .map(slug => collections.find(c => c.slug === slug))
        .filter((c): c is NonNullable<typeof c> => Boolean(c));

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <SEO
                title="Curated Collections"
                description="Explore our curated lists of the best long-form audiobooks."
                canonical="https://thelongbookclub.com/collections/"
            />
            <Hero
                backgroundImage="/assets/collections-hero-images/LongBookClub-Collections-background-01.gif"
                title={<>Curated <br /> Collections</>}
                subtitle="Searching for a trending micro-genre or the longest audiobooks ever? Try these hand-picked collections as inspiration for your next long listen."
                showCornerGraphics={false}
                topGraphic="/assets/collections-hero-images/collections-graphic.svg"
                topGraphicDimensions={{ width: '120px', height: '85px' }}
                sectionHeight="auto"
                sectionMinHeight="600px"
                sectionPadding="11rem 1rem 8rem 1rem"
                contentPaddingTop="0"
                titleFontSize="4.5rem"
                titleLineHeight={1.05}
                titleOpacity={0.88}
                titleColor="white"
                subtitleColor="white"
                contentBlendMode="overlay"
                titleBlendMode="overlay"
                subtitleBlendMode="overlay"
                topGraphicBlendMode="normal"
                chevronBlendMode="overlay"
                overlayOpacity={0}
            />

            <div className="page-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div id="scroll-target" style={{ scrollMarginTop: '2rem', height: 0 }} />

                {/* Trending Collections Section (4-Across Compact Cards) */}
                {trendingCollections.length > 0 && (
                    <section style={{ width: '100%', maxWidth: '1200px', marginBottom: '4.5rem', textAlign: 'center' }}>
                        <div style={{ marginBottom: '2.5rem' }}>
                            <h2 style={{
                                fontFamily: 'var(--font-serif-accent), Lora, Georgia, serif',
                                fontSize: 'clamp(1.85rem, 3vw, 2.45rem)',
                                fontStyle: 'italic',
                                fontWeight: 400,
                                color: 'var(--color-brand-forrest)',
                                margin: '0 0 1.25rem 0',
                                lineHeight: 1.2,
                                letterSpacing: '-0.02em'
                            }}>
                                Trending Collections
                            </h2>
                            <div style={{
                                width: '42px',
                                height: '1px',
                                backgroundColor: 'var(--color-brand-forrest)',
                                margin: '0 auto',
                                opacity: 0.55
                            }} />
                        </div>

                        <div className="trending-collections-grid">
                            {trendingCollections.map(collection => (
                                <CollectionCard key={`trending-${collection.id}`} collection={collection} compact />
                            ))}
                        </div>

                        <div style={{
                            width: '100%',
                            height: '1px',
                            backgroundColor: 'rgba(44, 81, 67, 0.15)',
                            marginTop: '3rem'
                        }} />
                    </section>
                )}

                {/* All Curated Collections Heading */}
                <div style={{ width: '100%', maxWidth: '1200px', marginBottom: '2.5rem', textAlign: 'center' }}>
                    <h2 style={{
                        fontFamily: 'var(--font-serif-accent), Lora, Georgia, serif',
                        fontSize: 'clamp(1.85rem, 3vw, 2.45rem)',
                        fontStyle: 'italic',
                        fontWeight: 400,
                        color: 'var(--color-brand-forrest)',
                        margin: '0 0 1.25rem 0',
                        lineHeight: 1.2,
                        letterSpacing: '-0.02em'
                    }}>
                        All Curated Collections
                    </h2>
                    <div style={{
                        width: '42px',
                        height: '1px',
                        backgroundColor: 'var(--color-brand-forrest)',
                        margin: '0 auto',
                        opacity: 0.55
                    }} />
                </div>

                <div className="collections-grid">
                    {collections.map(collection => (
                        <CollectionCard key={collection.id} collection={collection} />
                    ))}
                </div>

                {/* Subtle Google Favorites Text Link */}
                <GoogleFavoritesLink
                    prefix="Want our newest curated lists first in Google Search & Discover? "
                    linkText="Add to favorites on Google"
                    style={{ marginTop: '4rem', marginBottom: '2rem' }}
                />
            </div>

            <style>{`
                .trending-collections-grid {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 1.5rem;
                    width: 100%;
                    max-width: 1200px;
                    margin: 0 auto;
                }
                @media (max-width: 1100px) {
                    .trending-collections-grid {
                        grid-template-columns: repeat(2, 1fr);
                    }
                }
                @media (max-width: 600px) {
                    .trending-collections-grid {
                        grid-template-columns: 1fr;
                    }
                }
            `}</style>
        </div>
    );
};
