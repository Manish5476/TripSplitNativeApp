# Wakeru / TripSplit — Ad System Runtime Diagnostics & Architecture Guide

## 1. Overview & SDK Stack

TripSplit / Wakeru utilizes a dual-engine ad monetization architecture designed to support both native mobile platforms (Android APK & iOS) and web environments:

| Channel                     | Platform                | Technology                       | Primary Package                            |
| :-------------------------- | :---------------------- | :------------------------------- | :----------------------------------------- |
| **Native Mobile Ads**       | Android / iOS           | Google Mobile Ads (AdMob)        | `react-native-google-mobile-ads` (^17.1.0) |
| **Contextual Travel Deals** | All (Android, iOS, Web) | Native GlassCard + Deep Links    | Booking.com, Skyscanner, Forex Cards       |
| **Web Ads**                 | Expo Web                | Google AdSense + Affiliate Slots | `adsense.service.ts` + `WebAdSlot.tsx`     |

---

## 2. Initialization Lifecycle & Race Condition Prevention

### 2.1 Centralized Singleton Pattern

The AdMob SDK is initialized exactly once at app launch inside `src/app/_layout.tsx` via `initializeAdMob()`.

```
App Start (_layout.tsx)
        │
        ▼
initializeAdMob() ───► isInitialized = false, creates initPromise
        │
        ├─► mobileAds().initialize()
        ├─► gatherConsentIfRequired() (Non-blocking UMP check)
        ├─► preloadInterstitial() (Caches first interstitial in memory)
        │
        ▼
isInitialized = true, initPromise = null
```

### 2.2 Eliminating Asynchronous Navigation Races

Previously, if a user immediately navigated to the `Analytics` tab within 500ms of app boot, `showInterstitialIfAllowed()` was invoked before `mobileAds().initialize()` completed. Because `interstitialInstance` was `null`, the request silently failed and was discarded.

**Resolution:**
`ensureAdMobInitialized(): Promise<boolean>` was introduced in `src/services/ads/admob.service.ts`. Any ad-triggering function (`showInterstitialIfAllowed`, `showRewardedAd`) awaits `ensureAdMobInitialized()`. If the SDK is already initialized, it resolves in `0ms`; if initialization is currently in flight, it awaits the singleton `initPromise`.

---

## 3. Free-User Eligibility & Hydration Safety

### 3.1 The Entitlement Hydration Trap

A common architectural failure in React/React-Native apps is that entitlement hooks (`useEntitlements`, `useQuery`) return `undefined` during the initial network hydration or cold start. If unhydrated state is checked with:

```ts
// BUGGY PATTERN
if (!entitlements || !entitlements.plan) return false;
```

the application mistakenly classifies a regular free user as "not eligible for ads", completely suppressing monetization.

### 3.2 Pure Resolution Logic (`resolveUserType`)

Implemented in `src/services/ads/adEligibilityService.ts`:

```ts
export function resolveUserType(user: any, entitlements: any): UserType {
  if (!user && !entitlements) {
    return 'anonymous';
  }

  // 1. Explicit paid roles on user profile
  if (user?.role === 'premium' || user?.role === 'business') {
    return 'paid';
  }

  // 2. Explicit paid flag or Pro plan on subscription entitlements
  if (
    entitlements?.isPaid === true ||
    entitlements?.plan?.key === 'pro' ||
    entitlements?.plan?.key === 'premium' ||
    entitlements?.features?.['no_ads'] === true
  ) {
    return 'paid';
  }

  // DEFAULT: Guaranteed Free User
  return 'free';
}
```

- **Hydration Invariant:** An unhydrated session (`user` loaded, `entitlements` undefined) defaults to `'free'`. The user will NEVER be treated as paid or ad-free without explicit cryptographic/backend confirmation.
- **Testing Safety:** Removed accidental `(!__DEV__ && user?.role === 'admin')` suppression so admin/test accounts can verify ads in release APK builds.

---

## 4. Central Ad Eligibility Service (`canShowAd`)

Every advertisement placement evaluates eligibility through `canShowAd({ user, entitlements, placement, platform, isDismissed, ignoreCooldown })`:

### Diagnostic Reason Codes

When an ad cannot be shown, the service returns a structured reason code:

- `NO_USER`: Required user session is absent.
- `PREMIUM_USER`: Active paid subscription, Pro plan, or premium role.
- `AD_DISABLED`: Global kill switch (`ADS_CONFIG.enabled = false`) or placement disabled.
- `PLATFORM_UNSUPPORTED`: Mobile-only ad format requested on web.
- `MISSING_AD_UNIT`: Ad unit ID is missing or malformed.
- `SDK_NOT_READY`: Google Mobile Ads SDK has not initialized.
- `COOLDOWN`: Session frequency cap or time interval cooldown active.
- `NOT_LOADED`: Ad is not in memory and in-flight load timed out.
- `CONSENT_REQUIRED`: UMP consent dialog required before request.
- `DISMISSED`: User dismissed recommendation within 4-hour cooldown.

---

## 5. Development Diagnostics Output (`[ADS]`)

Developers and QA can inspect ad behavior in terminal/logcat via structured diagnostic logs:

### 5.1 On Eligible Request

```
[ADS]
  placement = analytics
  userType = free
  eligible = true
  sdkReady = true
  adUnitConfigured = true
  requestStarted = true
```

### 5.2 On Ad Block / Cooldown

```
[ADS]
  placement = analytics
  userType = free
  eligible = false
  reason = placement_cooldown_active_420s_remaining
```

### 5.3 On Ad Load Failure

```
[ADS]
  placement = banner
  loaded = false
  errorCode = 3
  errorMessage = No ad config / No fill
```

---

## 6. Placement System & Frequency Management

Configured centrally in `src/services/ads/adConfig.ts` (`ADS_CONFIG.placements`):

| Placement ID       | Screen Route                  | Format            | Cooldown (Prod / Dev) | Session Cap   | Trigger                    |
| :----------------- | :---------------------------- | :---------------- | :-------------------- | :------------ | :------------------------- |
| `analytics`        | `/(app)/analytics`            | Interstitial      | 8 min / 15 sec        | 2 per session | Screen mount (600ms delay) |
| `dashboard`        | `/(app)/(tabs)/dashboard`     | Contextual Travel | 0 (Always eligible)   | Unlimited     | Feed scroll                |
| `finance`          | `FinanceAnalytics`            | Banner            | 0                     | Unlimited     | Tab view                   |
| `planner`          | `PlannerTab`                  | Contextual Travel | 0                     | Unlimited     | Itinerary footer           |
| `trip_summary`     | `/(app)/trips/[id]/summary`   | Contextual Travel | 0                     | Unlimited     | Summary footer             |
| `trip_details`     | `/(app)/trips/[id]/analytics` | Banner            | 0                     | Unlimited     | Screen view                |
| `post_trip_create` | `/(app)/create-trip`          | Interstitial      | 5 min / 10 sec        | 2 per session | Trip created success       |
| `notifications`    | `/(app)/(tabs)/notifications` | Native Card       | 0                     | Unlimited     | Feed item insertion        |
| `travelPaid`       | Contextual                    | Contextual Travel | 0                     | Unlimited     | Travel deal trigger        |

---

## 7. TravelPaid / Affiliate Link Integrity & Close Decoupling

### 7.1 "Promo Not Found" Fix

- **Original Cause:** Links routed through `https://tp.media/r?marker=577595&p=1543` or `p=4114`. When a Travelpayouts publisher account lacks active subscriptions to those specific merchant programs, `tp.media` renders an HTTP 404 landing page reading `"promo not found"`.
- **Fix Applied:** In `src/utils/affiliateLinks.ts`, `getHotelDealUrl()` points directly to clean Booking.com search queries (`https://www.booking.com/searchresults.html?ss=...&aid=...`) or Skyscanner direct search, ensuring HTTP 200/301 responses with 0% risk of "promo not found".

### 7.2 Close ("X") Button Crash Decoupling

- **Original Cause:** The close button was nested inside an `InteractiveWrapper` or had touch responder conflicts. Tapping close caused event bubbling, triggering both dismissal and external browser link opening, crashing the React Native touch responder system.
- **Fix Applied:** Close button rendered in an independent overlay container with `pointerEvents="box-none"`, wrapped with `e.stopPropagation()` and `try/catch`.
- **Dismissal Cooldown:** Instead of permanent disk boolean lockout (`storage.setBoolean(key, true)`), uses a 4-hour cooldown timestamp (`storage.setNumber(key, Date.now())`), automatically wiping legacy locks.

---

## 8. Web vs Native Mobile Behavior

1. **Native Android / iOS:**
   - Full Google AdMob banner (`BannerAd`) and interstitial (`InterstitialAd`) capabilities.
   - Non-personalized ad requests (`requestNonPersonalizedAdsOnly: true`) by default.
2. **Expo Web:**
   - Evaluates `Platform.OS === 'web'`.
   - `admob.service.web.ts` provides clean, non-crashing no-op implementations of AdMob methods.
   - `AdMobBanner.web.tsx` silently renders the `<TravelAffiliateCard compact />` component.
   - Optional Google AdSense script loading via `adsense.service.ts`.
