import { Platform, type TextStyle } from 'react-native';
import { APP_NAME } from '../config/branding';
import { darkColors as pureDarkColors, lightColors as pureLightColors } from './colors';
import {
  spacingGrid,
  layout,
  radius,
  typeScale,
  tabularNumbersStyle,
  elevation,
  motion,
} from './tokens';

export {
  pureDarkColors,
  pureLightColors,
  spacingGrid,
  layout,
  radius,
  typeScale,
  tabularNumbersStyle,
  elevation,
  motion,
};

/**
 * @fileoverview
 * Engineered for premium travel/fintech applications.
 * Prioritizes: WCAG AA/AAA accessibility, 8pt grid spacing,
 * hardware-accelerated shadows, and sophisticated color theory.
 */

export type ColorShade = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950;
export type SemanticColor =
  'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
export type BreakpointKey = 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export type ResponsiveProp<T> = T | Partial<Record<BreakpointKey, T>>;

export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

const palette = {
  neutral: {
    50: '#FAFAFA',
    100: '#F4F4F5',
    200: '#E4E4E7',
    300: '#D4D4D8',
    400: '#A1A1AA',
    500: '#71717A',
    600: '#52525B',
    700: '#3F3F46',
    800: '#27272A',
    850: '#1E1E21',
    900: '#18181B',
    950: '#09090B',
  },
  gold: {
    50: '#FDFBF7',
    100: '#F9F4E6',
    200: '#F2E5C2',
    300: '#E8D092',
    400: '#DDB864',
    500: '#D4A03C',
    600: '#B8862D',
    700: '#966A25',
    800: '#7A5422',
    900: '#63431D',
    950: '#3A2611',
  },
  amber: {
    50: '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    300: '#FCD34D',
    400: '#FBBF24',
    500: '#F59E0B',
    600: '#D97706',
    700: '#B45309',
    800: '#92400E',
    900: '#78350F',
  },
  green: {
    50: '#ECFDF5',
    100: '#D1FAE5',
    200: '#A7F3D0',
    300: '#6EE7B7',
    400: '#34D399',
    500: '#10B981',
    600: '#059669',
    700: '#047857',
    800: '#065F46',
    900: '#064E3B',
  },
  rose: {
    50: '#FFF1F2',
    100: '#FFE4E6',
    200: '#FECDD3',
    300: '#FDA4AF',
    400: '#FB7185',
    500: '#F43F5E',
    600: '#E11D48',
    700: '#BE123C',
    800: '#9F1239',
    900: '#881337',
  },
  cyan: {
    50: '#ECFEFF',
    100: '#CFFAFE',
    200: '#A5F3FC',
    300: '#67E8F9',
    400: '#22D3EE',
    500: '#06B6D4',
    600: '#0891B2',
    700: '#0E7490',
    800: '#155E75',
    900: '#164E63',
  },
  indigo: {
    50: '#EEF2FF',
    100: '#E0E7FF',
    200: '#C7D2FE',
    300: '#A5B4FC',
    400: '#818CF8',
    500: '#6366F1',
    600: '#4F46E5',
    700: '#4338CA',
    800: '#3730A3',
    900: '#312E81',
  },
  violet: {
    50: '#F5F3FF',
    100: '#EDE9FE',
    200: '#DDD6FE',
    300: '#C4B5FD',
    400: '#A78BFA',
    500: '#8B5CF6',
    600: '#7C3AED',
    700: '#6D28D9',
    800: '#5B21B6',
    900: '#4C1D95',
  },
  teal: {
    50: '#F0FDFA',
    100: '#CCFBF1',
    200: '#99F6E4',
    300: '#5EEAD4',
    400: '#2DD4BF',
    500: '#14B8A6',
    600: '#0D9488',
    700: '#0F766E',
    800: '#115E59',
    900: '#134E4A',
  },
} as const;

export const colors = {
  // Canonical Pure Light Tokens
  background: pureLightColors.background,
  surface: pureLightColors.surface,
  surfaceElevated: pureLightColors.surfaceElevated,
  surfaceMuted: pureLightColors.surfaceMuted,
  border: pureLightColors.border,
  borderStrong: pureLightColors.borderStrong,
  textPrimary: pureLightColors.textPrimary,
  textSecondary: pureLightColors.textSecondary,
  textTertiary: pureLightColors.textTertiary,
  accent: pureLightColors.accent,
  accentOn: pureLightColors.accentOn,
  businessAccent: pureLightColors.businessAccent,
  businessAccentOn: pureLightColors.businessAccentOn,
  positive: pureLightColors.positive,
  negative: pureLightColors.negative,
  warning: pureLightColors.warning,
  overlay: pureLightColors.overlay,

  // Legacy-compatible aliases mapped to pure tokens
  primary: pureLightColors.accent,
  primaryLight: pureLightColors.accent,
  primaryDark: pureLightColors.accent,
  primaryBg: pureLightColors.surfaceMuted,
  primaryBorder: pureLightColors.border,

  secondary: pureLightColors.textPrimary,
  secondaryLight: pureLightColors.textSecondary,
  secondaryDark: pureLightColors.textPrimary,
  secondaryBg: pureLightColors.surfaceMuted,

  accentLight: pureLightColors.accent,
  accentDark: pureLightColors.accent,

  success: pureLightColors.positive,
  successLight: pureLightColors.surfaceMuted,
  successBg: pureLightColors.surfaceMuted,
  successBorder: pureLightColors.border,
  successDark: pureLightColors.positive,

  warningLight: pureLightColors.surfaceMuted,
  warningBg: pureLightColors.surfaceMuted,
  warningDark: pureLightColors.warning,

  danger: pureLightColors.negative,
  dangerLight: pureLightColors.surfaceMuted,
  dangerBg: pureLightColors.surfaceMuted,
  dangerDark: pureLightColors.negative,

  info: pureLightColors.accent,
  infoLight: pureLightColors.surfaceMuted,
  infoBg: pureLightColors.surfaceMuted,
  infoDark: pureLightColors.accent,

  warm: pureLightColors.negative,
  cool: pureLightColors.accent,
  purple: pureLightColors.accent,

  white: '#FFFFFF',
  neutralBg: pureLightColors.surfaceMuted,
  gradient: pureLightColors.surfaceMuted,

  card: pureLightColors.surface,
  elevated: pureLightColors.surfaceMuted,

  fontColor: pureLightColors.textPrimary,
  textInverse: pureLightColors.accentOn,
  textLink: pureLightColors.accent,

  borderLight: pureLightColors.border,
  borderDefault: pureLightColors.border,

  overlayLight: 'rgba(10, 10, 11, 0.04)',
  overlayWarm: 'rgba(229, 56, 79, 0.08)',
  overlayCool: 'rgba(0, 179, 126, 0.08)',

  codeBg: pureLightColors.surfaceMuted,
  headingBg: pureLightColors.surfaceMuted,
  inr: pureLightColors.positive,
  foreign: pureLightColors.textPrimary,
} as const;

export const darkColors = {
  ...colors,
  // Canonical Pure AMOLED Dark Tokens
  background: pureDarkColors.background,
  surface: pureDarkColors.surface,
  surfaceElevated: pureDarkColors.surfaceElevated,
  surfaceMuted: pureDarkColors.surfaceMuted,
  border: pureDarkColors.border,
  borderStrong: pureDarkColors.borderStrong,
  textPrimary: pureDarkColors.textPrimary,
  textSecondary: pureDarkColors.textSecondary,
  textTertiary: pureDarkColors.textTertiary,
  accent: pureDarkColors.accent,
  accentOn: pureDarkColors.accentOn,
  businessAccent: pureDarkColors.businessAccent,
  businessAccentOn: pureDarkColors.businessAccentOn,
  positive: pureDarkColors.positive,
  negative: pureDarkColors.negative,
  warning: pureDarkColors.warning,
  overlay: pureDarkColors.overlay,

  // Legacy-compatible aliases mapped to pure AMOLED tokens
  primary: pureDarkColors.accent,
  primaryLight: pureDarkColors.accent,
  primaryDark: pureDarkColors.accent,
  primaryBg: pureDarkColors.surfaceElevated,
  primaryBorder: pureDarkColors.border,

  secondary: pureDarkColors.textPrimary,
  secondaryLight: pureDarkColors.textSecondary,
  secondaryDark: pureDarkColors.textPrimary,
  secondaryBg: pureDarkColors.surfaceElevated,

  accentLight: pureDarkColors.accent,
  accentDark: pureDarkColors.accent,

  success: pureDarkColors.positive,
  successLight: pureDarkColors.surfaceElevated,
  successBg: pureDarkColors.surfaceElevated,
  successBorder: pureDarkColors.border,
  successDark: pureDarkColors.positive,

  warningLight: pureDarkColors.surfaceElevated,
  warningBg: pureDarkColors.surfaceElevated,
  warningDark: pureDarkColors.warning,

  danger: pureDarkColors.negative,
  dangerLight: pureDarkColors.surfaceElevated,
  dangerBg: pureDarkColors.surfaceElevated,
  dangerDark: pureDarkColors.negative,

  info: pureDarkColors.accent,
  infoLight: pureDarkColors.surfaceElevated,
  infoBg: pureDarkColors.surfaceElevated,
  infoDark: pureDarkColors.accent,

  warm: pureDarkColors.negative,
  cool: pureDarkColors.accent,
  purple: pureDarkColors.accent,

  white: '#FFFFFF',
  neutralBg: pureDarkColors.surfaceElevated,
  gradient: pureDarkColors.surfaceElevated,

  card: pureDarkColors.surface,
  elevated: pureDarkColors.surfaceElevated,

  fontColor: pureDarkColors.textPrimary,
  textInverse: pureDarkColors.accentOn,
  textLink: pureDarkColors.accent,

  borderLight: pureDarkColors.border,
  borderDefault: pureDarkColors.border,

  overlayLight: 'rgba(255, 255, 255, 0.04)',
  overlayWarm: 'rgba(255, 92, 108, 0.1)',
  overlayCool: 'rgba(0, 224, 161, 0.1)',

  codeBg: pureDarkColors.surfaceElevated,
  headingBg: pureDarkColors.surfaceElevated,
  inr: pureDarkColors.positive,
  foreign: pureDarkColors.textPrimary,
} as const;

export const gradients = {
  light: {
    primary: ['#18181B', '#27272A', '#3F3F46'] as const,
    secondary: ['#E8D092', '#D4A03C', '#B8862D'] as const,
    success: ['#34D399', '#10B981', '#047857'] as const,
    warning: ['#FCD34D', '#F59E0B', '#B45309'] as const,
    danger: ['#FB7185', '#F43F5E', '#BE123C'] as const,
    info: ['#22D3EE', '#06B6D4', '#0E7490'] as const,

    sunset: ['#FDBA74', '#FB7185', '#E11D48'] as const,
    ocean: ['#67E8F9', '#06B6D4', '#0E7490'] as const,
    aurora: ['#34D399', '#06B6D4', '#8B5CF6'] as const,
    midnight: ['#27272A', '#18181B', '#09090B'] as const,
    roseGold: ['#FDA4AF', '#F43F5E', '#D4A03C'] as const,
    emerald: ['#6EE7B7', '#10B981', '#047857'] as const,
    gold: ['#F2E5C2', '#D4A03C', '#966A25'] as const,

    glassWipe: ['rgba(255,255,255,0.8)', 'rgba(255,255,255,0.4)'] as const,
    darkFade: ['transparent', 'rgba(9, 9, 11, 0.8)'] as const,
    aura: ['rgba(212, 160, 60, 0.08)', 'rgba(6, 182, 212, 0.08)'] as const,
  },
  dark: {
    primary: ['#27272A', '#18181B', '#09090B'] as const,
    secondary: ['#DDB864', '#D4A03C', '#966A25'] as const,
    success: ['#34D399', '#10B981', '#047857'] as const,
    warning: ['#FCD34D', '#F59E0B', '#B45309'] as const,
    danger: ['#FB7185', '#F43F5E', '#BE123C'] as const,
    info: ['#22D3EE', '#06B6D4', '#0E7490'] as const,

    sunset: ['#FB923C', '#F43F5E', '#9F1239'] as const,
    ocean: ['#06B6D4', '#0E7490', '#164E63'] as const,
    aurora: ['#10B981', '#06B6D4', '#7C3AED'] as const,
    midnight: ['#27272A', '#18181B', '#000000'] as const,
    roseGold: ['#FB7185', '#E11D48', '#B8862D'] as const,
    emerald: ['#10B981', '#047857', '#064E3B'] as const,
    gold: ['#DDB864', '#D4A03C', '#7A5422'] as const,

    glassWipe: ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.02)'] as const,
    darkFade: ['transparent', 'rgba(0, 0, 0, 0.9)'] as const,
    aura: ['rgba(212, 160, 60, 0.15)', 'rgba(6, 182, 212, 0.15)'] as const,
  },
} as const;

export const glass = {
  light: {
    background: 'rgba(255, 255, 255, 0.7)',
    blur: 40, // âœ… ADDED: First-class design token for consistent frosted glass
    borderTopColor: 'rgba(255, 255, 255, 0.8)',
    borderLeftColor: 'rgba(255, 255, 255, 0.6)',
    borderRightColor: 'rgba(255, 255, 255, 0.3)',
    borderBottomColor: 'rgba(255, 255, 255, 0.3)',
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderRadius: 20,
    shadowColor: 'rgba(0, 0, 0, 0.04)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 4,
  },
  dark: {
    background: 'rgba(24, 24, 27, 0.65)',
    blur: 40, // âœ… ADDED: First-class design token for consistent frosted glass
    borderTopColor: 'rgba(255, 255, 255, 0.15)',
    borderLeftColor: 'rgba(255, 255, 255, 0.1)',
    borderRightColor: 'rgba(255, 255, 255, 0.05)',
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderRadius: 20,
    shadowColor: 'rgba(0, 0, 0, 0.4)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 8,
  },
} as const;

const baseSpacing = {
  '0': 0,
  px: 1,
  '0.5': 2,
  '1': 4,
  '1.5': 6,
  '2': 8,
  '2.5': 10,
  '3': 12,
  '3.5': 14,
  '4': 16,
  '5': 20,
  '6': 24,
  '7': 28,
  '8': 32,
  '9': 36,
  '10': 40,
  '11': 44,
  '12': 48,
  '14': 56,
  '16': 64,
  '20': 80,
  '24': 96,
  '32': 128,
  '40': 160,
  '48': 192,
  '56': 224,
  '64': 256,
} as const;

export const spacingAlias = {
  xs: baseSpacing['1'],
  sm: baseSpacing['2'],
  md: baseSpacing['3'],
  lg: baseSpacing['4'],
  xl: baseSpacing['5'],
  '2xl': baseSpacing['6'],
  '3xl': baseSpacing['8'],
  '4xl': baseSpacing['10'],
  '5xl': baseSpacing['12'],
  '6xl': baseSpacing['16'],
} as const;

export const spacing = { ...baseSpacing, ...spacingAlias } as const;

export type FontPreset = 'system' | 'inter' | 'serif' | 'editorial' | 'modern' | 'rounded' | 'mono';

export type TypographyRole = 'sans' | 'display' | 'label' | 'mono';

type BundledTypefaceKey =
  'system' | 'inter' | 'playfair' | 'lora' | 'jakarta' | 'dmsans' | 'grotesk' | 'jetbrains';

export interface FontFamilyTokens {
  sans: string;
  mono: string;
  display: string;
  label: string;
  preset: FontPreset;
}

const BUNDLED_FONT_WEIGHTS: Record<
  Exclude<BundledTypefaceKey, 'system'>,
  Partial<Record<300 | 400 | 500 | 600 | 700 | 800 | 900, string>>
> = {
  inter: {
    300: 'Inter-Light',
    400: 'Inter-Regular',
    500: 'Inter-Medium',
    600: 'Inter-SemiBold',
    // Inter-Bold.ttf carries PostScript name Inter-ExtraBold in its binary table;
    // Android ReactFontManager resolves by filename while iOS UIAppFonts resolves by PS name.
    700: Platform.OS === 'ios' ? 'Inter-ExtraBold' : 'Inter-Bold',
    800: 'Inter-ExtraBold',
    900: 'Inter-Black',
  },
  playfair: {
    400: 'PlayfairDisplay-Regular',
    500: 'PlayfairDisplay-Medium',
    600: 'PlayfairDisplay-SemiBold',
    700: 'PlayfairDisplay-Bold',
  },
  lora: {
    400: 'Lora-Regular',
    500: 'Lora-Medium',
    600: 'Lora-SemiBold',
    700: 'Lora-Bold',
  },
  jakarta: {
    400: 'PlusJakartaSans-Regular',
    500: 'PlusJakartaSans-Medium',
    600: 'PlusJakartaSans-SemiBold',
    700: 'PlusJakartaSans-Bold',
  },
  dmsans: {
    400: 'DMSans-Regular',
    500: 'DMSans-Medium',
    600: 'DMSans-SemiBold',
    700: 'DMSans-Bold',
  },
  grotesk: {
    400: 'SpaceGrotesk-Regular',
    500: 'SpaceGrotesk-Medium',
    600: 'SpaceGrotesk-SemiBold',
    700: 'SpaceGrotesk-Bold',
  },
  jetbrains: {
    400: 'JetBrainsMono-Regular',
    500: 'JetBrainsMono-Medium',
    600: 'JetBrainsMono-SemiBold',
    700: 'JetBrainsMono-Bold',
  },
};

const PRESET_ROLE_TYPEFACES: Record<FontPreset, Record<TypographyRole, BundledTypefaceKey>> = {
  system: {
    sans: 'system',
    display: 'system',
    label: 'system',
    mono: 'system',
  },
  inter: {
    sans: 'inter',
    display: 'inter',
    label: 'inter',
    mono: 'jetbrains',
  },
  serif: {
    // Editorial Serif: Playfair Display headings + Inter UI sans + Space Grotesk tracked all-caps
    sans: 'inter',
    display: 'playfair',
    label: 'grotesk',
    mono: 'jetbrains',
  },
  editorial: {
    // Warm Editorial: Lora headings + DM Sans UI/body + JetBrains Mono kickers
    sans: 'dmsans',
    display: 'lora',
    label: 'jetbrains',
    mono: 'jetbrains',
  },
  modern: {
    sans: 'jakarta',
    display: 'jakarta',
    label: 'grotesk',
    mono: 'jetbrains',
  },
  rounded: {
    sans: 'grotesk',
    display: 'grotesk',
    label: 'inter',
    mono: 'jetbrains',
  },
  mono: {
    sans: 'jetbrains',
    display: 'jetbrains',
    label: 'jetbrains',
    mono: 'jetbrains',
  },
};

export function normalizeFontWeight(
  weight?: TextStyle['fontWeight'] | string | number,
): 300 | 400 | 500 | 600 | 700 | 800 | 900 {
  if (typeof weight === 'number') {
    if (weight <= 300) return 300;
    if (weight <= 450) return 400;
    if (weight <= 550) return 500;
    if (weight <= 650) return 600;
    if (weight <= 750) return 700;
    if (weight <= 850) return 800;
    return 900;
  }
  switch (String(weight || '400').toLowerCase()) {
    case '100':
    case '200':
    case '300':
    case 'light':
    case 'thin':
      return 300;
    case '500':
    case 'medium':
      return 500;
    case '600':
    case 'semibold':
      return 600;
    case '700':
    case 'bold':
      return 700;
    case '800':
    case 'extrabold':
      return 800;
    case '900':
    case 'black':
      return 900;
    default:
      return 400;
  }
}

function pickNearestWeightFamily(
  key: Exclude<BundledTypefaceKey, 'system'>,
  numericWeight: 300 | 400 | 500 | 600 | 700 | 800 | 900,
): string {
  const map = BUNDLED_FONT_WEIGHTS[key];
  if (map[numericWeight]) return map[numericWeight]!;
  const available = ([300, 400, 500, 600, 700, 800, 900] as const).filter((w) => Boolean(map[w]));
  let nearest = available[0] ?? 400;
  let bestDiff = Math.abs(nearest - numericWeight);
  for (const w of available) {
    const diff = Math.abs(w - numericWeight);
    if (diff < bestDiff) {
      bestDiff = diff;
      nearest = w;
    }
  }
  return map[nearest] ?? 'Inter-Regular';
}

export const fontFamilies: Record<
  FontPreset,
  {
    sans: string;
    mono: string;
    display: string;
    label: string;
    labelText: string;
    preview: string;
    description: string;
    nativeSans?: string;
    nativeDisplay?: string;
    nativeLabel?: string;
    nativeMono?: string;
  }
> = {
  system: {
    sans: 'System, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: 'Courier, "Courier New", monospace',
    display: 'System, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    label: 'System Native',
    labelText: 'System, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    preview: 'Quick brown fox jumps over lazy clouds',
    description: 'Clean native platform default typeface',
    nativeSans: undefined,
    nativeDisplay: undefined,
    nativeLabel: undefined,
    nativeMono: Platform.select({ ios: 'Menlo', default: 'monospace' }),
  },
  serif: {
    sans: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: '"JetBrains Mono", monospace',
    display: '"Playfair Display", Georgia, serif',
    label: 'Editorial Serif',
    labelText: '"Space Grotesk", Inter, sans-serif',
    preview: 'Playfair headings paired with Inter UI & tracked labels',
    description: 'Playfair Display headings, Inter UI sans, Space Grotesk kickers',
    nativeSans: 'Inter-Regular',
    nativeDisplay: 'PlayfairDisplay-Bold',
    nativeLabel: 'SpaceGrotesk-SemiBold',
    nativeMono: 'JetBrainsMono-Regular',
  },
  editorial: {
    sans: '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
    mono: '"JetBrains Mono", monospace',
    display: 'Lora, Georgia, serif',
    label: 'Journal Lora Serif',
    labelText: '"JetBrains Mono", Inter, monospace',
    preview: 'Lora literary headings with crisp DM Sans body copy',
    description: 'High-contrast Lora serif headings paired with DM Sans UI',
    nativeSans: 'DMSans-Regular',
    nativeDisplay: 'Lora-Bold',
    nativeLabel: 'JetBrainsMono-Medium',
    nativeMono: 'JetBrainsMono-Regular',
  },
  inter: {
    sans: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    mono: '"JetBrains Mono", "Fira Code", monospace',
    display: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    label: 'Inter Sans',
    labelText: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
    preview: 'Fintech geometric precision with wide-tracked kickers',
    description: 'Crisp Inter UI sans across headings, tabs, buttons & body',
    nativeSans: 'Inter-Regular',
    nativeDisplay: Platform.OS === 'ios' ? 'Inter-ExtraBold' : 'Inter-Bold',
    nativeLabel: 'Inter-SemiBold',
    nativeMono: 'JetBrainsMono-Regular',
  },
  modern: {
    sans: '"Plus Jakarta Sans", "Poppins", -apple-system, BlinkMacSystemFont, sans-serif',
    mono: '"JetBrains Mono", monospace',
    display: '"Plus Jakarta Sans", -apple-system, sans-serif',
    label: 'Modern Clean',
    labelText: '"Space Grotesk", Inter, sans-serif',
    preview: 'Plus Jakarta Sans contemporary hospitality aura',
    description: 'Plus Jakarta Sans display & body with Space Grotesk labels',
    nativeSans: 'PlusJakartaSans-Regular',
    nativeDisplay: 'PlusJakartaSans-Bold',
    nativeLabel: 'SpaceGrotesk-SemiBold',
    nativeMono: 'JetBrainsMono-Regular',
  },
  rounded: {
    sans: '"Space Grotesk", "DM Sans", -apple-system, sans-serif',
    mono: '"JetBrains Mono", monospace',
    display: '"Space Grotesk", -apple-system, sans-serif',
    label: 'Space Grotesk',
    labelText: 'Inter, sans-serif',
    preview: 'Architectural geometric headlines with friendly rhythm',
    description: 'Distinctive Space Grotesk geometric sans with Inter labels',
    nativeSans: 'SpaceGrotesk-Regular',
    nativeDisplay: 'SpaceGrotesk-Bold',
    nativeLabel: 'Inter-SemiBold',
    nativeMono: 'JetBrainsMono-Regular',
  },
  mono: {
    sans: '"JetBrains Mono", "Fira Code", monospace',
    mono: '"JetBrains Mono", "Fira Code", monospace',
    display: '"JetBrains Mono", monospace',
    label: 'Tech Monospace',
    labelText: '"JetBrains Mono", monospace',
    preview: '0123456789 Tabular Ledger Mono',
    description: 'Developer & ledger tabular JetBrains Mono precision',
    nativeSans: 'JetBrainsMono-Regular',
    nativeDisplay: 'JetBrainsMono-Bold',
    nativeLabel: 'JetBrainsMono-SemiBold',
    nativeMono: 'JetBrainsMono-Regular',
  },
};

export function buildFontFamilyTokens(preset: FontPreset = 'system'): FontFamilyTokens {
  const safePreset: FontPreset = preset in fontFamilies ? preset : 'system';
  const entry = fontFamilies[safePreset];
  if (Platform.OS === 'web') {
    return {
      sans: entry.sans,
      mono: entry.mono,
      display: entry.display,
      label: entry.labelText,
      preset: safePreset,
    };
  }
  return {
    sans:
      entry.nativeSans ??
      Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' })!,
    mono:
      entry.nativeMono ??
      Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' })!,
    display:
      entry.nativeDisplay ??
      entry.nativeSans ??
      Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' })!,
    label:
      entry.nativeLabel ??
      entry.nativeSans ??
      Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' })!,
    preset: safePreset,
  };
}

const LEGACY_FAMILY_MAP: Record<string, Exclude<BundledTypefaceKey, 'system'>> = {
  inter_300light: 'inter',
  inter_400regular: 'inter',
  inter_500medium: 'inter',
  inter_600semibold: 'inter',
  inter_700bold: 'inter',
  inter_800extrabold: 'inter',
  inter_900black: 'inter',
  inter: 'inter',
  'playfair display': 'playfair',
  playfairdisplay: 'playfair',
  lora: 'lora',
  'plus jakarta sans': 'jakarta',
  plusjakartasans: 'jakarta',
  'dm sans': 'dmsans',
  dmsans: 'dmsans',
  'space grotesk': 'grotesk',
  spacegrotesk: 'grotesk',
  'jetbrains mono': 'jetbrains',
  jetbrainsmono: 'jetbrains',
};

export function resolveFontStyle(
  preset: FontPreset = 'system',
  role: TypographyRole = 'sans',
  weight?: TextStyle['fontWeight'] | string | number,
): Pick<TextStyle, 'fontFamily' | 'fontWeight'> {
  const safePreset: FontPreset = preset in PRESET_ROLE_TYPEFACES ? preset : 'system';
  const typefaceKey = PRESET_ROLE_TYPEFACES[safePreset][role];
  const numericWeight = normalizeFontWeight(weight);

  if (Platform.OS === 'web') {
    const entry = fontFamilies[safePreset];
    const webFamily =
      role === 'display'
        ? entry.display
        : role === 'label'
          ? entry.labelText
          : role === 'mono'
            ? entry.mono
            : entry.sans;
    return {
      fontFamily: webFamily,
      fontWeight: String(numericWeight) as TextStyle['fontWeight'],
    };
  }

  if (typefaceKey === 'system') {
    return {
      fontFamily:
        role === 'mono'
          ? Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' })
          : undefined,
      fontWeight: String(numericWeight) as TextStyle['fontWeight'],
    };
  }

  return {
    fontFamily: pickNearestWeightFamily(typefaceKey, numericWeight),
    // On Android, ReactFontManager appends _bold if fontWeight >= 700 which breaks static *-Bold.ttf resolution.
    fontWeight: undefined,
  };
}

export function normalizeExplicitFontStyle(
  explicitFamily: string,
  weight?: TextStyle['fontWeight'] | string | number,
): Pick<TextStyle, 'fontFamily' | 'fontWeight'> {
  const numericWeight = normalizeFontWeight(weight);
  if (Platform.OS === 'web') {
    return {
      fontFamily: explicitFamily,
      fontWeight: weight ? (String(numericWeight) as TextStyle['fontWeight']) : undefined,
    };
  }
  const normalized = explicitFamily.trim().toLowerCase();
  const baseOnly = normalized.split('-')[0] || normalized;
  const mappedKey = LEGACY_FAMILY_MAP[normalized] || LEGACY_FAMILY_MAP[baseOnly];
  if (mappedKey) {
    // If caller explicitly passed a suffix like Inter-SemiBold with no overriding weight, honor its weight
    let targetWeight = numericWeight;
    if (!weight && normalized.includes('-')) {
      const suffix = normalized.split('-')[1];
      targetWeight = normalizeFontWeight(suffix);
    }
    return {
      fontFamily: pickNearestWeightFamily(mappedKey, targetWeight),
      fontWeight: undefined,
    };
  }
  return {
    fontFamily: explicitFamily,
    fontWeight: weight ? (String(numericWeight) as TextStyle['fontWeight']) : undefined,
  };
}

export function inferTypographyRole(style?: TextStyle | null): TypographyRole {
  if (!style) return 'sans';
  const size = typeof style.fontSize === 'number' ? style.fontSize : 15;
  const weight = normalizeFontWeight(style.fontWeight);
  const tracking = typeof style.letterSpacing === 'number' ? style.letterSpacing : 0;

  if (style.textTransform === 'uppercase' || (tracking >= 0.8 && size <= 13.5)) {
    return 'label';
  }
  if (size >= 20 || (size >= 17 && weight >= 600)) {
    return 'display';
  }
  return 'sans';
}

export const typography = {
  fontFamily: buildFontFamilyTokens('system'),
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
    '6xl': 60,
    '7xl': 72,
    '8xl': 96,
  },
  fontWeight: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
    black: '900' as const,
  },
  lineHeight: {
    none: 1,
    tight: 1.25,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2,
  },
  letterSpacing: {
    tighter: -0.8,
    tight: -0.4,
    normal: 0,
    wide: 0.4,
    wider: 0.8,
    widest: 1.6,
  },
} as const;

export const borderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  '3xl': 24,
  '4xl': 32,
  full: 9999,
} as const;

export const icon = {
  sm: 14,
  md: 20,
  lg: 24,
  xl: 32,
  '2xl': 48,
} as const;

export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  xs: {
    shadowColor: 'rgba(0, 0, 0, 0.05)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 1,
  },
  sm: {
    shadowColor: 'rgba(0, 0, 0, 0.08)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: 'rgba(0, 0, 0, 0.12)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: 'rgba(0, 0, 0, 0.15)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 8,
  },
  xl: {
    shadowColor: 'rgba(0, 0, 0, 0.20)',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 12,
  },
  '2xl': {
    shadowColor: 'rgba(0, 0, 0, 0.25)',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 1,
    shadowRadius: 32,
    elevation: 16,
  },

  primaryGlow: {
    shadowColor: 'rgba(212, 160, 60, 0.35)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 8,
  },
  dangerGlow: {
    shadowColor: 'rgba(244, 63, 94, 0.35)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 8,
  },
} as const;

export const animation = {
  duration: {
    instant: 50,
    fast: 150,
    normal: 250,
    slow: 350,
    spring: 500,
    deliberate: 700,
  },
  easing: {
    easeIn: [0.4, 0, 1, 1] as const,
    easeOut: [0, 0, 0.2, 1] as const,
    easeInOut: [0.4, 0, 0.2, 1] as const,
    spring: { stiffness: 200, damping: 20 },
    smoothOut: [0.16, 1, 0.3, 1] as const,
    smoothIn: [0.7, 0, 0.84, 0] as const,
  },
} as const;

export const zIndex = {
  hide: -1,
  base: 0,
  dropdown: 100,
  sticky: 200,
  banner: 300,
  overlay: 400,
  modal: 500,
  popover: 600,
  toast: 700,
  tooltip: 800,
  max: 9999,
} as const;

export const brand = {
  name: APP_NAME,
  primary: palette.indigo[500],
  secondary: palette.teal[500],
  logoGradient: gradients.light.aurora,
} as const;

export const lightTheme = {
  colors,
  gradients: gradients.light,
  spacing,
  typography,
  borderRadius,
  icon,
  shadows,
  glass: glass.light,
  breakpoints,
  animation,
  zIndex,
  isDark: false,
} as const;

export const darkThemeObj = {
  colors: darkColors,
  gradients: gradients.dark,
  spacing,
  typography,
  borderRadius,
  icon,
  shadows: {
    ...shadows,
    xs: { ...shadows.xs, shadowOpacity: 0, shadowRadius: 0, elevation: 0 },
    sm: { ...shadows.sm, shadowOpacity: 0, shadowRadius: 0, elevation: 0 },
    md: { ...shadows.md, shadowOpacity: 0, shadowRadius: 0, elevation: 0 },
    lg: { ...shadows.lg, shadowOpacity: 0, shadowRadius: 0, elevation: 0 },
    xl: { ...shadows.xl, shadowOpacity: 0, shadowRadius: 0, elevation: 0 },
    '2xl': { ...shadows['2xl'], shadowOpacity: 0, shadowRadius: 0, elevation: 0 },
  },
  glass: glass.dark,
  breakpoints,
  animation,
  zIndex,
  isDark: true,
} as const;

export const darkTheme = darkThemeObj;

export type GradientTuple = readonly [string, string, ...string[]];
export type ThemeGradients = Record<keyof typeof gradients.light, GradientTuple>;
export type ThemeColors = Record<keyof typeof colors, string>;
export type ThemeDarkColors = ThemeColors;
export type ThemeShadows = {
  [K in keyof typeof shadows]: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
};
export type ThemeGlass = {
  background: string;
  blur: number;
  borderTopColor: string;
  borderLeftColor: string;
  borderRightColor: string;
  borderBottomColor: string;
  borderTopWidth: number;
  borderLeftWidth: number;
  borderRightWidth: number;
  borderBottomWidth: number;
  borderRadius: number;
  shadowColor: string;
  shadowOffset: { width: number; height: number };
  shadowOpacity: number;
  shadowRadius: number;
  elevation: number;
};

export type CardSurfaceMode = 'solid' | 'glass' | 'soft' | 'outlined';

export type Theme = {
  colors: ThemeColors;
  gradients: ThemeGradients;
  spacing: typeof spacing;
  typography: typeof typography;
  borderRadius: typeof borderRadius;
  icon: typeof icon;
  shadows: ThemeShadows;
  glass: ThemeGlass;
  breakpoints: typeof breakpoints;
  animation: typeof animation;
  zIndex: typeof zIndex;
  isDark: boolean;
  cardStyle?: CardSurfaceMode;
  backgroundBlur?: number;
};

export const theme: Theme = lightTheme as unknown as Theme;

/**
 * Produces a pure AMOLED Dark (#000000) or Pure Light (#FFFFFF) Business Mode theme
 * with solid surfaces, 1px hairline borders, zero dark-mode shadows, and the Business accent token.
 */
export function buildBusinessTheme(baseTheme: Theme): Theme {
  const pureBase = baseTheme.isDark ? darkColors : colors;
  const businessAccent = pureBase.businessAccent;
  const businessAccentOn = pureBase.businessAccentOn;

  return {
    ...baseTheme,
    cardStyle: 'solid',
    ...(baseTheme.isDark ? { shadows: darkThemeObj.shadows as ThemeShadows } : {}),
    colors: {
      ...baseTheme.colors,
      background: pureBase.background,
      surface: pureBase.surface,
      surfaceElevated: pureBase.surfaceElevated,
      surfaceMuted: pureBase.surfaceMuted,
      card: pureBase.surface,
      elevated: pureBase.surfaceElevated,
      border: pureBase.border,
      borderLight: pureBase.border,
      borderDefault: pureBase.border,
      borderStrong: pureBase.borderStrong,
      textPrimary: pureBase.textPrimary,
      fontColor: pureBase.textPrimary,
      textSecondary: pureBase.textSecondary,
      textTertiary: pureBase.textTertiary,
      accent: businessAccent,
      accentOn: businessAccentOn,
      accentLight: businessAccent,
      accentDark: businessAccent,
      businessAccent,
      businessAccentOn,
      primary: businessAccent,
      primaryLight: businessAccent,
      primaryDark: businessAccent,
      primaryBg: pureBase.surfaceElevated,
      primaryBorder: pureBase.border,
      textInverse: businessAccentOn,
      textLink: businessAccent,
      info: businessAccent,
      infoLight: pureBase.surfaceElevated,
      infoBg: pureBase.surfaceElevated,
      infoDark: businessAccent,
      neutralBg: pureBase.surfaceMuted,
      headingBg: pureBase.surfaceMuted,
    },
  };
}
