# TripSplit — Production SEO & Web Discoverability Guide

A complete, practical operational guide for deploying, verifying, monitoring, and ranking **TripSplit** across search engines.

---

## 1. Technical Architecture Overview

TripSplit is built on **React Native + Expo Router (Expo SDK 57)** with cross-platform support for **Android, iOS, and Expo Web**.

### How SEO Works in TripSplit Web

- **Head Management**: Page-specific document metadata is managed via `src/components/seo/SEOHead.tsx` which wraps `expo-router/head` (`react-helmet-async`). On the web, it dynamically controls `<title>`, `<meta name="description">`, `<link rel="canonical">`, `<meta name="robots">`, Open Graph, Twitter/X cards, and Schema.org JSON-LD scripts.
- **Native Isolation**: On Android and iOS, `<SEOHead />` evaluates to `null` to ensure 100% isolation from native rendering pipelines without runtime overhead or helmet warnings.
- **Static Assets**: Root-level discovery files (`public/robots.txt`, `public/sitemap.xml`, `public/manifest.json`, `public/og-image.png`) are copied directly into the web export distribution root (`dist/`) during `npx expo export -p web` and served as static files before any SPA routing rules.
- **Base Domain**: Configured via `EXPO_PUBLIC_SITE_URL` (defaults to `https://tripsplit.app`).

---

## 2. Public vs. Private Routes Policy

### Public Indexable Routes

Every public route includes unique metadata, canonical links, and relevant Schema.org structured data.

| Route                | Canonical URL                             | Primary H1                                     | Structured Data                                  |
| :------------------- | :---------------------------------------- | :--------------------------------------------- | :----------------------------------------------- |
| `/`                  | `https://tripsplit.app/`                  | Split Trip & Group Expenses Easily             | `Organization`, `WebSite`, `SoftwareApplication` |
| `/features`          | `https://tripsplit.app/features`          | Powerful Features for Stress-Free Group Travel | `BreadcrumbList`                                 |
| `/how-it-works`      | `https://tripsplit.app/how-it-works`      | How TripSplit Works                            | `BreadcrumbList`                                 |
| `/expense-splitting` | `https://tripsplit.app/expense-splitting` | Group Expense Splitting Done Right             | `BreadcrumbList`                                 |
| `/trip-expenses`     | `https://tripsplit.app/trip-expenses`     | Multi-Currency Travel Expense Tracking         | `BreadcrumbList`                                 |
| `/pricing`           | `https://tripsplit.app/pricing`           | Simple Pricing for Every Group                 | `BreadcrumbList`                                 |
| `/faq`               | `https://tripsplit.app/faq`               | Frequently Asked Questions                     | `BreadcrumbList`, `FAQPage`                      |
| `/privacy-policy`    | `https://tripsplit.app/privacy-policy`    | Privacy Policy                                 | `BreadcrumbList`                                 |
| `/terms`             | `https://tripsplit.app/terms`             | Terms of Service                               | `BreadcrumbList`                                 |

### Private Protected Routes (Shielded with `noindex, nofollow`)

Search engines are strictly prohibited from crawling or indexing private user data, authenticated dashboards, and invitation links.

Shielded layouts:

- `src/app/(auth)/_layout.tsx` — Shields `/login`, `/register`, `/forgot-password`, `/onboarding`.
- `src/app/(app)/_layout.tsx` — Shields `/home`, `/trips/*`, `/expenses/*`, `/splits/*`, `/profile/*`, `/admin/*`, `/finance/*`.
- `src/app/join/[code].tsx` — Shields private trip invitation deep links.

---

## 3. Google Search Console (GSC) Setup

### Step 1: Add and Verify Domain Property

1. Go to [Google Search Console](https://search.google.com/search-console).
2. Click **Add Property**.
3. Choose **Domain** (e.g. `tripsplit.app`).
4. Copy the provided `TXT` record and add it to your DNS registrar (e.g., Cloudflare, Route53, Namecheap, Vercel DNS):
   ```text
   Type: TXT
   Name / Host: @
   Value: google-site-verification=XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
   TTL: 3600
   ```
5. Return to Google Search Console and click **Verify**.

_Alternative (HTML Tag Verification)_:
If using URL-prefix property, add your verification token to `EXPO_PUBLIC_GOOGLE_SITE_VERIFICATION` and pass it to `<SEOHead googleSiteVerification="..." />`.

---

## 4. Submitting Your XML Sitemap

1. In Google Search Console, navigate to **Sitemaps** in the left sidebar.
2. Under **Add a new sitemap**, enter:
   ```text
   sitemap.xml
   ```
3. Click **Submit**.
4. Confirm status changes to **Success**. GSC will discover all 9 public URLs immediately.

To manually view your sitemap in a browser:

```text
https://tripsplit.app/sitemap.xml
```

To test robots.txt compliance:

```text
https://tripsplit.app/robots.txt
```

---

## 5. URL Inspection & Requesting Immediate Indexing

1. In GSC, click the top search bar: **Inspect any URL in "tripsplit.app"**.
2. Enter your homepage: `https://tripsplit.app/`.
3. Click **Test Live URL** to confirm Googlebot renders the page and evaluates JavaScript.
4. Verify that:
   - Page fetch: **Successful**
   - User-Agent: **Googlebot desktop / smartphone**
   - Indexing allowed: **Yes**
5. Click **Request Indexing**.
6. Repeat for key feature pages:
   - `https://tripsplit.app/features`
   - `https://tripsplit.app/how-it-works`
   - `https://tripsplit.app/pricing`
   - `https://tripsplit.app/faq`

---

## 6. Validating Structured Data (JSON-LD)

TripSplit includes automated Schema.org markup. Validate eligibility using Google's official testing tools:

### Google Rich Results Test

1. Visit [Google Rich Results Test](https://search.google.com/test/rich-results).
2. Enter `https://tripsplit.app/faq` (or paste your live URL).
3. Confirm that **FAQ** and **Breadcrumbs** structured data are detected with 0 errors.

### Schema Markup Validator

1. Visit [Schema Markup Validator](https://validator.schema.org/).
2. Test `https://tripsplit.app/`.
3. Verify that `Organization`, `WebSite`, and `SoftwareApplication` schemas are parsed cleanly with standard attributes.

> [!NOTE]
> Structured data makes your site eligible for rich snippets (such as expandable FAQ accordions and brand cards in search results). Google's ranking algorithms determine when and how rich results are displayed based on search intent and user queries.

---

## 7. Open Graph & Social Card Preview Testing

Every public page contains Open Graph (`og:*`) and Twitter Card (`twitter:*`) tags referencing the branded 1200 × 630 preview card (`https://tripsplit.app/og-image.png`).

Test your preview cards using:

- **Facebook Sharing Debugger**: [developers.facebook.com/tools/debug](https://developers.facebook.com/tools/debug/)
- **Twitter / X Card Validator**: [cards-dev.twitter.com/validator](https://cards-dev.twitter.com/validator)
- **LinkedIn Post Inspector**: [linkedin.com/post-inspector](https://www.linkedin.com/post-inspector/)
- **OpenGraph.xyz**: [opengraph.xyz/url/https%3A%2F%2Ftripsplit.app](https://www.opengraph.xyz/)

---

## 8. Core Web Vitals & Performance Monitoring

Test web performance on [PageSpeed Insights](https://pagespeed.web.dev/):

- **Largest Contentful Paint (LCP)**: Target < 2.5s. Public pages are optimized without heavy API waterfalls or blocking fonts.
- **Interaction to Next Paint (INP)**: Target < 200ms. React 19 and react-native-web provide ultra-fast event handling.
- **Cumulative Layout Shift (CLS)**: Target < 0.1. Fixed layout boundaries, explicit aspect ratios, and server-ready styling tokens prevent visual jumping.

---

## 9. Mobile Deep-Link Strategy & Web-to-App Linking

TripSplit supports unified URL schemes:

- **Web URL**: `https://tripsplit.app/trip-expenses`
- **Mobile Deep Link**: `wakeru://trip-expenses`
- **Trip Join Link**: `https://tripsplit.app/join/[code]` -> triggers `wakeru://trips/join?code=[code]` on native mobile devices.

### Smart Web-to-App Conversion

On mobile browsers, the `LandingNavBar` and `FinalCtaBanner` provide prominent "Get TripSplit" calls-to-action routing users directly to App Store / Google Play Store or opening the installed app.

---

## 10. Building & Exporting for Production

To build the static web assets locally or on your CI/CD server:

```bash
# Type check TypeScript codebase
npx tsc --noEmit

# Export production web bundle to dist/
npx expo export -p web
```

### Verification in `dist/`

Ensure the output contains:

```text
dist/
├── index.html
├── favicon.ico
├── manifest.json
├── robots.txt
├── sitemap.xml
├── og-image.png
└── _expo/
    └── static/js/web/...
```

Deploying to Vercel, Netlify, AWS CloudFront, or Cloudflare Pages will automatically serve `robots.txt`, `sitemap.xml`, and `og-image.png` at root URLs.
