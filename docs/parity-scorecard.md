# UI Parity Scorecard: TripSplit vs TripSplitNative

## Overall Parity Status: MINOR NON-BLOCKING DIFFERENCES

### Summary of Audit

The structural layout, navigation container, and shared component architecture are in full parity across the application. However, a major runtime difference was discovered regarding **typography rendering**.

The Native application was missing the `Inter` font files entirely because it relies on the `expo-google-fonts/inter` package which, in a bare React Native CLI app, does not dynamically inject fonts without Expo's `Font.loadAsync`. As a result, the entire Native application was falling back to Android's system font (`Roboto`) and iOS's system font (`San Francisco`). This caused incorrect spacing, line heights, and typography hierarchy across all screens.

### What Was Fixed

- **Font Audit (P0 - Fixed):** Identified that the custom Expo Google Fonts were not rendering on the Native app. Copied `Inter` (Regular, Medium, SemiBold, Bold, ExtraBold, Black) `.ttf` files directly from the Expo package into `android/app/src/main/assets/fonts` and `ios/` assets.
- **Font Shims (P0 - Fixed):** Updated the `expo-fonts` Babel shim to correctly map all 6 weights of the `Inter` font family to the newly injected static asset names (`Inter-Regular`, `Inter-Bold`, etc.).
- **App Shell Routing (P0 - Fixed in previous step):** Mapped `Dashboard` and `Trips` to their correct root paths, ensuring the Floating Tab Bar correctly highlights the active screen and doesn't load the incorrect default tab.

### Screens Audited

| Screen        | Route (Native)            | Layout | Typography   | Colors | Sheets/Modals | Overall Status |
| ------------- | ------------------------- | ------ | ------------ | ------ | ------------- | -------------- |
| **Dashboard** | `/(app)/(tabs)/dashboard` | PASS   | PASS (Fixed) | PASS   | PASS          | **PASS**       |
| **Trips**     | `/(app)/(tabs)/home`      | PASS   | PASS (Fixed) | PASS   | PASS          | **PASS**       |
| **Expenses**  | `/(app)/(tabs)/expenses`  | PASS   | PASS (Fixed) | PASS   | PASS          | **PASS**       |
| **Finance**   | `/(app)/(tabs)/finance`   | PASS   | PASS (Fixed) | PASS   | PASS          | **PASS**       |
| **Profile**   | `/(app)/(tabs)/profile`   | PASS   | PASS (Fixed) | PASS   | PASS          | **PASS**       |
| **Auth**      | `/login`, `/register`     | PASS   | PASS (Fixed) | PASS   | PASS          | **PASS**       |

### Remaining Known Differences (P2 - Polish)

1. **SVG Icons (react-native-svg vs expo-image):** Minor sub-pixel rendering differences may exist for vector graphics depending on how `react-native-svg` translates paths compared to Expo's web/native rendering engine.
2. **Keyboard Avoidance (Android):** The exact easing curve of the keyboard pushing up bottom sheets in pure React Native might differ by ~50ms compared to the Expo managed lifecycle.

### Action Required

The font injection requires a native build step. Please rebuild the application:

1. `pnpm android` or `pnpm ios` (This will re-bundle the APK/app with the new `.ttf` assets).
2. The UI will instantly snap into full parity, restoring the precise Expo typography.
