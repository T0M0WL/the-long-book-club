import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

interface SEOProps {
    title?: string;
    description?: string;
    image?: string;
    canonical?: string;
    type?: 'website' | 'article' | 'book';
    schema?: string; // JSON-LD string
    themeColor?: string; // Hex code for browser UI (notch/status bar)
    publishedTime?: string; // ISO date string for article:published_time
}

export const SEO = ({ title, description, image, canonical, type = 'website', schema, themeColor = '#2c5143', publishedTime }: SEOProps) => {
    const location = useLocation();
    const baseUrl = 'https://thelongbookclub.com';

    // Dynamic canonical: Use provided or constructing from current path
    const pathname = location.pathname;
    // Standardize: ensure trailing slash on directory paths
    const cleanPath = pathname.endsWith('/') ? pathname : `${pathname}/`;
    
    // Ensure the canonical URL has a trailing slash for Hostinger/SEO consistency
    let url = canonical || `${baseUrl}${cleanPath}`;
    if (!url.endsWith('/')) {
        url += '/';
    }

    const defaultTitle = 'The Long Book Club';
    const defaultDescription = 'Curated long audiobooks for deep listening. We help you find the best 20+ hour books to maximize your credits.';
    const defaultImage = `${baseUrl}/assets/social-share-2.jpg`;
    const resolvedImage = image
        ? (image.startsWith('http') ? image : `${baseUrl}${image.startsWith('/') ? '' : '/'}${image}`)
        : defaultImage;

    const fullTitle = title && title !== defaultTitle
        ? (title.includes('|') ? title : `${title} | The Long Book Club`)
        : defaultTitle;

    return (
        <Helmet>
            {/* Basic Metadata */}
            <title>{fullTitle}</title>
            <meta name="description" content={description || defaultDescription} />
            <meta name="robots" content="max-image-preview:large" />
            <meta name="theme-color" content={themeColor} />
            <link rel="canonical" href={url} />

            {/* Open Graph */}
            <meta property="og:url" content={url} />
            <meta property="og:title" content={title || defaultTitle} />
            <meta property="og:description" content={description || defaultDescription} />
            <meta property="og:image" content={resolvedImage} />
            <meta property="og:type" content={type} />
            <meta property="og:site_name" content="The Long Book Club" />
            {type === 'article' && publishedTime && (
                <meta property="article:published_time" content={publishedTime} />
            )}

            {/* Twitter */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={title || defaultTitle} />
            <meta name="twitter:description" content={description || defaultDescription} />
            <meta name="twitter:image" content={resolvedImage} />

            {/* Structured Data (JSON-LD) */}
            <script type="application/ld+json">
                {JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "Organization",
                    "url": baseUrl,
                    "logo": `${baseUrl}/assets/lbc-fav.svg`
                })}
            </script>
            {schema && (
                <script type="application/ld+json">
                    {schema}
                </script>
            )}
        </Helmet>
    );
};
