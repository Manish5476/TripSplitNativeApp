# App Architecture & UI State Report: TripSplit

This report provides a comprehensive analysis of the TripSplit application's architecture, design system, and UI state. It is intended to be used by an external AI to generate a high-converting landing page that aligns with the app's existing technical and visual DNA.

## 1. TECH STACK & LIBRARIES

**Frontend:**

- **Framework:** React Native with Expo
- **UI Libraries:**
  - **Core:** React Native components
  - **Navigation:** Expo Router
  - **Styling:** Custom styling solution (see Design System section)
  - **Gestures:** `react-native-gesture-handler`
  - **Maps:** `react-native-maps`
  - **Charts:** `react-native-chart-kit`
  - **SVG:** `react-native-svg`
- **State Management:**
  - **Global:** Zustand
  - **Data Fetching/Caching:** TanStack Query (`@tanstack/react-query`)
- **Utilities:**
  - `date-fns` for date manipulation
  - `axios` for HTTP requests
  - `react-native-mmkv` for storage

**Backend & Database:**

- **Backend as a Service (BaaS):** Firebase
  - **Authentication:** Firebase Authentication (with Google Sign-In)
  - **Database:** While not explicitly stated, the use of Firebase and the data models suggest the use of **Firestore** as the primary database.
  - **Cloud Functions:** Likely used for backend logic such as calculating settlements and sending notifications (inferred).

## 2. DESIGN SYSTEM & STYLING

The application utilizes a sophisticated, custom-built design system defined in `src/theme/index.ts`.

### Color Palette

The color system is based on a neutral palette with a single decorative accent color (gold). It supports both light and dark modes.

- **Primary (Light/Dark):**
  - Light: `palette.neutral[900]` (#121214) / `palette.neutral[100]` (#F2F2F3)
- **Accent (Gold):**
  - `palette.gold[500]` (#B8891F)
- **Semantic Colors:**
  - **Success:** `palette.green[500]` (#3F8F6A)
  - **Warning:** `palette.amber[500]` (#B8891F)
  - **Danger:** `palette.rose[500]` (#B4453A)
  - **Info:** `palette.cyan[500]` (#4A6FA5)

### Typography

- **Font Family:** `System` (sans-serif) and `SpaceMono` (monospace)
- **Font Sizes:** A comprehensive scale from `xs` (12px) to `8xl` (96px).
- **Font Weights:** `normal` (400) to `black` (900).

### "Pure White Glassmorphism" Theme

The "glassmorphism" effect is a core part of the app's visual identity. It is implemented using the `expo-blur` library and custom styles.

**Light Mode Glass:**

- **Background:** `rgba(255, 255, 255, 0.20)`
- **Blur:** `40`
- **Borders:** Asymmetric white borders with varying opacity to create a subtle lighting effect.
  - `borderTopColor: 'rgba(255, 255, 255, 0.4)'`
  - `borderLeftColor: 'rgba(255, 255, 255, 0.3)'`
- **Shadow:** `shadowColor: 'rgba(9, 9, 11, 0.1)'`

**Dark Mode Glass:**

- **Background:** `rgba(30, 30, 34, 0.45)`
- **Blur:** `40`
- **Borders:** Similar to light mode, but with white borders on a dark background.
  - `borderTopColor: 'rgba(255, 255, 255, 0.18)'`
  - `borderLeftColor: 'rgba(255, 255, 255, 0.14)'`
- **Shadow:** `shadowColor: 'rgba(0, 0, 0, 0.5)'`

## 3. DATABASE SCHEMA & DATA MODELS

### `User`

- `_id`: string
- `firebaseUid`: string
- `email`: string
- `displayName`: string
- `photoURL`: string
- `preferences`: `IUserPreferences` (includes theme, currency, notifications)
- `bankingDetails`: `IBankingDetails` (UPI, bank account)
- `stats`: `IUserStats` (total expenses, settled, pending)

### `Trip`

- `_id`: string
- `title`: string
- `description`: string
- `coverImage`: string
- `startDate`: string
- `endDate`: string
- `status`: 'planning' | 'active' | 'completed' | 'archived'
- `baseCurrency`: string
- `members`: `ITripMember[]`
- `stops`: `IStop[]`

### `Stop`

- `_id`: string
- `name`: string
- `location`: { lat, lng, formattedAddress }
- `currency`: string
- `budget`: number
- `totalSpentLocal`: number
- `totalSpentBase`: number

### `Expense`

- `_id`: string
- `tripId`: string
- `stopId`: string (Links expense to a geographical stop)
- `title`: string
- `category`: 'food' | 'stay' | 'transport' | etc.
- `amountLocal`: number
- `amountBase`: number
- `localCurrency`: string
- `baseCurrency`: string
- `paidBy`: string (userId)
- `splitMethod`: 'equal' | 'percentage' | 'exact' | etc.
- `splits`: `ISplit[]`

### `Settlement`

- `_id`: string
- `tripId`: string
- `transactions`: `ISettlementTransaction[]` (from, to, amount)
- `totalTransactions`: number
- `isStale`: boolean (indicates if new expenses have been added since calculation)

## 4. CORE FEATURES & UI COMPONENTS

### Main Screens & Tabs

- **Dashboard:** The main landing screen, providing a high-level overview of the user's financial state.
- **Trips:** A list of all trips (active, completed, etc.).
- **Expenses:** A detailed log of all expenses across all trips.
- **Friends:** Management of friends and social connections.
- **Profile:** User profile and settings.

### Key UI Widgets

- **BalanceSummary:** A prominent card on the dashboard displaying the user's net balance (total owed vs. total lent).
- **TripCardHorizontal:** A horizontally scrolling card for active trips, showing key details and a progress bar.
- **ExpenseRow:** A list item for recent expenses, showing the category, title, amount, and who paid.
- **CategoryBreakdown:** A visual breakdown of spending by category, using progress bars.
- **PendingActions:** An alert card that prompts the user to take action on pending settlements or other items.
- **GlassCard:** The foundational component for the glassmorphism UI, used for all major cards and containers.

## 5. CALCULATION LOGIC & KNOWN ISSUES

### Calculation Logic

- **Expense Splitting:** The `Expense` model supports multiple split methods (`equal`, `percentage`, `exact`, `shares`, `personal`). The splitting logic is likely handled on the client-side when an expense is created or edited, and then stored in the `splits` array.
- **Settlements:** The settlement logic appears to calculate the minimum number of transactions required to settle all debts within a trip. This is a classic graph theory problem (the "settlement problem"), and it is likely implemented in a cloud function that is triggered when a settlement is requested.

### Known & Potential Issues

- **`NaN` or 0 Totals:** The user mentioned that some totals might be rendering as 'NaN' or 0. A review of the `dashboard.tsx` file shows that the `AmountDisplay` component is used to display monetary values. The data for this component comes from the `useDashboard` hook. The issue is likely to be in the data processing within this hook, or in the data aggregation on the backend. For example, if an expense is recorded with an invalid `amountLocal` or `exchangeRateUsed`, it could result in `NaN` values propagating through the calculations.
- **State Synchronization:** The use of both Zustand and TanStack Query can sometimes lead to synchronization issues if not managed carefully. For example, if a trip is updated via a mutation, the global Zustand store might not be updated correctly, leading to stale data being displayed in some components. The `isStale` flag in the `Settlement` model is a good indication that the developers are aware of this and are taking steps to mitigate it.

This report should provide a solid foundation for an AI to understand the technical and design details of the TripSplit app and generate a landing page that is consistent with the app's brand and user experience.
