# Planning-Time Destination Map Pin & Pre-Trip Vendor Suggestions Report

**System**: Wakeru Local & TripSplit Native  
**Date**: October 14, 2026  
**Status**: Production-Ready & Committed (`e6f692c` Mobile, `01475da` Backend)

---

## 1. Executive Summary & Problem Solved

### The Real-World Planning Challenge

When travelers plan trips, they almost always do so from their **home couches or offices** (e.g. in Delhi, Mumbai, London, or New York).

- If the application queries device GPS during trip planning, it queries businesses near the user's living room — **not** near their vacation destination (e.g. North Goa, Vagator, Manali, Paris, Kyoto).
- By the time travelers arrive at the destination, they have either missed out on advance reservations or had to research vendors on third-party disconnected sites.

### The Solution Delivered

1. **Interactive Destination Map Pointer & Autocomplete**:
   - During **Trip Creation** (`create-trip.tsx`), users can search their destination city/region or drop an exact pin on an interactive map (`LeafletMap`).
   - During **Stop Creation** (`add-stop.tsx`), users can pin exact itinerary stops (e.g. "Day 2 - Anjuna Beach").
2. **Pre-Trip Verified Vendor Suggestions (`LocationVendorSuggestions`)**:
   - As soon as the destination or stop pin is dropped, the app immediately queries verified local businesses within a 15 km radius of those coordinates.
   - Travelers can browse, compare, view storefronts, and see starting rates **beforehand** while sitting at home planning their itinerary.
3. **Seamless Itinerary & Stop Persistence**:
   - The selected coordinates (`latitude`, `longitude`, `address`, `city`, `countryCode`) are persisted directly into `initialStop.location` and trip stops.
   - When the trip details page opens, the **Local / Explore Tab** is already focused on the vacation destination coordinates without requiring device GPS at the destination.
4. **Enhanced Booking Request Flow**:
   - `BookingRequestModal.tsx` upgraded with an interactive date picker (`DateTimePicker`) to streamline booking requests for discovered vendors.

---

## 2. Architecture & Data Flow

```mermaid
flowchart TD
    subgraph Traveler At Home
        A["Traveler in Living Room (Home GPS)"] --> B["Opens Create Trip / Add Stop"]
        B --> C{"Choose Location Input"}
        C -->|"City / Landmark Search"| D["locationApi.searchLocations()"]
        C -->|"Drop Pin on Map"| E["LeafletMap Modal Pin Dropper"]
    end

    subgraph Destination Coordinate Resolution
        D --> F["Lat / Lng & Geocoded Place Data"]
        E --> G["locationApi.getLocationInfo(lat, lng)"]
        G --> F
    end

    subgraph Pre-Trip Vendor Discovery
        F --> H["useNearbyBusinesses(lat, lng, 15)"]
        H --> I["LocationVendorSuggestions Deck"]
        I --> J["Horizontal Cards (Stays, Food, Rentals, Activities)"]
        J --> K["1-Tap Storefront / Add to Notes"]
    end

    subgraph Backend & Itinerary Persistence
        F --> L["initialStop.location { lat, lng, formattedAddress }"]
        L --> M["MongoDB / PostgreSQL Stop Schema"]
        M --> N["Trip Details -> Local / Explore Tab Locks onto Destination Pin"]
    end
```

---

## 3. Key Components Implemented

### 1. `LocationVendorSuggestions.tsx`

- **Location**: [`apps/mobile/src/components/local/LocationVendorSuggestions.tsx`](file:///d:/Split/New/TripSplitNative/apps/mobile/src/components/local/LocationVendorSuggestions.tsx)
- **Role**: Reusable planning-time vendor discovery carousel.
- **Features**:
  - Reactively executes `useNearbyBusinesses(latitude, longitude, radiusKm)`.
  - Displays dynamic header: `📍 Verified Spots Near [Destination]` with real-time count badge.
  - Graceful shimmer loader and empty state with tips to expand search in the Explore tab.
  - Horizontal cards displaying thumbnail, category pill (`STAY`, `DINING`, `RENTAL`, `ACTIVITY`), rating, distance from pin (`1.4 km away`), and starting price.
  - Quick action: "View Storefront" navigating to [`explore/business/[id]`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/explore/business/[id].tsx>).
  - Quick action: Optional `onAddToNotes` callback that appends the business name and address directly into the stop notes.

### 2. Destination Pinning in `create-trip.tsx`

- **Location**: [`apps/mobile/src/app/(app)/create-trip.tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/create-trip.tsx>)
- **Role**: Step 2 (Details) vacation destination pin picker.
- **Features**:
  - **Card 1.5: Vacation Destination & Pin**:
    - Autocomplete search input (`locationApi.searchLocations`) with debouncing and suggestion dropdown.
    - "Drop Exact Pin on Map" button launching full-screen `LeafletMap` modal.
    - Interactive tap-to-pin with automatic reverse-geocoding of city, state, country, and currency.
    - Embedded `<LocationVendorSuggestions>` displaying local verified spots near the pinned destination.
  - **Step 4: Review**: Displays `Destination Pin: 📍 [Name] ([lat], [lng])`.
  - **`handleCreate` Integration**: Injects resolved coordinates into `initialStop.location: { lat, lng, formattedAddress }`.

### 3. Stop Pin Suggestions in `add-stop.tsx`

- **Location**: [`apps/mobile/src/app/(app)/trips/[id]/add-stop.tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/trips/[id]/add-stop.tsx>)
- **Role**: Stop creation with live vendor recommendations.
- **Features**:
  - Embedded `<LocationVendorSuggestions>` directly below the Map Location button in Card 1.
  - `onAddToNotes` handler that appends selected vendor details (`• Business Name (Category) - Address`) to the stop itinerary notes.

### 4. Interactive Date Picker in `BookingRequestModal.tsx`

- **Location**: [`apps/mobile/src/components/local/BookingRequestModal.tsx`](file:///d:/Split/New/TripSplitNative/apps/mobile/src/components/local/BookingRequestModal.tsx)
- **Role**: Replaced raw string text input with native date picker (`DateTimePicker`) and formatted date display (`📅 Thursday, Oct 24, 2026`).

### 5. Backend Schema Flexibility

- **Location**: [`d:\Split\wakeru\src\modules\trips\infrastructure\persistence\stop.schema.ts`](file:///d:/Split/wakeru/src/modules/trips/infrastructure/persistence/stop.schema.ts) & [`trip.validators.ts`](file:///d:/Split/wakeru/src/modules/trips/presentation/validators/trip.validators.ts)
- **Role**: Made `formattedAddress` optional in `createStopSchema`, `updateStopSchema`, and `IStop` interface so coordinate-only map pins validate and persist smoothly without requiring pre-formatted street strings.

---

## 4. Verification & Commit Log

| Repository                   | Commit    | Message                                                                          | Verification Status                               |
| ---------------------------- | --------- | -------------------------------------------------------------------------------- | ------------------------------------------------- |
| **wakeru (Backend)**         | `01475da` | `fix(trips): make formattedAddress optional in stop location schema`             | `npx tsc --noEmit` & `npm run build` exited **0** |
| **TripSplitNative (Mobile)** | `e6f692c` | `feat(explore): planning-time map pin destination picker and vendor suggestions` | Prettier formatted, `tsc --noEmit` exited **0**   |

Both repositories have clean working trees and strict TypeScript compliance.
