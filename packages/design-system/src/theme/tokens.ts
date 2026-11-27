import { Platform, TextStyle, ViewStyle } from 'react-native';

/**
 * 4pt spacing grid: 4, 8, 12, 16, 20, 24, 32, 40
 */
export const spacingGrid = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
} as const;

export const layout = {
  screenPadding: 20,
  minTouchTarget: 44,
  primaryButtonHeight: 52,
  cardPadding: 16,
  cardPaddingLg: 20,
} as const;

export const radius = {
  card: 20,
  button: 14,
  input: 14,
  chip: 9999,
  avatar: 9999,
  sheet: 24,
} as const;

export const fontFamily = {
  sans: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  })!,
  sansMedium: Platform.select({
    ios: 'System',
    android: 'sans-serif-medium',
    default: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  })!,
} as const;

export const typeScale: Record<
  'display' | 'title' | 'heading' | 'body' | 'caption' | 'micro',
  TextStyle
> = {
  display: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700',
    letterSpacing: -0.7,
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  heading: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400',
    letterSpacing: 0,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
    letterSpacing: 0,
  },
  micro: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
};

export const tabularNumbersStyle: TextStyle = {
  fontVariant: ['tabular-nums'],
  fontWeight: '700',
};

/**
 * Dark mode uses zero shadows.
 * Light mode uses at most one very subtle shadow (opacity <= 0.06).
 */
export const elevation = {
  dark: {
    none: {} as ViewStyle,
    card: {} as ViewStyle,
    fab: {
      shadowColor: '#00E0A1',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.16,
      shadowRadius: 12,
      elevation: 4,
    } as ViewStyle,
  },
  light: {
    none: {} as ViewStyle,
    card: {
      shadowColor: '#0A0A0B',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 1,
    } as ViewStyle,
    fab: {
      shadowColor: '#0A0A0B',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 10,
      elevation: 2,
    } as ViewStyle,
  },
} as const;

export const motion = {
  durationFast: 150,
  durationNormal: 220,
  durationSheet: 280,
  pressScale: 0.98,
} as const;
