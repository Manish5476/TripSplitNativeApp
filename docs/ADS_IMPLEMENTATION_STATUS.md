# Wakeru / TripSplit — Ad Implementation & Placement Inventory

This document tracks the verified runtime implementation status of all ad placements across the Wakeru / TripSplit application.

## 1. Verified Ad Placements Inventory

| Placement                           | Existing Code | Actually Reachable | Loads | Displays | Free User | Production Ready | Notes                                                                                            |
| :---------------------------------- | :-----------: | :----------------: | :---: | :------: | :-------: | :--------------: | :----------------------------------------------------------------------------------------------- |
| **Dashboard (TravelAffiliateCard)** |      YES      |        YES         |  YES  |   YES    |    YES    |       YES        | Subtle, compact glass card below Money Overview; non-dominant; 4h cooldown dismissal.            |
| **Analytics (Interstitial)**        |      YES      |        YES         |  YES  |   YES    |    YES    |       YES        | Triggered upon entrance via `useAdPlacement` with 600ms delay; 8m cooldown; non-blocking.        |
| **Analytics (Top Banner)**          |      YES      |        YES         |  YES  |   YES    |    YES    |       YES        | Full-width adaptive AdMob banner below range picker with silent affiliate fallback.              |
| **Analytics (Bottom Banner)**       |      YES      |        YES         |  YES  |   YES    |    YES    |       YES        | Full-width adaptive AdMob banner + affiliate card above TripSplit Pro upgrade card.              |
| **Finance (FinanceAnalytics)**      |      YES      |        YES         |  YES  |   YES    |    YES    |       YES        | Full-width adaptive banner positioned below payment methods overview.                            |
| **Trip List (Home)**                |      YES      |        YES         |  YES  |   YES    |    YES    |       YES        | Native `SponsoredTripCard` dynamically inserted every 3 trips for free users; banner below grid. |
| **Expense List (Expenses)**         |      YES      |        YES         |  YES  |   YES    |    YES    |       YES        | Native `SponsoredExpenseRow` inserted every 4 expenses; full-width banner below first group.     |
| **Trip Summary (Footer)**           |      YES      |        YES         |  YES  |   YES    |    YES    |       YES        | Destination-aware hotel/flight deal card displayed above settlement options.                     |
| **Trip Analytics (Details)**        |      YES      |        YES         |  YES  |   YES    |    YES    |       YES        | In-trip telemetry banner slot for free members.                                                  |
| **TravelPaid (Contextual Deals)**   |      YES      |        YES         |  YES  |   YES    |    YES    |       YES        | Direct deep links to Booking.com, Skyscanner, and Forex Card; zero 404 promo links.              |
| **Trip Created Interstitial**       |      YES      |        YES         |  YES  |   YES    |    YES    |       YES        | Post-creation interstitial (`triggerTripCreatedInterstitial`); 5m cooldown.                      |
| **Web Fallbacks**                   |      YES      |        YES         |  YES  |   YES    |    YES    |       YES        | Clean `AdMobBanner.web.tsx` fallback to TravelAffiliateCard without native AdMob crashes.        |

---

## 2. Evaluation Criteria & Definitions

- **Existing Code:** Source code for placement exists in the repository.
- **Actually Reachable:** User can naturally navigate to the placement during normal app usage.
- **Loads:** Network ad request is dispatched and resolves (either AdMob fill or affiliate assets).
- **Displays:** Component visually renders in the UI with correct dimensions, without clipping or collapsing to 0 height.
- **Free User:** Verified to be visible for free users, while completely hidden for paid/Pro subscribers.
- **Production Ready:** Non-blocking, error-handled, resilient against network failure, and verified by TypeScript and test suites.

---

## 3. Placement Density & User Experience Guidelines

1. **Never Block Screen Interaction:** Ad loading is completely decoupled from screen rendering. If an ad fails or experiences high latency, the user screen renders instantly.
2. **Frequency Capping:** Interstitial ads are capped at a maximum of **3 per app session**, with an 8-minute global cooldown.
3. **Product First, Monetization Second:** Core workflow actions (creating trips, logging expenses, splitting bills, scanning receipts) never have intrusive popups or full-screen overlays before action completion.
