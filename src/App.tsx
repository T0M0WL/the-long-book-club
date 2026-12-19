import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Header } from './components/Header';
import { Home } from './pages/Home';
import { BookDetails } from './pages/BookDetails';
import { PrivacyPolicy } from './pages/PrivacyPolicy';
import { Collections } from './pages/Collections';
import { CollectionDetail } from './pages/CollectionDetail';
import { BookCurator } from './pages/BookCurator';
import { About } from './pages/About';
import { Genre } from './pages/Genre';
import { Finder } from './pages/Finder';
import { Journal } from './pages/Journal';
import { JournalPost } from './pages/JournalPost';
import { JournalGenerator } from './pages/JournalGenerator';
import { Ledger } from './pages/Ledger';
import { Authors } from './pages/Authors';
import { AuthorDetail } from './pages/AuthorDetail';
import { Narrators } from './pages/Narrators';
import { NarratorDetail } from './pages/NarratorDetail';
import { NarratorsLeaderboard } from './pages/NarratorsLeaderboard';
import { NarratorStyleDetail } from './pages/NarratorStyleDetail';

import { ThankYou } from './pages/ThankYou';
import { NotFound } from './pages/NotFound';
import { Footer } from './components/Footer';
import { Links } from './pages/Links';


import { StickyNewsletter } from './components/StickyNewsletter';
import ReactGA from 'react-ga4';
import React, { Suspense, lazy, useEffect } from 'react';
import { ScrollToTop } from './components/ScrollToTop';

// DEV-only preview routes — lazy-loaded so Vite tree-shakes them completely out of production builds
const DevGenreAtlas = import.meta.env.DEV
  ? lazy(() => import('./pages/GenreAtlas').then((m) => ({ default: m.GenreAtlas })))
  : null;
const DevGenreDna = import.meta.env.DEV
  ? lazy(() => import('./pages/GenreDna').then((m) => ({ default: m.GenreDna })))
  : null;
const NewsDesk = lazy(() => import('./pages/NewsDesk').then((m) => ({ default: m.NewsDesk })));

import { SEO } from './components/SEO';
import { HeaderThemeProvider } from './context/HeaderContext';

// Initialize GA4 only on live production domain (excludes localhost dev)
const isProduction = typeof window !== 'undefined' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1' &&
  !window.location.hostname.endsWith('.local');

if (isProduction) {
  ReactGA.initialize('G-1XT8V4LVRG');
}

// Tracker component to handle page view events on route change
const AnalyticsTracker = () => {
  const location = useLocation();

  useEffect(() => {
    if (isProduction) {
      ReactGA.send({ hitType: "pageview", page: location.pathname + location.search });
    }
  }, [location]);

  return null;
};
const NoiseOverlay = () => {
  const location = useLocation();
  const isCollectionsPage = location.pathname === '/collections' || location.pathname === '/collections/';
  const isDnaPage = location.pathname.startsWith('/dna/');
  const isDeskPage = location.pathname === '/desk' || location.pathname.startsWith('/desk/');

  if (isCollectionsPage || isDnaPage || isDeskPage) return null;

  return <div className="noise-overlay" />;
};

const MainLayout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const isLinksPage = location.pathname === '/links' || location.pathname === '/links/';
  const isDnaPage = location.pathname.startsWith('/dna/');
  const isDeskPage = location.pathname === '/desk' || location.pathname.startsWith('/desk/');

  return (
    <>
      <ScrollToTop />
      {!isDeskPage && <AnalyticsTracker />}
      <SEO />
      <NoiseOverlay />
      {!isLinksPage && !isDnaPage && !isDeskPage && <Header />}
      <main>
        {children}
      </main>
      {!isLinksPage && !isDeskPage && <Footer />}
      {!isLinksPage && !isDnaPage && !isDeskPage && <StickyNewsletter />}
    </>
  );
};

function App() {
  return (
    <HelmetProvider>
      <HeaderThemeProvider>
        <BrowserRouter>
          <div className="app-container">
            <MainLayout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/book/:slug" element={<BookDetails />} />
                <Route path="/books/:slug" element={<BookDetails />} />
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="/thank-you" element={<ThankYou />} />
                <Route path="/collections" element={<Collections />} />
                <Route path="/collections/:slug" element={<CollectionDetail />} />
                
                {/* Admin/Generator Routes - Hidden in Production */}
                {import.meta.env.DEV && (
                  <>
                    {DevGenreAtlas && (
                      <Route
                        path="/genre-atlas"
                        element={
                          <Suspense fallback={null}>
                            <DevGenreAtlas />
                          </Suspense>
                        }
                      />
                    )}
                    {DevGenreDna && (
                      <Route
                        path="/dna/:slug"
                        element={
                          <Suspense fallback={null}>
                            <DevGenreDna />
                          </Suspense>
                        }
                      />
                    )}
                    <Route path="/generator" element={<BookCurator />} />
                    <Route path="/journal-generator" element={<JournalGenerator />} />
                  </>
                )}



                <Route path="/about" element={<About />} />
                <Route path="/genre/:slug" element={<Genre />} />
                <Route path="/genres/:slug" element={<Genre />} />
                <Route path="/long-book-finder" element={<Finder />} />

                {/* Author Routes */}
                <Route path="/authors" element={<Authors />} />
                <Route path="/author/:slug" element={<AuthorDetail />} />
                <Route path="/authors/:slug" element={<AuthorDetail />} />

                {/* Narrator Routes */}
                <Route path="/narrators" element={<Narrators />} />
                <Route path="/narrators/leaderboard" element={<NarratorsLeaderboard />} />
                <Route path="/narrator-leaderboard" element={<NarratorsLeaderboard />} />
                <Route path="/narrator-styles/:styleSlug" element={<NarratorStyleDetail />} />
                <Route path="/narrators/styles/:styleSlug" element={<NarratorStyleDetail />} />
                <Route path="/narrator/:slug" element={<NarratorDetail />} />
                <Route path="/narrators/:slug" element={<NarratorDetail />} />

                {/* Journal Routes */}
                <Route path="/journal" element={<Journal />} />
                <Route path="/journal/:slug" element={<JournalPost />} />

                {/* Ledger (Curated Audiobook News) Routes */}
                <Route path="/ledger" element={<Ledger />} />
                <Route path="/ledger/page/:pageNumber" element={<Ledger />} />

                
                {/* Social Hub Links Page */}
                <Route path="/links" element={<Links />} />

                {/* Private Editorial News Desk (noindex, token-gated, lazy-loaded) */}
                <Route
                  path="/desk"
                  element={
                    <Suspense fallback={null}>
                      <NewsDesk />
                    </Suspense>
                  }
                />
                <Route
                  path="/desk/"
                  element={
                    <Suspense fallback={null}>
                      <NewsDesk />
                    </Suspense>
                  }
                />

                {/* 404 Lost in the Library Catch-All */}
                <Route path="/404" element={<NotFound />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </MainLayout>

            {/* <CookieConsent /> - Temporarily disabled until traffic increases or ads are hosted */}
          </div>
        </BrowserRouter>
      </HeaderThemeProvider>
    </HelmetProvider>
  );
}

export default App;
