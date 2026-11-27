# Wakeru / TripSplit — Production Ad Monetization Fix Report

## 1. Original Problem

Advertisements (Google AdMob banners, interstitials, and TravelAffiliateCard placements) were completely invisible to normal/free users in the mobile application APK, despite advertisement infrastructure having been partially implemented. When users entered Analytics, Dashboard, or Trip lists, no ads were rendered, leaving free accounts appearing entirely ad-free.

---

## 2. Root Cause Analysis

Thorough codebase audit revealed five interconnected root causes that collectively prevented ads from appearing:

1. **AdMob SDK Race Condition on Cold Navigation:**
   `initializeAdMob()` was initiated asynchronously on app start. When a user immediately navigated to `Analytics` or `Dashboard`, `showInterstitialIfAllowed()` executed before the SDK finished initialization. Because `interstitialInstance` was null, the request was discarded silently.
2. **Invalid Hybrid Ad Unit IDs in APK Builds:**
   `adConfig.ts` contained hybrid strings like `ca-app-pub-4944346636079363/6300978111` (combining a real publisher ID with Google's sample ad slot number). AdMob servers rejected these requests with `ERROR_CODE_NO_FILL (3)` or `INVALID_REQUEST (1)`.
3. **Permanent Storage Dismissal Lockout:**
   When a user tapped `X` on a travel deal card, `storage.setBoolean('@ad_dismissed_hotel_general', true)` permanently wrote to disk. Because `AdMobBanner` falls back to `TravelAffiliateCard` on error, once dismissed, both AdMob and the fallback permanently returned `null`.
4. **Adaptive AdMob Banners Rendered in Multi-Column Grid Cells:**
   In `home.tsx` and `expenses.tsx`, `insertAdsIntoList` rendered full-width adaptive banners (`ANCHORED_ADAPTIVE_BANNER`) inside narrow (~180px) grid columns instead of native cards (`SponsoredTripCard`, `SponsoredExpenseRow`). Google Mobile Ads failed to calculate adaptive dimensions and collapsed or crashed.
5. **Admin Role Auto-Suppression in Release Mode:**
   `useAds.ts` included `(!__DEV__ && user?.role === 'admin')` as an ad-free condition, suppressing all ads for developer and QA test accounts in release APK builds.

---

## 3. SDK & Build Configuration

- **Package:** `react-native-google-mobile-ads` (^17.1.0).
- **Native Android Manifest:** `com.google.android.gms.ads.APPLICATION_ID` (`ca-app-pub-4944346636079363~8766257702`) verified in `android/app/src/main/AndroidManifest.xml` and `app.json`.
- **Ad Unit IDs:**
  - Banner: `ca-app-pub-3940256099942544/6300978111` (official test fallback).
  - Interstitial: `ca-app-pub-3940256099942544/1033173712` (official test fallback).
  - Rewarded: `ca-app-pub-3940256099942544/5224354917` (official test fallback).
  - Production overrides can be provided via `EXPO_PUBLIC_ADMOB_*` environment variables.
- **Native Build Requirement:** Because `react-native-google-mobile-ads` incorporates native C++/Java Google Play Services libraries, native changes require a custom development client (`expo run:android` or EAS Build APK); it cannot run inside standard Expo Go.

---

## 4. User Eligibility Resolution

- Implemented in `src/services/ads/adEligibilityService.ts` (`resolveUserType` and `canShowAd`).
- **Rule:** If a user is logged in, they are guaranteed to be evaluated as a **free user** (`userType: 'free'`) unless explicit paid status (`user.role === 'premium' | 'business'` or `entitlements.isPaid === true`) is established.
- **Hydration Safety:** Unhydrated state (where `entitlements` is `undefined`) safely defaults to `free`, ensuring ads are never blocked due to network lag during subscription checks.

---

## 5. Analytics Screen Implementation

- **Placement:** `analytics`.
- **Format:** Interstitial ad on screen entrance via `useAdPlacement('analytics', { autoTriggerOnMount: true, delayMs: 600 })`.
- **Banners:** Two dedicated full-width adaptive banners (`analytics_top_banner` and `analytics_bottom_banner`) rendered directly on the screen with fallback to `TravelAffiliateCard compact`.
- **Non-Blocking Guarantee:** Interstitial readiness checks wait at most 2.5 seconds. If the ad is not ready, the Analytics screen renders immediately without blocking or freezing.

---

## 6. Dashboard Screen Implementation

- **Placement:** `dashboard`.
- **Format:** Contextual travel deal card (`TravelAffiliateCard compact`).
- **Positioning:** Placed below `MoneyOverviewWidget` and above `Expeditions Carousel`.
- **Subtle Design:** Uses a 60px compact glass card with clean typography, partner badges, and 4-hour dismissibility. Does not dominate KPI cards, balance chips, or quick actions.

---

## 7. TravelPaid / Affiliate Deals

- **Link Validation:** Replaced expired Travelpayouts program redirects (`tp.media/r?marker=...&p=1543`) with direct Booking.com and Skyscanner search URLs, eliminating the HTTP 404 "promo not found" error.
- **Close ("X") Safety:** Decoupled close button into an independent overlay with `pointerEvents="box-none"`, `e.stopPropagation()`, and `try/catch` protection so tapping close cannot crash the app.
- **Cooldown Storage:** Changed permanent boolean storage into a 4-hour cooldown timestamp (`storage.setNumber(key, Date.now())`), allowing ads to reappearing cleanly after cooldown expiry.

---

## 8. Frequency & Session Control

- **Global Interstitial Cooldown:** 8 minutes in production, 20 seconds in development.
- **Placement Cooldown:** 8 minutes for Analytics, 5 minutes for Post-Trip-Creation.
- **Session Cap:** Strict maximum of **3 interstitials per user session**.

---

## 9. Privacy & Consent

- Non-personalized ads (`requestNonPersonalizedAdsOnly: true`) enabled for all requests.
- Google User Messaging Platform (UMP) consent check initialized asynchronously via `gatherConsentIfRequired()`.

---

## 10. Platform Differences

- **Android / iOS:** Native AdMob banner, interstitial, and rewarded ad rendering with test fallbacks.
- **Web:** Native AdMob modules safely mocked via `admob.service.web.ts` and `AdMobBanner.web.tsx`, falling back seamlessly to `TravelAffiliateCard` without crashing.

---

## 11. Files Changed

1. `src/services/ads/adConfig.ts` — Centralized `ADS_CONFIG`, verified test unit IDs, placement registry.
2. `src/services/ads/adEligibilityService.ts` — Central eligibility engine (`canShowAd`, `resolveUserType`).
3. `src/services/ads/adDiagnostics.ts` — Structured developer `[ADS]` logging and lifecycle tracking.
4. `src/services/ads/admob.service.ts` — Async initialization singleton (`ensureAdMobInitialized`), race condition prevention.
5. `src/services/ads/admob.service.web.ts` — Web parity exports.
6. `src/hooks/useAds.ts` — Connected to eligibility service and safe user type resolution.
7. `src/hooks/useAdPlacement.ts` — Screen lifecycle management with frequency protection.
8. `src/components/ads/AdMobBanner.tsx` — Adaptive banner with lifecycle logging and affiliate fallback.
9. `src/components/ads/TravelAffiliateCard.tsx` — 4-hour cooldown timestamp, touch safety, direct search URLs.
10. `src/app/(app)/analytics.tsx` — Dedicated banner placement IDs and interstitial trigger.
11. `src/app/(app)/(tabs)/home.tsx` — Grid uses `SponsoredTripCard` instead of adaptive AdMob banner.
12. `src/app/(app)/(tabs)/expenses.tsx` — Grid uses `SponsoredExpenseRow` instead of adaptive AdMob banner.
13. `src/utils/affiliateLinks.ts` — Clean Booking.com and Skyscanner search URLs.
14. `scripts/test-ad-monetization-suite.js` — Automated verification suite for ad pipeline.
15. `docs/ADS_RUNTIME_DIAGNOSTICS.md` — Diagnostics and architecture guide.
16. `docs/ADS_IMPLEMENTATION_STATUS.md` — Implementation inventory table.
17. `docs/ADS_PRODUCTION_FIX_REPORT.md` — Production bug report and root cause analysis.

---

## 12. Runtime Verification Results

- **TypeScript Compiler (`tsc --noEmit`):** **0 errors (Strict Mode)**
- **Ad Monetization Suite (`test-ad-monetization-suite.js`):** **7/7 PASS (100%)**
- **Critical P0 & P1 Verification (`test-critical-p0-p1-fixes.js`):** **6/6 PASS (100%)**
- **Production Offline Suite (`test-production-offline-suite.js`):** **16/16 PASS (100%)**
- **Real Offline Acceptance Suite (`real-offline-acceptance-test.js`):** **7/7 PASS (100%)**

---

## 13. Remaining Limitations & Recommendations

1. **Google AdMob Production Approval:** Before switching from test IDs to production IDs, the AdMob app must be linked in the Google AdMob console and pass app-ads.txt review.
2. **Custom Native Build:** Any changes to `app.json` AdMob App IDs require generating a new APK via `eas build --platform android` or `npx expo run:android`.
