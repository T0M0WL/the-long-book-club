# The Long Book Club — 2027 SEO & Growth Waves Roadmap

*Last updated: 2027-01-01*

---

## Completed on 2027-01-01 (Waves 1–3)
- **Audible Credits Guide Overhaul:** Rebuilt `/journal/how-to-squeeze-every-drop-of-value-out-of-your-audible-credits-and-free-trials/` (~2,488 words, US & UK 2027 pricing, 6 non-overlapping books) + fixed semantic Markdown headings (`<h2>`/`<h3>`/`<ul>`/`<ol>`/`<blockquote>`) in `scripts/prerender.cjs` across all 11 Journal posts.
- **Sitewide Schema Upgrade:** Added `CollectionPage` + `ItemList` + `BreadcrumbList` (+ `FAQPage`) to all 23 Curated Collections, `BreadcrumbList` + `FAQPage` to Genre hubs, `ProfilePage` + `BreadcrumbList` to all 130 Narrator hubs, and `BlogPosting` + `BreadcrumbList` to all 11 Journal posts (`0` JSON-LD errors).
- **Concise 2027 `<title>` & `<meta description>` Discipline:** Locked into `AI_KNOWLEDGE_BASE.md` and `.agents/skills/tlbc-content-engine/SKILL.md` (≤60c keeping `"Long"` + `| TLBC`, ≤158c front-loaded descriptions).
- **72 Curator FAQ Hubs Live (`CuratorFaq.tsx`):** Centered borderless Lora-italic design with `42px` Forrest hairline rule and coral rotating chevron across **23/23 Curated Collections** + **49 Genre & Niche Subgenre hubs** (`0` broken links).
- **Targeted Internal Link Sculpting:** Added credit-strategy and hub cross-links inside `#1` (`dune-part-three`) and `#2` (`the-best-long-audiobooks-of-2026`) organic Journal posts.

---

## Parked Next Steps (Ready for Tomorrow & Q1 2027)

### Immediate GSC Recrawl Queue (`scripts/indexing-tracker.json`)
- **Batch 48 (Next Day):** Top 12 Wave 1–3 upgraded pages (2027 Audible Credits Guide, Spotify vs. Audible 2027, GraphicAudio, Dune Universe, Longest Ever, Romantasy, LitRPG, Cultivation, Mystery, Spy Thriller, Narrators Leaderboard, Andy Serkis).
- **Batch 49 (Following Day):** Next 12 high-opportunity upgraded hubs (Pirates, Epic Fantasy, Progression Fantasy, Action & Adventure, Cozy Fantasy, Dark Fantasy, Hard Sci-Fi, Winter, Cozy Fantasy Collection, Winter Collection, Best of 2026 Collection, Rob Inglis).
- **Verify Batch 47 + Full Audit:** Run `node scripts/fetch-gsc.cjs check-recent 2` to confirm Batch 47's final 9 holdouts indexed cleanly.

### Wave 4 — First-Mover 2027 Editorial Clusters (Traffic Multipliers)
1. **Most Anticipated Long Audiobooks of 2027** (Curated Collection + Journal Guide) — rides the exact Q1 demand wave already driving `/journal/the-best-long-audiobooks-of-2026/`.
2. **Cultivation & Xianxia Curated Collection + Journal Deep-Dive** — capitalizes directly on `/genre/cultivation/` breaking into GA4's Top 5 organic landing pages.
3. **2027 Screen Adaptation Listening Guides** — repeat the *Dune: Part Three* playbook (#1 organic page) for major 2027 book-to-screen adaptations in our catalog (e.g., *Project Hail Mary*, *The Odyssey*, etc.).

### Wave 5 — Conversion Rate Optimization & AI-Citation Boost (Mobile + Narrator Hubs)
1. **Top 15–20 Narrator Hub Quick-Start FAQs & AI-Citation Polish:** GA4 shows Narrator pages (`teddy-hamilton`, `tim-gerard-reynolds`, `noah-michael-levine`) convert directly to Amazon clicks and are disproportionately cited by ChatGPT (`dan-stevens`, `davina-porter`, `simon-vance`, 25% outbound click rate). Add concise *"Best Place to Start"* / FAQ snippets to the top 15–20 Narrator profiles (`andy-serkis`, `rob-inglis`, `steven-pacey`, `jeff-hays`, `travis-baldree`, `davina-porter`, `simon-vance`, `tim-gerard-reynolds`, `damian-lynch`, etc.).
2. **Mobile Above-the-Fold CRO Audit:** With **73% of organic visitors on mobile**, review `/book/` and `/narrator/` mobile layouts for instant audio preview + Audible CTA visibility and frictionless scrolling.

### Ongoing Off-Page Authority Multiplier
- Share 1–2 genuinely helpful comments/guides (e.g., *Spotify vs. Audible 2027 math*, *GraphicAudio*, or *Cultivation* recommendations) in `r/audiobooks`, `r/litrpg`, or `r/Fantasy` per `docs/REDDIT_COMMUNITY_PLAYBOOK.md` to build external authority signals for Positions 1–3.
