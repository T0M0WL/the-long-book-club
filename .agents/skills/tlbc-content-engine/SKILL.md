---
name: tlbc-content-engine
description: >-
  End-to-end content pipeline and implementation runbook for The Long Book Club (thelongbookclub.com).
  Use this skill whenever adding, researching, drafting, or updating audiobooks, Curator Reviews,
  Audio Soundchecks, Collections, Niche Genre landing pages, or Journal (blog) posts.
---

# The Long Book Club — Content Engine Skill (`tlbc-content-engine`)

This skill governs how Antigravity (and any spawned `research` or `self` sub-agents) researches, drafts, validates, and integrates new content into **The Long Book Club** (`https://thelongbookclub.com`).

---

## 🎯 The Core Editorial Philosophy: Subgenre Discovery & The Curation Moat

- **Tastemaker Over Database:** Audible's native "sort by length" is famously flooded with public-domain dumps, AI audio, and filler. We do not compete as a crude length filter; we compete as **the premier curated magazine for immersive audiobooks**.
- **The 10+ Hour Rule & 7+ Hour Exception:**
  - **Baseline:** Featured audiobooks should be **10+ hours** (ensuring a strong return on a single Audible credit or token).
  - **The 7–10 Hour Exception:** A book over **7 hours** (between 7h and 10h) is eligible if:
    1. The book is **extremely popular**, OR it is **Book 1 of a series** that has longer (10+ hour) sequels, **AND**
    2. **At least 4 other books** in that same Curated Collection are **over 10 hours**.
  - **Editions:** We are **not** limited to standard single-narrator "unabridged" editions—we can feature **cinematic, dramatized, or full-cast audio productions** whenever they meet our runtime/exception criteria.
- **Curated Collection Selection Criteria:**
  - **Collection Size:** Ideally **over 7 books (8+ books)** per Curated Collection. For niche or emerging subgenres where fewer qualifying titles exist, we allow a minimum exception of **5 books**.
  - **Catalog Reuse:** Collections can freely combine matching books **already featured on the website** (`src/data/books.ts`) with newly researched additions.
  - **Buzz Over Star Ratings:** No minimum Goodreads or Reddit star rating is required. Instead, prioritize **volume of online chatter, gossip, controversy, and community buzz** (Reddit, BookTok, bookish media) when choosing new subgenre themes and titles.
  - **Narrators:** No restrictive selection rules on narrators.
- **Weekly Release Cadence:** The site targets publishing **one new curated subgenre collection / trending niche spotlight every week** (e.g. Silkpunk, Grimdark, Romantasy, Cozy Fantasy, LitRPG) with accompanying Journal deep-dives, establishing TLBC as the definitive tastemaker for audio trends.
- **News-Cycle & Cultural Timing Strategy (First-Mover SEO & Discover):**
  - **Proactive (4–8 Weeks Ahead):** Stock source audiobooks early for newly commissioned or upcoming **TV/film adaptations**, **announced series sequels / pre-orders** (`isPreOrder: true` with `schema.org/PreOrder`), **major literary/audio awards** (Audie, Pulitzer, Hugo, Booker, Nobel), **milestone anniversaries**, **Audible/Prime/Black Friday/Christmas credit waves**, and **seasonal travel/autumn listening spikes**. Always run a fresh 1–3 day **Pre-Publish Research Gate** before publishing scheduled guides.
  - **Reactive (24–48 Hours):** Watch for breaking **TV/film commissions & casting**, **newly announced series instalments or credible trade/retailer leaks** (always distinguishing confirmed announcements from credible trade reports), **viral podcast/BookTok/world-news "context reading" moments**, and **dignified *In Memoriam* tributes** when major authors, iconic narrators, or towering historical/cultural figures pass away (celebrating their craft and definitive long audiobooks/biographies with literary warmth—never opportunistic or tabloid).

---

## 1. Reference Files in This Workspace

Before drafting or integrating new content, consult:
- **Content Specification & Templates**: [gemini-docs/TLBC_Gemini_Agent_Content_Spec.md](../../../gemini-docs/TLBC_Gemini_Agent_Content_Spec.md)
- **Brand Voice & Gold-Standard Reviews (59 Full Reviews + 3 Journal Posts)**: [gemini-docs/TLBC_Full_Reviews_For_NotebookLM.md](../../../gemini-docs/TLBC_Full_Reviews_For_NotebookLM.md)
- **Site Architecture & Deployment Rules**: [AI_KNOWLEDGE_BASE.md](../../../AI_KNOWLEDGE_BASE.md)
- **Live Data Files**:
  - Books (`Tier 1–3 copy + metadata`): [src/data/books.ts](../../../src/data/books.ts)
  - Reviews (`Tier 4 full Curator Review + Soundcheck`): [src/data/reviews.ts](../../../src/data/reviews.ts)
  - Collections: [src/data/collections.ts](../../../src/data/collections.ts)
  - Niche Genre SEO Intros: [src/data/genreData.ts](../../../src/data/genreData.ts)
  - Journal (Blog) Posts: [src/data/journal.ts](../../../src/data/journal.ts)

---

## 2. Automated Widgets (Do NOT Manually Calculate)

- **Audiobook Commute Calculator** ([`AudiobookCommuteCalculator.tsx`](../../../src/components/AudiobookCommuteCalculator.tsx)) and **Audiobook Value Calculator** ([`AudiobookValueCalculator.tsx`](../../../src/components/AudiobookValueCalculator.tsx)) are interactive React components on every `/book/:slug/` page.
- They automatically calculate commute weeks and price-per-hour from `book.length` (e.g., `'45h 30m'`). Never hardcode commute math tables into review text.

---

## 3. The 3-Stage "Department Store" Funnel Architecture

Every page on `thelongbookclub.com` plays a specific role in guiding visitors toward the **Dedicated Book Pages (`/book/:slug/`)**, which are the **only** pages containing external Audible UK/US affiliate links:

1. **Top of Funnel — Discovery & Ingress ("The Magazine" & "The Kiosk")**:
   - **The Journal (`/journal/:slug/`)**: Captures informational and social search traffic. **Golden Rule:** Never put external Amazon/Audible links in Journal posts; always link internally to `/collections/:slug/`, `/genre/:slug/`, and `/book/:slug/` (with trailing slashes) to pass SEO link equity and move readers down the funnel.
   - **Journal Editorial Pillar — Emerging Genre Deep-Dives:** Prioritize essay-style deep dives into emerging or trending subgenres that explore:
     1. **Origin Story:** Where the genre came from, who coined it, and its literary/cultural roots.
     2. **Why It's Surging Now:** What is driving the current wave of online buzz and audio popularity.
     3. **The Bigger Picture & Listener Psychology:** What the trend says about the broader cultural moment and the *psychology* of why listeners are drawn to these worlds right now.
     4. **Interesting Facts & Audio Hooks:** Surprising trivia, defining tropes, and why the long-form audio format elevates the subgenre—paired with natural internal links to our matching Curated Collection and featured Book pages.
   - **Homepage & Long Book Finder (`/long-book-finder/`)**: Dynamic filtering tools whose cards (`BookCard.tsx`) route every click to `/book/:slug/` via the *"Read Full Review →"* button.
2. **Middle of Funnel — "The Window Displays / SEO Honey Traps"**:
   - **Curated Collections (`/collections/:slug/`) & Niche Genres (`/genre/:slug/`)**: Rank for broad & niche discovery keywords (e.g., *"Best Long Magical Realism Audiobooks"*).
   - **Curiosity Gap Rule (Funnel Gateway, NOT Plot Endpoint):** Collection teasers (`teaserTitle` + `teaser`) sit directly above the **"Read Full Review + Soundcheck →"** button. Giving a complete plot synopsis satisfies curiosity prematurely and causes users to leave and search Audible directly. Instead, Tier 3 teasers must have **ZERO plot summaries** and open an irresistible **Information Gap / Zeigarnik Open Loop** about the *listening experience* (pacing, narrator stamina, runtime value, or edition pitfalls) while withholding the final verdict.
3. **Bottom of Funnel — "The Product Boxes / Conversion Engine"**:
   - **Dedicated Book Pages (`/book/:slug/`)**: The final destination where affiliate conversions happen.
   - Houses the **300+ word `curatorNote`** (hard-sell editorial review that resolves the curiosity gap and justifies spending 1 Audible credit) and the signature **`soundCheck`** (narrator performance evaluation), right beside the prominent Audible US & UK CTA buttons and interactive Value/Commute calculators.

---

## 4. The 4-Tier Anti-Duplicate Copy Hierarchy (Mandatory for Every Book)

Every audiobook added to the site MUST have 4 completely distinct copy blocks (0% copied Amazon publisher blurbs, 0% copy-pasting between tiers):

1. **Tier 1 — `description` (`src/data/books.ts`)**:
   - **1–2 original sentences (~25–45 words).**
   - *Purpose:* Injected by `scripts/prerender.cjs` into the raw static HTML (`#no-js-content` in `dist/book/:slug/index.html`) for Googlebot crawlers.
2. **Tier 2 — `cardOverview` (`src/data/books.ts`)**:
   - **Strict maximum 120 characters (1–2 short sentences).**
   - *Purpose:* Displayed on `BookCard.tsx` across the Homepage *Hall of Fame*, `/long-book-finder/`, `/genre/:slug/`, and *You Might Also Like*. Must act as a punchy micro-hook that drives clicks on *"Read Full Review →"*.
3. **Tier 3 — `teaserTitle` + `teaser` (`src/data/books.ts`) — The 35–45 Word "Lean Hook" (Strict 2-Sentence Cap)**:
   - **Psychological Foundations**:
     - *Loewenstein’s Information Gap Theory:* Plot summaries close cognitive gaps, letting users leave and buy on Audible directly. A listening-friction hook opens an information gap about audio quality, narration, or stamina that only the full review resolves.
     - *Zeigarnik Effect (Open Loops):* Creating an unresolved tension around narrator fatigue or marathon pacing compels the reader to achieve closure by clicking through.
   - **Strict Rules**:
     - **ZERO Plot Summaries:** Never describe plot events, premise setup, or character backstories. Focus 100% on the **listening experience** and friction.
     - **ZERO Concept Overload:** Do not stack 4–6 concepts into one card. Single out ONE primary dilemma for lightning-fast mobile scanning (low cognitive load, high information scent).
     - **Word Count & Structure:** Strict 2-sentence cap, ~35–45 words max.
   - **`teaserTitle`:** 4–8 words (H4 sub-headline framing the core listening dilemma or curiosity trigger, e.g., *"22 Hours of Cat-and-Mouse Precision"* or *"Better Than the Screen Version?"*).
   - **`teaser`:** Strictly 2 punchy sentences (~35–45 words max) following the **Lean Curiosity Gap Formula**:
     1. *Sentence 1 (The Dilemma / Listening Question):* Poses a single, sharp question about narrator stamina, pacing burnout, print-to-audio complexity, adaptation comparisons, or runtime value.
     2. *Sentence 2 (The Call-To-Action):* Directs the user to the dedicated book page to close the cognitive loop (*"Read our full review and Soundcheck to see our verdict."*).
   - *Purpose:* Displayed on `/collections/:slug/` (`CollectionDetail.tsx` and pre-rendered Collection HTML).
4. **Tier 4 — `curatorTitle` + `curatorNote` + `soundCheck` (`src/data/reviews.ts`)**:
   - **`curatorTitle`:** 6–12 words (H2 headline on `/book/:slug/`, distinct from `teaserTitle`).
   - **`curatorNote`:** **3 paragraphs (300+ words, separated by `\n\n`)** acting as the **Bottom-of-Funnel Conversion Engine**. Written in The Long Book Club's warm, intelligent, value-conscious editorial voice (zero generic filler, and **strictly avoid AI writing tropes** across all reviews, collections, and Journal essays: keep em-dashes `—` very rare—use commas, colons, parentheses, or clean full stops instead—and avoid antithesis clichés like *"It's not X, it's Y"*, *"It wasn't X; it was Y"*, *"Far more than X, it is Y"*, or *"Not just X, but Y"*):
     - *Paragraph 1:* Immersive hook & premise—why this world is worth stepping into for 10–60+ hours.
     - *Paragraph 2:* Why the **audio format** specifically elevates the book over print, plus 1–2 natural internal links formatted as HTML `<a href="/book/slug/">Title</a>` or `<a href="/collections/slug/">Collection Name</a>` (**always with a trailing slash `/`**). *(Note: Both `BookDetails.tsx` and `scripts/prerender.cjs` now also auto-convert Markdown `[Title](/book/slug/)` into crawlable HTML `<a>` tags with trailing slashes as a safeguard).*
     - *Paragraph 3 (The Credit Conversion Close):* Explicit value verdict explaining why this runtime is an unbeatable return on a single Audible credit or free-trial token.
   - **`soundCheck`:** **1 paragraph (~70–110 words)** evaluating the narrator's vocal performance, character voices, pacing, and audio production over 10+ hours, reinforcing confidence right above/beside the Audible CTA buttons.

---

## 4. Workflow for Adding Content

### Mode A: User Provides Draft Content from Gemini Web App / NotebookLM
1. Verify all 18 required book/review fields (or Collection/Journal fields) are present.
2. Check that `book.title` in `src/data/books.ts` matches the review key in `src/data/reviews.ts` **character-for-character** (including colons, subtitles, and apostrophes).
3. Verify `cardOverview` is $\le 120$ characters.
4. Confirm Thomas has provided (or left placeholders for) `coverUrl` (`/covers/[slug].webp`) and `affiliateLink` (UK `?tag=thelongbookclub-21`). The US affiliate account is defunct; Amazon OneLink handles all international referrals automatically via the primary UK tag.
5. If any new niche genre tags are introduced in `book.genre`, add a matching `{ genre, metaTitle, intro }` entry in `src/data/genreData.ts`.
6. **Check Finder Search Aliases (`src/utils/bookSearch.ts`):** Whenever adding a notable new book, series, author, or trending subgenre, check `SEARCH_ALIASES` in `src/utils/bookSearch.ts` and add any popular BookTok/Reddit acronyms, fan nicknames, or UK/US lingo (e.g., `sjm`, `dotf`, `twi`, `brando sando`, `cosy mystery`, `dramatised`) that map to the new additions.
7. **Sync Audio Previews:** Run `npm run sync:previews` (or `python3 scripts/sync-audio-previews.py --id <newId1,newId2>`) to query the Apple Books / iTunes Search API. This automatically discovers and injects verified `audioPreviewUrl` direct `.m4a` audio sample streams into `src/data/books.ts` so the Narrator Soundcheck audio player renders on the new book pages.

### Mode B: Autonomous Research & Drafting Inside Antigravity
1. First inspect `src/data/books.ts` and `src/data/collections.ts` to identify existing catalog books that fit a proposed Curated Collection (reusing existing site books is encouraged) and avoid duplicating books that already exist when adding new entries.
2. Spawn a `research` sub-agent (or use `search_web`) to identify high-buzz subgenre themes and audiobooks (10+ hours baseline, or 7–10 hours if extremely popular / Book 1 of a longer series when at least 4 other books in the collection are 10+ hours; standard, cinematic, and full-cast editions are all eligible), verify exact UK/US Audible runtimes (`XXh YYm`), and confirm narrator names. Target 8+ books (over 7) per collection, with a 5-book minimum exception for emerging/niche genres.
3. **ALWAYS Wait for Thomas for Amazon UK Links, Amazon Packshots & Journal Hero Images (Mandatory Rule):**
   - **Never** download Apple Books/iTunes cover art or guess Amazon UK ASINs/affiliate links when adding new books. Thomas always supplies the exact **Amazon UK audiobook links** (to extract the verified `/dp/<ASIN>` with `?tag=thelongbookclub-21`) and the **Amazon UK packshot images** (converted to `public/covers/<slug>.jpg` if uploaded as `.avif`/`.webp`).
   - **Never** AI-generate Journal hero images (`public/assets/journal/...`) unless Thomas explicitly asks — Thomas designs and optimizes his own custom `1400×788` Journal hero graphics in Photoshop. **Never re-compress or resize Thomas's original Photoshop exports.** Also note: images attached directly into the chat UI are automatically downscaled to `1024px` wide (below Google Discover's `1200px` minimum), so ask Thomas to drop full-res Journal hero files directly into `public/assets/journal/` (or provide their local file path) and verify width `>= 1200px` with `sips`.
   - Present the proposed book list (title, author, narrator, runtime) first and ask Thomas for the Amazon UK links and packshots before finalizing/building.
4. **Audio Previews Only via UK iTunes Search API:**
   - Use `npm run sync:previews` (or `https://itunes.apple.com/search?term=<Title+Author>&media=audiobook&country=GB`) **exclusively** to pull verified 30-second `.m4a` `audioPreviewUrl` streams—never to replace Amazon packshots.

### The 3-Tier Collection Content Framework (Anti-Duplicate Copy Standard)
Every collection added or updated in `src/data/collections.ts` MUST adhere to this strict 3-tier content hierarchy to prevent duplicate content flags on Google and ensure uniform card heights across `/collections/`:
1. **Title (`collection.title`) — Strict $\le 10$ Words:**
   - Punchy, high-impact heading used for the page H1 and card title.
2. **Card Overview (`collection.cardOverview`) — ~25 Words:**
   - Displayed exclusively on `CollectionCard.tsx` in `/collections/`.
   - Acts as an enticing browse-mode teaser that invites clicks while maintaining uniform card heights across grid rows.
3. **Hero Subtitle (`collection.heroSubtitle`) — Strict $\le 25$ Words:**
   - Displayed as the semantic `<h2>` in the edge-to-edge Hero on `/collections/:slug/`.
   - High-value, SEO-optimized hook targeting search intent, matching the optimal 140–160 character meta description length for Google search snippets.
4. **Editorial Intro (`collection.editorialIntro`) — Strict $\le 60$ Words:**
   - Displayed in the dedicated **Curator's Briefing** section between the Hero and the 3-column book grid.
   - Deep-dive into subgenre qualities, origin stories (e.g. Ken Liu coining silkpunk), signature audio characteristics, or unsung heroes.
   - Embeds natural markdown internal links (e.g. `[Book Title](/book/slug/)`) formatted into crawlable HTML links for SEO entity clustering.
5. **Editorial Heading (`collection.editorialHeading`, optional) — 2–5 Words:**
   - Crisp eyebrow tag above the editorial intro (e.g., `"The Art of Organic Technology"`), defaulting to `"Curator's Briefing"`.

### Mandatory SEO Metadata & Curator FAQ Standard (Collections, Journal & Niche Genres)
Every **new Curated Collection (`src/data/collections.ts`)**, **Journal post (`src/data/journal.ts`)**, and **high-priority Genre Hub (`src/data/genreData.ts`)** MUST ship with search-optimized metadata separate from its expressive on-page H1:
1. **`metaTitle` (Strict ≤ 60 characters):**
   - Keep the on-page `title` (H1) expressive and magazine-style, and write a crisp `metaTitle` specifically for Google's `<title>` tag so it never truncates.
   - **Always preserve our `"Long"` USP** (and/or runtime hook such as `10+ Hours` or `20+ Hr`) alongside the primary target keyword and the current year on best-of/comparison hubs.
   - **Always use the concise `| TLBC` brand suffix** (7 chars) instead of `| The Long Book Club Collections` or `| The Long Book Club Journal`, since Google already displays "The Long Book Club" as the site name above the link.
   - *Examples:* `Best Long GraphicAudio & Full-Cast Audiobooks (2027) | TLBC` (59c), `Spotify vs. Audible (2027): Best for Long Audiobooks? | TLBC` (60c), `Best Long LitRPG Audiobooks (2027 · 10+ Hours) | TLBC` (53c).
2. **`metaDescription` (Strict 140–158 characters):**
   - Front-load the concrete hook (book count, runtime range, Soundchecks/audio previews, or clear comparison verdict) inside the first 150 characters so Google never slices off the click magnet.
3. **Curator's Quick Guide FAQs (`faqs`, 3–4 items for Collections & priority Genres):**
   - Populate `faqs: [{ question, answer }]` with 3–4 high-intent questions listeners actually search (best beginner starting point, longest 1-credit pick, Audible vs. Spotify availability, subgenre distinctions) using natural Markdown internal links (`[Book Title](/book/slug/)`, `[Guide](/journal/slug/)`) with trailing slashes.
   - Automatically renders via `CuratorFaq.tsx` (centered Lora italic, `42px` Forrest hairline rule under `CURATOR'S QUICK GUIDE`, coral chevron underneath each question, top/bottom list hairlines) and injects `FAQPage` JSON-LD alongside `CollectionPage` + `ItemList` + `BreadcrumbList` in `scripts/prerender.cjs`.

### Collection Ordering & Additions Rule
- **Always Check Curated Collections for Every New Book:** Whenever adding any new audiobook to `src/data/books.ts`, ALWAYS review all existing Curated Collections in `src/data/collections.ts` (e.g., `mythology-epics`, `bucket-list`, `longest-ever`, `dark-academia`, `magical-realism`, `graphic-audio`, etc.) and suggest/add it to any strong-fit collections so new additions immediately strengthen our collection hubs.
- **New Additions Always Feature First (Index 0):** When adding books to `collection.bookIds` in `src/data/collections.ts`, always place new additions at the **beginning of the array (`[newId, ...existingIds]`)**. This ensures returning visitors and readers immediately see the freshest releases/additions as the first item on collection pages, rather than scrolling to the bottom.

### Collection Card Top Graphics (5-Colour Cycle) & Heavy-Weight Material Icons
- **5-Colour Card Top Graphic Cycle (`public/assets/Collections-Cards-Gfx/`):**
  Cycle through these 5 blank textured arch graphics in this exact order (and loop back to #1 once all 5 are used), pairing each with its exact `iconColor`:
  1. **Sage Green:** `/assets/Collections-Cards-Gfx/Collection-Card-Top-Sage-Green.gif` $\rightarrow$ `iconColor: '#2c5143'` *(used by `008` Magical Realism)*
  2. **Coral-Red:** `/assets/Collections-Cards-Gfx/Collection-Card-Top-Coral-Red.gif` $\rightarrow$ `iconColor: '#c0c39a'` *(next in cycle: `009`)*
  3. **Dark Grey:** `/assets/Collections-Cards-Gfx/Collection-Card-Top-DarkGrey.gif` $\rightarrow$ `iconColor: '#e56a4e'` *(next in cycle: `010`)*
  4. **Green:** `/assets/Collections-Cards-Gfx/Collection-Card-Top-Green.gif` $\rightarrow$ `iconColor: '#ed835e'` *(next in cycle: `011`)*
  5. **Purple:** `/assets/Collections-Cards-Gfx/Collection-Card-Top-Purple.gif` $\rightarrow$ `iconColor: '#bba08f'` *(next in cycle: `012`)*
- **Dynamic Icon & Stamp Overlay (`CollectionCard.tsx` & `CollectionDetail.tsx`):**
  - Generate the collection's SVG icon from `node_modules/react-icons/md` (`MdOutline...` with `fill: #fff; stroke: #fff; stroke-width: 0.75px; stroke-linejoin: round;` on `viewBox="-1 -1 26 26"`) into `/public/assets/collections-hero-images/Collections Icons SVGs/<slug>-icon.svg`.
  - Set `topGraphic`, `iconSvg`, `iconColor`, and `collectionNumber` (e.g., `'008'`) in `src/data/collections.ts`. `CollectionCard.tsx` automatically overlays the central icon, the bottom-left `"LBC CURATED COLLECTION"`, and the bottom-right [`NUMBER-BOOK-ICON.svg`](file:///Users/thomas/Desktop/The%20Long%20Book%20Club%20Project/TLBC%20Project%20Folder/public/assets/Collections-Cards-Gfx/NUMBER-BOOK-ICON.svg) + collection number in `iconColor`!

---

## 5. Mandatory Build & SEO Verification Step

After any edit to `src/data/books.ts`, `src/data/reviews.ts`, `src/data/collections.ts`, `src/data/genreData.ts`, or `src/data/journal.ts`:

1. Ensure all new books have audio preview streams synced:
   ```bash
   npm run sync:previews
   ```
2. Verify related book IDs:
   ```bash
   npm run audit:related
   ```
3. Run the full production build and pre-render pipeline:
   ```bash
   npm run build
   ```
4. Verify that:
   - `scripts/generate-sitemap.cjs` updates `public/sitemap.xml` with trailing slashes on all URLs.
   - `tsc -b && vite build` succeeds with zero TypeScript errors.
   - `scripts/prerender.cjs` generates thick static HTML (`<div id="no-js-content">`) and JSON-LD schema for all Book, Collection, Genre, Hub, and Journal pages in `dist/`, plus `.htaccess` and `htaccess.txt`.

