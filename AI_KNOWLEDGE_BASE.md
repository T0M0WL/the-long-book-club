# 🧠 The Long Book Club: AI Knowledge Base & Eternal Rules

This file is the **Eternal Memory & Master Strategy** for The Long Book Club. **Any AI assistant working on this project MUST read this file in full before starting any task.**

---

## 🎯 Core Brand Mission: The Dual Engine of The Long Book Club

The Long Book Club’s core identity is built upon **Dual Functionality**—two powerful editorial engines working side by side:

### 🏆 Engine 1: The Epic Titan Marathons (30 to 280+ Hours) — Our Namesake
- **Marathon Listening is in Our DNA:** We are called *The Long Book Club* for a reason. We are the web's definitive home for colossal, life-consuming audio doorstoppers that offer weeks or months of immersive storytelling for a single credit.
- **Record-Breaking Omnibuses & Series Anthologies:** We celebrate massive titles like the **280-hour Mark Twain Complete Collection**, the **266-hour Dostoevsky Collection**, the **199-hour Complete Dickens**, **85-hour Galaxy Outlaws**, and **65-hour Cycle of Arawn**.
- **The Curation Moat:** Audible's native store is flooded with broken, uncurated public domain dumps and AI bloat. Our curation filter separates the genuine, masterfully narrated audio monuments from filler, guaranteeing peerless single-credit value.

### 🎯 Engine 2: Niche & Trending Subgenre Tastemaking (10+ Hours Minimum)
- **Beyond Crude Length Filters:** While massive collections anchor our brand, listeners also crave deep immersion in modern, fast-rising subgenres that traditional publishers and Audible's generic categories (*"Sci-Fi & Fantasy"*, *"Fiction"*) ignore.
- **Emerging Subgenre Leadership:** We champion specific tropes, moods, and fan communities: *Silkpunk, Progression Fantasy / LitRPG, Grimdark, Cozy Fantasy, Dark Academia, Nordic Noir, Cold War British Espionage, Space Opera, Time Loops, and Romantasy*.
- **The 10+ Hour Rule:** All unabridged audiobooks must be at least 10+ hours to ensure credit-maximizing value, but here our true product is **editorial taste, trope discovery, and subgenre curation**.

### 🎙️ The Unifying Superpowers:
1. **Narrator Soundchecks & Style Hubs:** Dedicated performance evaluations assessing narrator stamina, vocal styles, and audio engineering across both 15-hour gems and 200+ hour marathons.
2. **Dedicated Creator Directories:** Curated homepages for qualifying authors and narrators ($\ge 2$ books in the library).
3. **Interactive Commute & Value Calculators:** Dynamic widgets translating runtime into commute weeks and pennies-per-hour entertainment value.

- **Current Live Catalog Scale (Jan 2027):**
  - **801 Curated Audiobooks**
  - **23 Curated Thematic Collections**
  - **184 Niche Subgenres** (with $\ge 2$ books)
  - **121 Dedicated Author Hubs**
  - **143 Dedicated Narrator Hubs**
  - **12 Live In-Depth Journal Articles** (+ staged calendar drafts) & **65+ Ledger Dispatches**
  - **1,307 Prerendered Static Sitemap URLs**
- **Content Rhythm (Weekly Cadence):** The site publishes **one new curated collection or trending niche spotlight every week** strictly alternating with an in-depth Journal deep-dive, establishing TLBC as the definitive, living index of modern audio trends.

---

## 📡 News-Cycle & Cultural Timing Engine (Proactive + Reactive Growth)

To capture first-mover organic search and Google Discover traffic before larger publishers react, TLBC pairs **proactive calendar planning** with **automated daily news-cycle scouting** (`scripts/ledger-scout.mjs` + `scripts/editorial-radar.mjs`):

### 1. Proactive Horizon Engine (Build 4–8 Weeks Before Search Volume Peaks)
- **TV & Film Commissions, Rights Deals & Premieres:** Stock missing source books and preceding series instalments as soon as major adaptations are commissioned, cast, or dated, then launch dedicated Journal listening guides **4–6 weeks ahead of premiere** (following the `#1` *Dune: Part Three* formula) after passing a mandatory 1–3 day **Pre-Publish Fresh Research Gate**.
- **New Series Announcements, Pre-Orders & Credible Updates:** Create early `isPreOrder: true` (`schema.org/PreOrder`) book pages for high-demand upcoming 10+ hour releases (plus preceding series pre-listens) as soon as verified Amazon UK pre-order links exist; track launch dates to flip `isPreOrder: false` and sync Apple audio previews on release week.
- **Annual Awards, Anniversaries & Retail Spikes:** Prepare guides and catalog depth ahead of fixed annual surges: **Audie Awards** (Feb–Mar), **Pulitzer** (May), **Hugo/Nebula** (Spring–Aug), **Booker** (Jul–Nov), **Nobel Prize in Literature** (Oct), **Oscars/BAFTAs/Emmys**, milestone book/historical anniversaries (e.g., *Public Domain Day* Jan 1, *Harry Potter* 30th Jun 2027, *The Silmarillion* 50th Sep 2027), **Audible 99p/2-for-1/Prime Day/Black Friday/Christmas Credit** windows, and seasonal listening waves (Jan commute reset, summer travel marathons, Oct gothic/spooky season, winter doorstoppers).

### 2. Reactive Rapid-Response Engine (24–48 Hour Window via Daily Ledger Scout)
- **In Memoriam & Legacy Tributes (`IN MEMORIAM`):** When an iconic author, beloved audiobook narrator/voice actor, or towering historical/cultural/scientific figure passes away, search demand for their best audiobooks and definitive 10+ hour biographies spikes immediately. **Mandatory Tone Guardrail:** Always frame tributes as warm, dignified, reflective literary appreciations celebrating their craft and enduring voice—never opportunistic, gossipy, or sensationalist. Keep living literary/narration legend hubs well-stocked ahead of time so tributes link straight into authoritative, indexed pages.
- **Breaking TV/Film Commissions & Series News/Leaks (`ADAPTATION WATCH` / `SERIES NEWS`):** Catch early studio rights acquisitions, greenlights, surprise teaser drops, retailer pre-order leaks, and credible author progress updates. Always distinguish confirmed studio/publisher announcements from trade-reported news (*Variety*, *Deadline*, *THR*, *Publishers Weekly*, *The Bookseller*, official author newsletters, or verified ISBN/Audible listings)—never publish unverified social rumours as fact.
- **Viral Podcasts, Book Clubs & Real-World Context Reading (`CULTURAL MOMENT`):** Capitalise on major podcasts (*The Rest Is History*, *Hardcore History*, *Service95*, *Lex Fridman*), celebrity book clubs, viral BookTok revivals, and major science/space/world events that drive sudden appetite for 15–40 hour non-fiction or prophetic sci-fi deep dives.

---

## 🏛️ The 3-Stage "Department Store" Funnel Architecture

Every page on `thelongbookclub.com` is engineered to guide visitors smoothly toward the **Dedicated Book Pages (`/book/:slug/`)**, which are the **only** pages containing external Audible/Amazon affiliate links:

1. **Top of Funnel ("The Magazine" & "The Kiosk")**:
   - **The Journal (`/journal/:slug/`)**: Captures informational and social search traffic. **Golden Rule:** Never place external Amazon/Audible links in Journal posts—always link internally to `/collections/:slug/`, `/genre/:slug/`, and `/book/:slug/` (with trailing slashes).
   - **Homepage & Long Book Finder (`/long-book-finder/`)**: Dynamic filtering tools whose cards route every click straight to `/book/:slug/`.
   - **Author & Narrator Directories (`/authors/`, `/narrators/`, `/narrators/leaderboard/`)**: Discovery hubs celebrating vocal craft and literary catalogs.
2. **Middle of Funnel ("The Window Displays / SEO Honey Traps")**:
   - **Curated Collections (`/collections/:slug/`) & Niche Genres (`/genre/:slug/`)**: Rank for discovery keywords (e.g., *"Best Long Magical Realism Audiobooks"*).
   - **The Curiosity Gap Rule:** Collection teasers (`teaserTitle` + `teaser`) sit directly above the **"Read Full Review + Soundcheck →"** button. They explain *why* the book belongs in the collection and **open an irresistible question** about pacing or narrator stamina **without revealing the verdict**, compelling the user to click through to `/book/:slug/`.
3. **Bottom of Funnel ("The Product Boxes / Conversion Engine")**:
   - **Dedicated Book Pages (`/book/:slug/`)**: Houses the **300+ word `curatorNote`** (conversion review that resolves the curiosity gap and justifies spending 1 Audible credit), the signature **`soundCheck`** with Apple Books audio sample player, interactive **Commute & Value Calculators**, and the primary Audible affiliate CTA button (leveraging Amazon OneLink for international traffic).

---

## 📋 The 4-Tier Anti-Duplicate Copy Hierarchy

Because each audiobook appears across multiple URLs on the website (and because our build script pre-renders raw static HTML for Googlebot), **every book requires 4 distinct tiers of copy**. Never copy-paste sentences between tiers, and never copy Amazon's publisher blurb verbatim.

| Tier | Field Name(s) | Where It Appears | Length & Funnel Purpose |
| :--- | :--- | :--- | :--- |
| **Tier 1: Raw HTML Synopsis** | `description` | Pre-rendered static HTML (`#no-js-content` in `dist/book/:slug/index.html`) + JSON-LD Schema fallback | **1–2 sentences (~25–45 words).** A 100% original plot premise written in our voice so Googlebot crawls zero scraped publisher text. |
| **Tier 2: Grid Card Punchline** | `cardOverview` | Homepage *Hall of Fame*, `/long-book-finder/`, `/genre/:slug/`, and *You Might Also Like* cards | **Strict max 120 characters (1–2 short sentences).** Punchy micro-hook that fits inside a 3-line grid card and drives clicks on *"Read Full Review →"*. |
| **Tier 3: Collection Editorial Teaser ("Lean Hook")** | `teaserTitle` + `teaser` | `/collections/:slug/` (both live React page and pre-rendered Collection HTML) | **`teaserTitle`: 4–8 words** (H4 sub-headline).<br>**`teaser`: Strictly 2 sentences (~35–45 words max).** Lean curiosity hook: Sentence 1 poses a sharp listening dilemma/question (narrator stamina, pacing, runtime value); Sentence 2 provides a direct CTA to close the loop on `/book/:slug/`. Zero plot bloat. |
| **Tier 4: Full Curator Review & Soundcheck** | `curatorTitle` + `curatorNote` + `soundCheck` | `/book/:slug/` (live React page, pre-rendered Book HTML, and `Review` JSON-LD Schema) | **`curatorTitle`: 6–12 words** (H2 review headline).<br>**`curatorNote`: 3 paragraphs (300+ words)** Bottom-of-Funnel conversion review closing with credit value justification.<br>**`soundCheck`: 1 paragraph (~70–110 words)** evaluating narrator stamina, character differentiation, accents, and studio mastering. |

---

## 🎨 UI & Design System: The "Coral = Clickable" Rule

- **Visual Brand Palette:**
  - **Forrest Green (`var(--color-brand-forrest)` / `#2c5143`):** Primary brand anchor, book titles, soundcheck headings, solid badges, and foundational text.
  - **Cloud (`var(--color-brand-cloud)` / `#f8f6f0`):** Warm paper background, clean contrasts, and high-contrast text on dark buttons.
  - **Coral (`var(--color-brand-coral)` / `#d96b43`):** **Strictly reserved for clickable and interactive elements!**
- **Interactive Hierarchy Rules:**
  - **Genre Pills:** Solid Coral background with white text (`#ffffff`), rounded pill shape (`borderRadius: 50px`), hover transitions to Forrest Green.
  - **Qualifying Authors ($\ge 2$ books):** Bold Coral text with hover transition to Forrest Green, linking to `/author/:slug/`. Single-book authors remain bold Forrest Green and unclickable.
  - **Qualifying Narrators:** Bold Coral text inside `SoundCheckCard.tsx` with hover transition to Forrest Green, linking to `/narrator/:slug/`.
  - **Primary Buttons:** Bold Coral buttons with smooth micro-animations.
- **Typography Standards:**
  - **Book Title (`h1`):** *Lora Italic* (`fontWeight: 400`, `letterSpacing: '-0.03em'`), Forrest Green.
  - **Curator Sub-heading (`h2`):** *Lora Regular* (`fontWeight: 400`), Forrest Green, with generous bottom margin before the Soundcheck box.
  - **Soundcheck Heading:** *Lora Italic* (`fontWeight: 400`, `letterSpacing: '-0.02em'`), Forrest Green.
  - **Series Reading Order Lists:** Displayed at **`0.75em`** (25% smaller than the `1.15rem` body copy) with a clean hanging indent (`padding-left: 0.95em; text-indent: -0.95em; line-height: 1.5`) so long multi-series titles fit onto one line and stay neatly aligned if wrapped.
- **Responsive Layout Design:**
  - **Desktop (`> 850px`):** 2-column sticky sidebar layout with classic `225px` Coral circular calculators (Commute Calendar & Value Calculator) and full vertical Audible promo card.
  - **Mobile (`<= 850px`):** Interleaved component flow:
    1. Packshot + Overlapping Hours Badge (`order: 1`)
    2. Genre Pills → Title → Author → Subtitle → Soundcheck → Full Review Copy (`order: 2`)
    3. Condensed **Horizontal Scorecard Pill Calculators** (`order: 3` — rational value close)
    4. **Sleek Mobile Sticky Dock:** Compact bottom bar containing the primary *"Listen on Audible"* button and a single-line horizontal Cloud-on-Forrest **Audible Special Offer Micro-Ribbon** (`Special Offer: 3 Months for 99p/mo • Free Trial →`).

---

## 🎧 Audio Previews & Automated Pipeline (`npm run sync:previews`)

- **Apple Books Audio Samples:** Dedicated book pages feature official 30–90 second `.m4a` audio preview streams directly inside the Narrator Soundcheck card.
- **Automated Python Synchronization:** When adding or updating books in `src/data/books.ts`, run:
  ```bash
  npm run sync:previews
  # or target specific book IDs:
  python3 scripts/sync-audio-previews.py --id 472 473 474
  ```
- **Strict Verification Matching:** The script queries Apple Books using strict author surname matching, volume/arc number parsing, and automatic rejection of abridged editions to prevent false matches.

---

## 🏷️ Audible Regional Special Offers & Affiliate Integration

- **Dynamic Regional Pricing:** `AudiblePromoBanner.tsx` detects the user's country/locale via timezone and browser settings:
  - **UK:** `3 Months for 99p per month`
  - **US / Americas / Canada / Australia:** `3 Months for $0.99 per month`
  - **Eurozone:** `3 Months for €0.99 per month`
- **Promotion Expiration Safety:** Built-in expiry date parameter (`promoEndDate = '2026-12-28T23:59:59Z'`). Once the promo period concludes, the promotional ribbon automatically dissolves, reverting to standard free-trial CTA without breaking layouts.

---

## 🚀 Deployment & Hostinger Workflow (CRITICAL)

### **1. Automated GitHub-to-Hostinger Deployment (`main` + `deploy` Branches)**
- **Architecture:**
  - **`main` branch:** Source code (`src/`, `scripts/`, `public/`, `package.json`).
  - **`deploy` branch:** Compiled static production build (`dist/` contents + `.htaccess` + all 820 pre-rendered HTML routes + `sitemap.xml`).
  - **Hostinger (`Advanced -> Git`):** Connected directly to `T0M0WL/the-long-book-club` on the **`deploy`** branch with **Auto-deployment** enabled (`public_html`).
- **How to Deploy Live:**
  1. Commit and push source code changes to `main` (`git add -A && git commit -m "..." && git push origin main`).
  2. Run **`npm run deploy`** (or `node scripts/deploy-branch.cjs`) to push the built `dist/` folder directly to `origin/deploy`.
  3. Hostinger automatically pulls the `deploy` branch into `public_html` within seconds.
- **Legacy Fallback (`.htaccess` / `htaccess.txt`):** The build script (`scripts/prerender.cjs`) still outputs **BOTH** `.htaccess` and `htaccess.txt` inside `dist/`. Never remove this dual output from `scripts/prerender.cjs`.

### **2. The Trailing Slash Protocol**
- **Rule:** Hostinger forces a trailing slash on directories (e.g., `/collections` becomes `/collections/`). All internal links across React components, review copy, and static pre-render routes MUST end with a trailing slash (`/`).
- **Rule:** Any routing logic in `App.tsx` MUST check for both the base path and the version with the trailing slash.

### **3. "Thick" Prerendering, SEO Title Discipline & Curator FAQs**
- We do **NOT** serve a thin, empty SPA shell.
- Every single route (`/book/*`, `/genre/*`, `/collections/*`, `/authors/*`, `/narrators/*`, `/journal/*`) serves rich, crawlable HTML inside `<div id="root">` via `scripts/prerender.cjs` with synced JSON-LD `@graph` schema (`CollectionPage` + `ItemList` + `BreadcrumbList` + `FAQPage` on Collections/Genres; `ProfilePage` + `BreadcrumbList` on Narrators; `BlogPosting` + `BreadcrumbList` on Journal posts).
- **SEO `<title>` & `<meta description>` Discipline (Mandatory for all new Collections, Journal posts & Genre Hubs):**
  - Keep the on-page H1 (`title`) expressive and magazine-style, and provide a dedicated **`metaTitle` (strictly ≤ 60 characters)** that always preserves our **`"Long"`** USP (and/or runtime hook like `10+ Hours` / `20+ Hr`), exact primary search keyword, and current year where relevant, ending with the concise **`| TLBC`** suffix (never `| The Long Book Club Collections` / `Journal`, which causes SERP truncation).
  - Provide a dedicated **`metaDescription` (140–158 characters)** front-loading book counts, total hours, Soundchecks, or the concrete verdict inside the first 150 characters.
  - Narrator pages automatically generate dynamic SEO titles (`[Narrator] Best Long Audiobooks ([Hours]+ Hours) | TLBC`) and ≤160-char descriptions leading with book count, hours, and flagship title.
- **Curator's Quick Guide FAQs (`CuratorFaq.tsx`):** New Collections and priority Genre hubs should include 3–4 tailored `faqs` with crawlable internal Markdown links, rendered in our centered borderless Lora italic style (`42px` Forrest hairline under `CURATOR'S QUICK GUIDE`, rotating coral chevron beneath each question, top/bottom list hairlines) and auto-emitted as `FAQPage` JSON-LD.

### **4. Global Affiliate Architecture**
- **Primary Affiliate Tag:** `thelongbookclub-21` (UK Amazon Associates).
- **US Tag Status:** The legacy US affiliate account was closed; `thelongbookcl-20` is **completely defunct**. Never request, generate, or preserve it.
- **Global Routing:** Amazon OneLink automatically detects visitor locale and redirects international shoppers (US, Canada, Germany, Australia, etc.) to their respective regional store while preserving earnings under `thelongbookclub-21`. Single link simplicity across the entire platform.

---

## 📣 Community Outreach & Reddit Strategy (Zero-Cringe)

- **Playbook Location:** `docs/REDDIT_COMMUNITY_PLAYBOOK.md`
- **Core Stance:** Thomas is an authentic book lover, curator, and designer—**not** an aggressive marketer. We never spam promo links or hard-sell.
- **Primary Method:** The "Helpful Commenter" strategy on `r/audiobooks`, `r/audible`, `r/Fantasy`, and `r/suggestmeabook`. When users ask for long listens or credit recommendations, reply with 2–3 genuine title suggestions first, and link directly to the specific book review/soundcheck or collection rather than a generic homepage plug.
- **Standalone Posts:** If making a top-level post, always provide 80% of the value in the post body (concrete titles, runtimes, narrator highlights), never use commercial/affiliate flairs, and ask a genuine discussion question to spark community engagement.

---

## 📁 Gemini & NotebookLM Documentation Directory (`gemini-docs/`)

All files used to instruct, train, and prompt external Gemini agents and NotebookLM are located in the [`gemini-docs/`](./gemini-docs/) directory:
- **`TLBC_Gemini_Agent_Content_Spec.md`**: Master Strategy, Funnel & SOP (with full 463-book live inventory).
- **`TLBC_Weekly_Agent_Prompt_Guide.md`**: Weekly alternating Monday research brief prompt.
- **`TLBC_Full_Reviews_For_NotebookLM.md`**: 59 gold-standard reviews & journal posts for voice training.
- **`TLBC_Complete_Catalog_For_Agent.md`**: Comprehensive catalog reference database.
- **`TLBC_Collections_And_Journal_Directory.md`**: Index of all 17 live collections and journal articles.
- See [`gemini-docs/README.md`](./gemini-docs/README.md) for full usage instructions.
