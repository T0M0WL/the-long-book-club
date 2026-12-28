---
name: tlbc-gsc-indexing
description: >-
  Live Google Search Console (GSC) reporting, automated URL Inspection audits, and daily manual URL indexing
  batches for The Long Book Club. Use whenever the user asks for GSC performance stats, search queries/rankings,
  automated indexing status checks, the next daily batch (12 high-value URLs) to submit, or GSC indexing progress.
---

# The Long Book Club — Google Search Console Engine & Indexing Tracker (`tlbc-gsc-indexing`)

We have direct live API access to **Google Search Console** (`https://thelongbookclub.com/`, `siteFullUser`) using the same Service Account as GA4 (`tlbc-analytics-reader@the-long-book-club.iam.gserviceaccount.com`), powered by [scripts/fetch-gsc.cjs](../../../scripts/fetch-gsc.cjs).

## Live GSC Commands

```bash
# Search performance dashboard (clicks, impressions, CTR, position, Discover, sitemaps, striking-distance queries)
node scripts/fetch-gsc.cjs [days]              # defaults to 28 days

# Live URL Inspection API check on specific URLs
node scripts/fetch-gsc.cjs inspect <url1> [url2 ...]

# Inspect all URLs from the last N submitted batches in scripts/indexing-tracker.json
node scripts/fetch-gsc.cjs check-recent [N]    # defaults to 2 batches

# Full sitemap URL Inspection audit (saves detailed JSON to scratch/gsc-audit-latest.json; quota 2,000/day)
node scripts/fetch-gsc.cjs audit [--limit N]
```

*(Note: Google's Search Console API covers reporting, sitemaps, and URL Inspection, but does not expose a "Request Indexing" endpoint for regular web pages—Thomas still submits the daily ~12 URLs in GSC.)*

## Indexing Tracker

Google Search Console caps manual "Request Indexing" submissions at roughly **12 URLs per day**. To systematically index all high-value pages on `thelongbookclub.com` without duplicating submissions, we maintain a persistent tracker at:

- **Tracker File:** [scripts/indexing-tracker.json](../../../scripts/indexing-tracker.json)

## Workflow When Asked for the Next GSC URLs

1. **Check Live Indexing Status & [scripts/indexing-tracker.json](../../../scripts/indexing-tracker.json):**
   - Run `node scripts/fetch-gsc.cjs check-recent 2` (or `audit` when doing a full refresh) to verify which URLs are already `Submitted and indexed` vs still unindexed.
   - Check `submittedLog` to see every batch already submitted and when, and check `nextUpcomingBatch` / `batches`.
2. **Also Check for Newly Published Content:**
   - If a brand-new Curated Collection (`/collections/:slug/`), Journal post (`/journal/:slug/`), Ledger page, or book launch was just published and is not yet indexed, prioritize it at the top of today's 12 URLs.
3. **Present the 12 URLs Cleanly:**
   - Output the 12 full `https://thelongbookclub.com/.../` URLs (always with trailing slashes) in a clean copy-paste list for Thomas.
4. **Update [scripts/indexing-tracker.json](../../../scripts/indexing-tracker.json):**
   - Append today's batch to `submittedLog` with today's date (`YYYY-MM-DD`) and `"status": "Submitted"`.
   - Advance `nextUpcomingBatch` to the next batch in `batches` (or generate prioritized batches from live `audit` results + `public/sitemap.xml`).
