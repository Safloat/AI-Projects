---
name: testing-tldr-ai-reader
description: Test the TLDR AI Reader PWA end-to-end. Use when verifying UI, API, or category filter changes.
---

# Testing TLDR AI Reader

## Quick Start

```bash
cd tldr-ai-reader
npm install
npm run dev
# App runs at http://localhost:3000
```

## Unit Tests

```bash
npm test
# 24 tests covering RSS parsing, HTML extraction, and types
```

## Lint & Build

```bash
npm run lint   # ESLint
npm run build  # Next.js production build (also runs TypeScript checks)
```

## E2E Testing Approach

This is a single-page app at `/`. All features are on the home page:

1. **Header** — "TLDR AI Reader" with subtitle
2. **DateNav** — Prev/Next buttons + date display with "Today" indicator
3. **CategoryFilter** — Toggleable pills: All, Headlines & Launches, Deep Dives & Analysis, Engineering & Research, Miscellaneous, Quick Links
4. **ArticleList** — Cards with category badge, title, summary, read time

## Key Test Scenarios

### Date Navigation
- Today's date loads on initial visit; "Next" button is disabled
- Clicking "Prev" navigates to previous day; articles load for weekdays
- Weekend dates (Sat/Sun) show empty state: "No articles found" + "TLDR AI publishes on weekdays only"
- Navigating back to today re-enables "Today" label and re-disables "Next"

### Category Filtering
- "All" is active by default (dark pill) — shows all articles
- Clicking a category pill filters to only that category's articles
- Multiple categories can be selected simultaneously (multi-select)
- Deselecting a category removes its articles from the view
- Clicking "All" resets the filter and shows all articles

### Data Sources
- API route `/api/articles?date=YYYY-MM-DD` fetches from `https://tldr.tech/ai/{date}`
- API route `/api/feed` fetches RSS from `https://tldr.tech/api/rss/ai`
- Invalid date format returns 400 with `{"error": "Invalid date format. Use YYYY-MM-DD."}`

## Tips

- TLDR AI publishes on weekdays, typically later in the day (US time). If today shows no articles, navigate to a recent weekday (e.g., yesterday or last Friday) to see content.
- The app uses `useReducer` for fetch state management — loading spinner appears during fetch.
- Category colors: Headlines=red, Deep Dives=blue, Engineering=green, Miscellaneous=yellow, Quick Links=purple.
- Port 3000 may be occupied from previous runs. Kill it with `fuser -k 3000/tcp` before restarting.

## Devin Secrets Needed

No secrets required — the app fetches public data from tldr.tech.
