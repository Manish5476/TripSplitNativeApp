# Wakeru SEO Implementation

## Overview

Complete SEO engineering implementation for [wakeru.net](https://www.wakeru.net/) — covering canonical domain enforcement, entity graph structured data, 17 landing pages, brand migration, and technical infrastructure.

---

## Architecture

### Stack

- **Framework**: Expo Router 57 (SPA, `web.output: "static"`)
- **Head Management**: `expo-router/head` → `react-helmet-async`
- **Rendering**: Client-side SPA — Googlebot must render JavaScript to read `<Head>` tags
- **Deployment**: Vercel (static export from `dist/`)
- **Canonical domain**: `https://www.wakeru.net/` (with `www`)

### Key Files

| File                             | Purpose                                                        |
| -------------------------------- | -------------------------------------------------------------- |
| `src/components/seo/SEOHead.tsx` | Central `<Head>` injector — web only, returns null on native   |
| `src/utils/seo/seo.config.ts`    | `PUBLIC_ROUTES_SEO` record, `SITE_URL`, helper functions       |
| `src/utils/seo/schemas.ts`       | Schema.org JSON-LD builder functions                           |
| `public/sitemap.xml`             | 17-URL sitemap with `www.wakeru.net` domain                    |
| `public/robots.txt`              | Crawl directives, www Sitemap directive                        |
| `vercel.json`                    | SPA fallback rewrite, non-www → www redirect, security headers |
| `scripts/seo-check.js`           | Local SEO validation suite (`npm run seo:check`)               |

---

## Component 1 — Canonical Domain (www)

### Problem

The app had inconsistent domain references: some files used `wakeru.net` (without www), others used `www.wakeru.net`. Google treats these as separate origins.

### Fix

- `SITE_URL = 'https://www.wakeru.net'` set in both `src/config/index.ts` and `src/utils/seo/seo.config.ts`
- `vercel.json` adds a 301 redirect from non-www → www for all paths
- `sitemap.xml` and `robots.txt` both reference `www.wakeru.net`
- All Schema.org `@id` and `url` fields use `www.wakeru.net`

---

## Component 2 — Brand Migration

All public-facing text references to "TripSplit" (the old product name) were updated to "Wakeru":

| File                    | Changes                                                             |
| ----------------------- | ------------------------------------------------------------------- |
| `LandingNavBar.tsx`     | CTA text → "Get Wakeru"; About/Download links added                 |
| `LandingFooter.tsx`     | Copyright → "© 2026 Wakeru"; About/Download links added             |
| `faq.tsx`               | All 10 FAQ items re-written with Wakeru branding; 2 new items added |
| `features.tsx`          | Body copy updated                                                   |
| `how-it-works.tsx`      | H1 and body updated                                                 |
| `pricing.tsx`           | Plan name "TripSplit Pro" → "Wakeru Pro"                            |
| `expense-splitting.tsx` | Body copy updated                                                   |
| `trip-expenses.tsx`     | Body copy updated                                                   |
| `privacy-policy.tsx`    | All company/brand references updated                                |
| `terms.tsx`             | All company/brand references updated                                |
| `join/[code].tsx`       | SEOHead title updated                                               |
| `(app)/_layout.tsx`     | Loading/lock UI strings updated                                     |

---

## Component 3 — New Landing Pages (9 pages)

All pages follow a consistent pattern:

1. `SEOHead` with title, description, canonical path, schema JSON-LD
2. `LandingNavBar` for navigation
3. Semantic H1 targeting primary keyword
4. Structured content sections
5. `LandingFooter` with internal links

### Pages Created

| Route              | File                  | Primary Keyword                   | Schema                                       |
| ------------------ | --------------------- | --------------------------------- | -------------------------------------------- |
| `/about`           | `about.tsx`           | "group expense splitting app"     | OrganizationSchema + BreadcrumbSchema        |
| `/download`        | `download.tsx`        | "download expense splitting app"  | SoftwareApplicationSchema + BreadcrumbSchema |
| `/group-expenses`  | `group-expenses.tsx`  | "group expenses"                  | BreadcrumbSchema                             |
| `/bill-splitting`  | `bill-splitting.tsx`  | "bill splitting app"              | BreadcrumbSchema                             |
| `/travel-budget`   | `travel-budget.tsx`   | "travel budget tracker"           | BreadcrumbSchema                             |
| `/receipt-scanner` | `receipt-scanner.tsx` | "receipt scanner app"             | BreadcrumbSchema                             |
| `/multi-currency`  | `multi-currency.tsx`  | "multi-currency expense tracking" | BreadcrumbSchema                             |
| `/settlements`     | `settlements.tsx`     | "group debt settlement"           | BreadcrumbSchema                             |
| `/404`             | `+not-found.tsx`      | —                                 | noindex/nofollow                             |

---

## Component 4 — Structured Data (Schema.org)

All schema builders are in `src/utils/seo/schemas.ts`:

| Builder                            | Where Used                  | Schema Type           |
| ---------------------------------- | --------------------------- | --------------------- |
| `buildOrganizationSchema()`        | `index.tsx`, `about.tsx`    | `Organization`        |
| `buildWebSiteSchema()`             | `index.tsx`                 | `WebSite`             |
| `buildSoftwareApplicationSchema()` | `index.tsx`, `download.tsx` | `SoftwareApplication` |
| `buildBreadcrumbSchema(items)`     | All interior pages          | `BreadcrumbList`      |
| `buildFAQSchema(items)`            | `faq.tsx`                   | `FAQPage`             |

> **Note**: `aggregateRating` and `SearchAction` were intentionally removed — no verified review data exists. Fake ratings are a Google manual action risk.

---

## Component 5 — Technical Infrastructure

### sitemap.xml

- 17 URLs, all `www.wakeru.net`
- Homepage: priority `1.0`, `weekly` changefreq
- Feature pages: priority `0.9`, `monthly` changefreq
- Legal pages: priority `0.3`, `yearly` changefreq

### robots.txt

- `Allow` directives for all 17 public routes
- `Disallow` for `/(app)/`, `/(auth)/`, `/join/`
- `Sitemap: https://www.wakeru.net/sitemap.xml`

### vercel.json

- `outputDirectory: "dist"` (Expo static export)
- SPA fallback rewrite: `/**` → `/index.html`
- `301` redirect: `https://wakeru.net/*` → `https://www.wakeru.net/:splat`
- Security headers: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`

---

## Validation

```bash
npm run seo:check
npx tsc --noEmit
```

The `seo-check.js` script validates:

1. Static assets (robots.txt, sitemap.xml, manifest.json, og-image.png)
2. robots.txt Allow/Disallow rules + Sitemap directive
3. sitemap.xml URL coverage + private route exclusion
4. SEOHead presence + schema usage on every public page
5. noindex guard on every private page
6. Schema builder exports in `schemas.ts`
7. `PUBLIC_ROUTES_SEO` coverage in `seo.config.ts`
8. `app.json` web config
9. `vercel.json` SPA rewrites
