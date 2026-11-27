# TripSplit — SEO Architecture

This document describes the complete search engine optimization architecture for the TripSplit / Wakeru web application. It is the reference for engineers implementing new pages, SEO changes, and deployment configurations.

---

## 1. Framework Context

| Property          | Value                                               |
| :---------------- | :-------------------------------------------------- |
| Framework         | Expo Router 57 (`expo-router@57.0.18`)              |
| Rendering mode    | `web.output: "static"` — full SPA export to `dist/` |
| React             | 19.2.3                                              |
| Head management   | `expo-router/head` (wraps `react-helmet-async`)     |
| Deploy target     | Vercel (primary), Netlify, Cloudflare Pages         |
| Production domain | `https://tripsplit.app`                             |
| Brand name        | Wakeru (parent brand) / TripSplit (product name)    |

> [!IMPORTANT]
> Expo Router static export produces a **client-side SPA** — not server-rendered HTML. Googlebot renders JavaScript, so dynamic `<head>` tags injected via `expo-router/head` **will be evaluated**. However, for maximum crawlability, all public pages are fully rendered on the client with no authenticated API waterfalls.

---

## 2. Architecture Diagram

```
src/
├── app/
│   ├── _layout.tsx                  ← Root navigator (no SEO tags here)
│   ├── index.tsx                    ← PUBLIC  /            — SEOHead + 3 schemas
│   ├── features.tsx                 ← PUBLIC  /features    — SEOHead + BreadcrumbList
│   ├── how-it-works.tsx             ← PUBLIC  /how-it-works — SEOHead + BreadcrumbList
│   ├── expense-splitting.tsx        ← PUBLIC  /expense-splitting — SEOHead + BreadcrumbList
│   ├── trip-expenses.tsx            ← PUBLIC  /trip-expenses — SEOHead + BreadcrumbList
│   ├── pricing.tsx                  ← PUBLIC  /pricing     — SEOHead + BreadcrumbList
│   ├── faq.tsx                      ← PUBLIC  /faq         — SEOHead + BreadcrumbList + FAQPage
│   ├── privacy-policy.tsx           ← PUBLIC  /privacy-policy — SEOHead + BreadcrumbList
│   ├── terms.tsx                    ← PUBLIC  /terms       — SEOHead + BreadcrumbList
│   ├── expenses.tsx                 ← PRIVATE redirect stub — noindex shield
│   ├── splits.tsx                   ← PRIVATE redirect stub — noindex shield
│   ├── (auth)/
│   │   └── _layout.tsx              ← PRIVATE auth group — noindex shield (inherited by all children)
│   ├── (app)/
│   │   └── _layout.tsx              ← PRIVATE app group  — noindex shield (inherited by all children)
│   └── join/
│       └── [code].tsx               ← PRIVATE deep link   — noindex shield
│
├── components/seo/
│   └── SEOHead.tsx                  ← Central head injection component
│
└── utils/seo/
    ├── seo.config.ts                ← Route metadata registry + URL utilities
    └── schemas.ts                   ← Schema.org JSON-LD builder functions
│
public/
├── robots.txt                       ← Crawler policy (served at /robots.txt)
├── sitemap.xml                      ← 9-URL XML sitemap (served at /sitemap.xml)
├── manifest.json                    ← PWA web app manifest
└── og-image.png                     ← Social sharing preview image (1200×630)
```

---

## 3. SEOHead Component

**Location:** [`src/components/seo/SEOHead.tsx`](src/components/seo/SEOHead.tsx)

**Platform guard:** Returns `null` on Android and iOS — zero overhead on native builds.

**Props:**

| Prop           | Type                     | Default                         | Description                                         |
| :------------- | :----------------------- | :------------------------------ | :-------------------------------------------------- |
| `title`        | `string`                 | `SEO_CONFIG.defaultTitle`       | Page title (formatted as `"Title                    | TripSplit"` unless it already contains brand) |
| `description`  | `string`                 | `SEO_CONFIG.defaultDescription` | Meta description (keep < 160 chars)                 |
| `path`         | `string`                 | `'/'`                           | URL path for canonical URL generation               |
| `canonicalUrl` | `string`                 | derived                         | Override canonical URL (use sparingly)              |
| `ogImage`      | `string`                 | `og-image.png`                  | Open Graph image URL                                |
| `ogType`       | `'website' \| 'article'` | `'website'`                     | OG type                                             |
| `noindex`      | `boolean`                | `false`                         | Block crawling (must be true on ALL private routes) |
| `nofollow`     | `boolean`                | `false`                         | Block link following                                |
| `keywords`     | `string[]`               | —                               | Meta keywords array                                 |
| `schema`       | `object \| object[]`     | —                               | Schema.org JSON-LD object(s)                        |

**What it injects:**

```html
<title>...</title>
<meta name="description" content="..." />
<link rel="canonical" href="..." />
<meta
  name="robots"
  content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
/>
<meta name="theme-color" content="#020617" />
<meta name="keywords" content="..." />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="TripSplit" />
<meta property="og:title" content="..." />
<meta property="og:description" content="..." />
<meta property="og:url" content="..." />
<meta property="og:image" content="..." />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="..." />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:site" content="@tripsplitapp" />
<meta name="twitter:title" content="..." />
<meta name="twitter:description" content="..." />
<meta name="twitter:image" content="..." />
<script type="application/ld+json">
  { "@context": "https://schema.org", ... }
</script>
```

---

## 4. Route Metadata Registry

**Location:** [`src/utils/seo/seo.config.ts`](src/utils/seo/seo.config.ts)

Contains the `PUBLIC_ROUTES_SEO` record that maps semantic route keys to typed `PageSeoMetadata` objects:

```ts
// Add a new public route:
export const PUBLIC_ROUTES_SEO: Record<string, PageSeoMetadata> = {
  myNewPage: {
    title: 'My New Page — Descriptive Title',
    description: 'Under 160 characters. Include primary keyword near the front.',
    path: '/my-new-page',
    keywords: ['keyword 1', 'keyword 2'],
  },
  // ... existing routes
};
```

**Key utilities exported:**

- `SITE_URL` — production base URL (`https://tripsplit.app`)
- `getCanonicalUrl(path)` — strips query/hash, formats canonical href
- `getRobotsDirective(noindex, nofollow)` — generates robots directive string
- `formatTitle(title)` — appends `| TripSplit` brand suffix if not already present

---

## 5. Schema.org JSON-LD Builders

**Location:** [`src/utils/seo/schemas.ts`](src/utils/seo/schemas.ts)

| Builder                            | Schema Type           | Page             | Google Feature      |
| :--------------------------------- | :-------------------- | :--------------- | :------------------ |
| `buildOrganizationSchema()`        | `Organization`        | `/`              | Knowledge Graph     |
| `buildWebSiteSchema()`             | `WebSite`             | `/`              | Sitelinks Searchbox |
| `buildSoftwareApplicationSchema()` | `SoftwareApplication` | `/`              | App Rich Results    |
| `buildBreadcrumbSchema(items)`     | `BreadcrumbList`      | All public pages | SERP breadcrumbs    |
| `buildFAQSchema(faqs)`             | `FAQPage`             | `/faq`           | FAQ Rich Snippets   |

**Usage pattern:**

```tsx
import { buildBreadcrumbSchema } from '../utils/seo/schemas';

const breadcrumbs = buildBreadcrumbSchema([
  { name: 'Home', path: '/' },
  { name: 'My Page', path: '/my-page' },
]);

<SEOHead schema={breadcrumbs} ... />
```

---

## 6. Private Route Noindex Policy

Every private route **MUST** emit `<meta name="robots" content="noindex, nofollow">`.

**Shielding strategy:**

| Scope                                    | Method                                  | Files                        |
| :--------------------------------------- | :-------------------------------------- | :--------------------------- |
| Auth group (`/login`, `/register`, etc.) | Layout-level `SEOHead noindex nofollow` | `(auth)/_layout.tsx`         |
| App group (all authenticated screens)    | Layout-level `SEOHead noindex nofollow` | `(app)/_layout.tsx`          |
| Private deep links                       | Page-level `SEOHead noindex nofollow`   | `join/[code].tsx`            |
| Private redirect stubs                   | Page-level `SEOHead noindex nofollow`   | `expenses.tsx`, `splits.tsx` |

> [!CAUTION]
> Never add a private route URL to `sitemap.xml`. Never remove the `noindex` guard from auth or app layouts without a full security review.

---

## 7. Static Assets (`/public`)

Files placed in `public/` are copied verbatim into `dist/` by `npx expo export`. They are served at root URLs before SPA routing.

| File            | Served at        | Purpose                    |
| :-------------- | :--------------- | :------------------------- |
| `robots.txt`    | `/robots.txt`    | Crawler policy             |
| `sitemap.xml`   | `/sitemap.xml`   | URL discovery              |
| `manifest.json` | `/manifest.json` | PWA manifest               |
| `og-image.png`  | `/og-image.png`  | 1200×630 social share card |

---

## 8. Deployment Configuration

### Vercel (`vercel.json`)

```json
{
  "outputDirectory": "dist",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

The catch-all rewrite ensures React Router deep links (e.g., `/faq`) return `index.html` instead of a 404, allowing client-side navigation to hydrate correctly.

### Static asset precedence

Vercel serves static files from `dist/` **before** applying rewrites. So `robots.txt`, `sitemap.xml`, and `og-image.png` are served as real files, not routed through the SPA.

---

## 9. Adding a New Public Page — Checklist

1. **Create the route file** at `src/app/my-page.tsx`
2. **Add metadata** to `PUBLIC_ROUTES_SEO` in `src/utils/seo/seo.config.ts`
3. **Add `SEOHead`** at the top of the page component:
   ```tsx
   const seo = PUBLIC_ROUTES_SEO.myPage;
   const breadcrumbs = buildBreadcrumbSchema([
     { name: 'Home', path: '/' },
     { name: 'My Page', path: '/my-page' },
   ]);
   // ...
   <SEOHead
     title={seo.title}
     description={seo.description}
     path={seo.path}
     keywords={seo.keywords}
     schema={breadcrumbs}
   />;
   ```
4. **Add to `sitemap.xml`** with appropriate priority and changefreq
5. **Add `Allow: /my-page`** to `robots.txt` Allow list
6. **Register `Stack.Screen`** in `src/app/_layout.tsx`
7. **Run `npm run seo:check`** and verify 0 errors

---

## 10. Automated Validation

```bash
npm run seo:check   # Validates all SEO invariants without external network calls
npm run typecheck   # Validates TypeScript strict-mode compliance
npx expo export     # Builds and exports static dist/ for production
```

The `seo:check` script validates:

- Public static assets exist
- `robots.txt` correct Allow/Disallow/Sitemap directives
- `sitemap.xml` contains all 9 public URLs, zero private URLs
- Every public page has `<SEOHead>` without `noindex`
- Every private route has `<SEOHead noindex nofollow>`
- All 5 schema builders exported from `schemas.ts`
- All 9 route keys present in `seo.config.ts`
- `app.json` web configuration complete
- `vercel.json` SPA rewrites configured
