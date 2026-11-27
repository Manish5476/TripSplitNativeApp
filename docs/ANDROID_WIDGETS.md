# TripSplit Android Native Home-Screen Widgets

## 1. Architecture Overview

TripSplit implements **true native Android Home-Screen Widgets** using Android's `AppWidgetProvider` architecture and `RemoteViews`.

Widgets do not invoke the heavy JavaScript / React Native runtime; instead, they operate with maximum performance and minimal battery overhead by:

1. Reading serialized local snapshot data from Android `SharedPreferences` (`TripSplitWidgetPrefs`).
2. Rendering natively via compiled Android XML layouts in `res/layout/`.
3. Broadcasting updates whenever local expenses, trips, or settlements change.
4. Launching the application directly into target screens via `wakeru://` deep links.

```
┌────────────────────────────────────────────────────────────┐
│                    React Native Codebase                   │
│   • Local SQLite / Repositories update local entities      │
│   • widgetService.updateAllWidgets()                       │
└──────────────────────────────┬─────────────────────────────┘
                               │
               Native Bridge (TripSplitWidgetModule)
                               │
                               ▼
┌────────────────────────────────────────────────────────────┐
│              TripSplitWidgetDataManager (Kotlin)           │
│   • Writes JSON payload to Android SharedPreferences       │
│   • Broadcasts AppWidgetManager.ACTION_APPWIDGET_UPDATE   │
└──────────────┬───────────────────────────────▲─────────────┘
               │                               │
       Renders RemoteViews              Deep Link Intents
               │                         (wakeru://)
               ▼                               │
┌────────────────────────────────────────────────────────────┐
│                 Android Home-Screen Widgets                │
│                                                            │
│   [Quick Add Expense]      [Trip Summary]     [Balances]   │
│   • "+ Add Expense" button • Total spent      • Total owed │
│   • Active trip badge      • Your share       • Top debtors│
│   • Instant deep link      • % budget used    • Deep link  │
└────────────────────────────────────────────────────────────┘
```

---

## 2. Widgets Implemented

### 1. Quick Add Expense Widget

- **Provider**: `com.wakeru.tripsplit.widget.QuickAddExpenseWidgetProvider`
- **Layout**: `android/app/src/main/res/layout/widget_quick_add_expense.xml`
- **Metadata**: `android/app/src/main/res/xml/widget_quick_add_expense_info.xml`
- **Dimensions**: 2x2 cells (`minWidth="140dp"`, `minHeight="110dp"`)
- **Action**: Tapping the widget or "+ Add Expense" button fires `wakeru://trips/active/add-expense`, opening the expense creation form with the active trip pre-selected.

### 2. Trip Summary Widget

- **Provider**: `com.wakeru.tripsplit.widget.TripSummaryWidgetProvider`
- **Layout**: `android/app/src/main/res/layout/widget_trip_summary.xml`
- **Metadata**: `android/app/src/main/res/xml/widget_trip_summary_info.xml`
- **Dimensions**: 4x2 cells (`minWidth="250dp"`, `minHeight="110dp"`)
- **Displays**:
  - Active trip destination/name
  - Total spent vs budget
  - Progress bar
  - Active currency code
  - Days remaining indicator
- **Action**: Deep links directly to `wakeru://trips/{tripId}`.

### 3. Balances Widget ("Who owes me?")

- **Provider**: `com.wakeru.tripsplit.widget.BalancesWidgetProvider`
- **Layout**: `android/app/src/main/res/layout/widget_balances.xml`
- **Metadata**: `android/app/src/main/res/xml/widget_balances_info.xml`
- **Dimensions**: 2x2 cells (`minWidth="140dp"`, `minHeight="110dp"`)
- **Displays**:
  - Total money owed to the user across active trips
  - Top 3 debtors with formatted amounts
- **Action**: Deep links to `wakeru://(app)/(tabs)/splits`.

---

## 3. SharedPreferences Data Schema

The bridge writes a serialized JSON string to `TripSplitWidgetPrefs` under the key `widget_data_json`:

```json
{
  "activeTrip": {
    "id": "trip-uuid-1234",
    "title": "Goa Trip 2026",
    "currency": "₹",
    "spent": "₹14,500",
    "budget": "₹35,000",
    "percent": 41,
    "userShare": "₹3,625",
    "memberCount": 5
  },
  "balances": {
    "totalOwed": "₹3,400",
    "topDebtors": [
      { "name": "Rahul", "amount": "₹1,800" },
      { "name": "Sneha", "amount": "₹1,600" }
    ]
  },
  "updatedAt": "2026-09-17T12:00:00.000Z"
}
```

---

## 4. Native Bridge Interface (`TripSplitWidgetModule`)

Exported to React Native via `TripSplitWidgetPackage`:

- `TripSplitWidgetModule.updateWidgetData(jsonString: string): Promise<boolean>`
- `TripSplitWidgetModule.reloadAllWidgets(): Promise<boolean>`
- `TripSplitWidgetModule.clearWidgetData(): Promise<boolean>` (called on user logout)

---

## 5. Building & Adding Widgets on Android

1. Run the native Android build:
   ```bash
   npx expo run:android
   ```
2. On your Android home-screen, long-press empty wallpaper area.
3. Tap **Widgets** and scroll to **TripSplit / Wakeru**.
4. Drag **Quick Add Expense**, **Trip Summary**, or **Who Owes Me?** onto your home screen.
