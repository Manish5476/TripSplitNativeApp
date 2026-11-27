import React, { createContext, useContext, useMemo, type PropsWithChildren } from 'react';
import {
  useColorScheme,
  Platform,
  Pressable,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import {
  lightTheme,
  darkTheme,
  fontFamilies,
  buildBusinessTheme,
  type FontPreset,
  type Theme,
} from './theme';
import { themePresets, darkForestTheme, darkAuroraTheme } from './theme/presets';

export * from './theme';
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
} from './theme';
export { themePresets, darkForestTheme, darkAuroraTheme } from './theme/presets';
export type ThemeMode = 'light' | 'dark' | 'amoled' | 'system';
export type AppShellMode = 'traveler' | 'business';

const ShellModeContext = createContext<AppShellMode>('traveler');

export function useShellMode(): AppShellMode {
  return useContext(ShellModeContext);
}

// We export the exact Expo theme.
const ThemeContext = createContext<Theme>(lightTheme);

function getLuminance(hex: string): number {
  if (!hex || typeof hex !== 'string') return 0;
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return 0;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function isSafeFontColor(fontHex: string, isDarkSurface: boolean): boolean {
  const lum = getLuminance(fontHex);
  // High contrast safety: in dark mode, font must have luminance >= 0.45.
  // In light mode, font must have luminance <= 0.50.
  return isDarkSurface ? lum >= 0.45 : lum <= 0.5;
}

export function ThemeProvider({
  children,
  mode = 'system',
  preset = 'light',
  fontColor,
  fontPreset = 'system',
}: PropsWithChildren<{
  mode?: ThemeMode;
  preset?: string;
  fontColor?: string;
  fontPreset?: FontPreset;
}>) {
  const systemScheme = useColorScheme();

  const theme = useMemo(() => {
    const isDark =
      mode === 'dark' || mode === 'amoled' || (mode === 'system' && systemScheme === 'dark');
    let base: Theme;

    // Pure AMOLED Dark or Clean Light by default; only override for explicit custom presets
    if (preset === 'forest' && isDark) {
      base = darkForestTheme;
    } else if (preset === 'aurora' && isDark) {
      base = darkAuroraTheme;
    } else if (
      preset &&
      !['light', 'dark', 'amoled', 'system'].includes(preset) &&
      preset in themePresets
    ) {
      base = themePresets[preset as keyof typeof themePresets];
    } else if (isDark) {
      base = darkTheme;
    } else {
      base = lightTheme;
    }

    const selectedFont = fontFamilies[fontPreset] ?? fontFamilies.system;
    // CSS font stacks are not valid React Native family names. Resolve a
    // concrete native family whenever a preset has no bundled native font.
    const nativeSans =
      selectedFont.nativeSans ??
      Platform.select({
        ios: 'System',
        android: 'sans-serif',
        default: selectedFont.sans,
      })!;
    const nativeMono =
      selectedFont.nativeMono ??
      Platform.select({
        ios: 'Menlo',
        android: 'monospace',
        default: selectedFont.mono,
      })!;

    const isDarkSurface = (base as any).isDark ?? isDark;
    const isFontSafe = fontColor ? isSafeFontColor(fontColor, isDarkSurface) : false;

    return {
      ...base,
      typography: {
        ...base.typography,
        fontFamily: {
          ...base.typography.fontFamily,
          sans: nativeSans,
          mono: nativeMono,
          display: nativeSans,
        },
      },
      ...(isFontSafe && fontColor
        ? {
            colors: {
              ...base.colors,
              fontColor,
              textPrimary: fontColor,
            },
          }
        : {}),
    };
  }, [mode, preset, systemScheme, fontColor, fontPreset]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}

/**
 * Enforces Pure AMOLED (#000000) / Pure Light (#FFFFFF) Business Mode surface tokens,
 * businessAccent highlight, and disables blurred wallpapers across nested screens.
 */
export function BusinessThemeScope({ children }: PropsWithChildren) {
  const parentTheme = useTheme();
  const businessTheme = useMemo(() => buildBusinessTheme(parentTheme), [parentTheme]);

  return (
    <ShellModeContext.Provider value="business">
      <ThemeContext.Provider value={businessTheme}>{children}</ThemeContext.Provider>
    </ShellModeContext.Provider>
  );
}

// ============================================================================
// Legacy Components mapped to Expo Theme Tokens to prevent breakage in older screens
// ============================================================================

export function AppBackground({ children }: PropsWithChildren) {
  const theme = useTheme();
  return <View style={[{ flex: 1, backgroundColor: theme.colors.background }]}>{children}</View>;
}

export function Screen({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  const theme = useTheme();
  // using Expo's spacing token
  return (
    <View style={[{ flex: 1, padding: theme.spacing[4], gap: theme.spacing[3] }, style]}>
      {children}
    </View>
  );
}

export function AppText({
  children,
  variant = 'body',
  style,
}: PropsWithChildren<{
  variant?: 'display' | 'title' | 'body' | 'label' | 'caption';
  style?: StyleProp<TextStyle>;
}>) {
  const theme = useTheme();
  // Map old typography variant to Expo typography if possible
  const getFontSize = () => {
    switch (variant as string) {
      case 'display':
        return theme.typography.fontSize['4xl'];
      case 'title':
        return theme.typography.fontSize.xl;
      case 'label':
        return theme.typography.fontSize.sm;
      case 'caption':
        return theme.typography.fontSize.xs;
      default:
        return theme.typography.fontSize.base;
    }
  };
  const textStyle = {
    fontSize: getFontSize(),
    fontFamily: theme.typography.fontFamily.sans,
  } as TextStyle;
  return <Text style={[textStyle, { color: theme.colors.textPrimary }, style]}>{children}</Text>;
}

export function PrimaryButton({
  accessibilityLabel,
  children,
  disabled = false,
  onPress,
}: PropsWithChildren<{
  accessibilityLabel: string;
  disabled?: boolean;
  onPress: () => void;
}>) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        { alignItems: 'center', justifyContent: 'center', minHeight: 48, paddingHorizontal: 20 },
        {
          backgroundColor: theme.colors.primary,
          borderRadius: theme.borderRadius.md,
          opacity: disabled ? 0.5 : pressed ? 0.82 : 1,
        },
      ]}
    >
      <Text
        style={[
          {
            fontSize: theme.typography.fontSize.sm,
            fontFamily: theme.typography.fontFamily.sans,
            fontWeight: '600',
          },
          { color: theme.colors.textInverse },
        ]}
      >
        {children}
      </Text>
    </Pressable>
  );
}

export function Card({
  children,
  style,
  elevated = false,
  glass = false,
}: PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  elevated?: boolean;
  glass?: boolean;
}>) {
  const theme = useTheme();
  return (
    <View
      style={[
        {
          borderRadius: theme.borderRadius.md,
          padding: theme.spacing[4],
          backgroundColor: glass
            ? theme.glass.background
            : elevated
              ? theme.colors.elevated
              : theme.colors.surface,
          borderColor: glass ? theme.glass.borderTopColor : theme.colors.border,
          borderWidth: 1,
        },
        elevated && !glass && theme.shadows.sm,
        style,
      ]}
    >
      {children}
    </View>
  );
}
