# 🚀 Wakeru Local & TripSplit Product Roadmap & Arrival Concierge Specification

**Document Version**: 1.0  
**Status**: In Progress  
**Authors**: Antigravity & User (Co-Creators)  
**Target Environments**: Mobile (`TripSplitNative`), Backend (`wakeru`), Web (`wakeru-web`)

---

## 📌 Pinned Feature Ideas (Backlog)

As agreed during strategic product alignment, the following 4 flagship ideas are officially pinned to the product roadmap:

### 1. 🗳️ Collaborative Group Voting / "Trip Poll" on Discovered Places

- **Problem**: When one group member finds an exciting local stay, restaurant, or activity, sharing via external messaging leads to disjointed feedback and lost suggestions.
- **Solution**: Add a **"Pitch to Trip Crew"** action on every vendor card and map preview. This creates an interactive in-trip card where group members vote (👍 Yes / 🤔 Maybe / 👎 Skip). Once a quorum agrees, a 1-tap action converts the pitch directly into a booking request or pinned stop activity.
- **Status**: 📌 Pinned for Phase 2.

### 2. ⚡ Dynamic Group Discount Tiers ("Group Perks")

- **Problem**: Local vendors desire group bookings to fill capacity, while travel groups desire lower per-person rates.
- **Solution**: Allow vendors to configure automatic group discount tiers in the Vendor Portal (e.g., 4+ travelers = 10% off; 8+ travelers = 15% off). The mobile app automatically checks current active trip member count and displays verified discount badges.
- **Status**: 📌 Pinned for Phase 2.

### 3. 💬 Lightweight In-App "Ask the Host" Messaging

- **Problem**: Travelers have quick inquiries regarding amenities, early check-in, or logistics prior to booking.
- **Solution**: In-app bidirectional messaging between traveler and vendor attached to the booking reference, backed by WebSocket / Push notifications, with automated status updates.
- **Status**: 📌 Pinned for Phase 3.

### 4. 🗺️ Offline "Show the Driver" Regional Script Card

- **Problem**: Travelers visiting remote areas or non-English speaking regions struggle to communicate destinations to cab or auto drivers.
- **Solution**: A full-screen high-contrast modal presenting the venue name, landmark, and host contact in large typography in the local regional script (Kannada, Malayalam, Hindi, Marathi, etc.) with 100% offline persistence.
- **Status**: 📌 Pinned for Phase 3.

---

## 🌟 Primary Focus: Feature #3 — In-Pocket "Welcome to Stop" Concierge

### 1. Concept & Vision

When travelers physically arrive at a trip stop (within 5 km of its coordinates), TripSplit automatically detects arrival and transitions into active concierge mode. Instead of requiring the traveler to search through tabs, the app proactively surfaces:

1. **Confirmed Stays & Check-In Passes**: Direct link to the digital voucher for easy check-in.
2. **Top-Rated Nearby Dining & Essentials**: Immediate recommendations within 2 km of the arrival point.
3. **Turn-by-Turn GPS Navigation**: Direct native route launching.
4. **Local Alert / Push Notification**: Optional welcoming push notification on arrival.

```
       Traveler Arrives at Stop (≤ 5km)
                     │
                     ▼
       ┌───────────────────────────┐
       │ Geo-Proximity Trigger     │
       │ (Haversine Distance Calc) │
       └─────────────┬─────────────┘
                     │
         ┌───────────┴───────────┐
         ▼                       ▼
┌──────────────────┐   ┌──────────────────────────┐
│ Push / In-App    │   │ "Welcome to Stop"        │
│ Notification     │   │ Concierge Glass Banner   │
│ ("Welcome to     │   │ - Check-In Pass Shortcut │
│  Manali! 🏔️")    │   │ - Top 3 Nearby Dining    │
└──────────────────┘   │ - 1-Tap Directions       │
                       └──────────────────────────┘
```

---

### 2. Technical Architecture

#### A. Geo-Proximity Hook: `useArrivalConcierge.ts`

- Queries user device location using `expo-location` (with graceful fallback to last known / active coordinates).
- Iterates over active trip stops with valid coordinates (`lat`, `lng`).
- Computes Haversine distance:
  $$d = 2r \arcsin \left( \sqrt{\sin^2\left(\frac{\Delta \phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right)} \right)$$
- Detects when $d \le 5\text{ km}$.
- Tracks arrival state in `MMKVStorage` (`concierge_dismissed_${tripId}_${stopId}`) to prevent repetitive notifications during the same visit.

#### B. UI Component: `ArrivalConciergeCard.tsx`

- Glassmorphism banner rendered at the top of the Trip Details page (`trips/[id].tsx`) and Explore tab.
- Highlights confirmed reservations at that stop, venue phone numbers, directions, and top local dining/rental spots.
- Dismiss action ("I'm Settled") stores suppression flag in MMKV.

#### C. Notification Integration: Local Notifee Alert

- Uses `@notifee/react-native` to display a notification:
  - Title: `Welcome to [Stop Name]! 🏔️`
  - Body: `Tap to open your check-in voucher and discover top-rated food & rentals nearby.`
