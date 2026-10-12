// src/components/ui/GlassCard.tsx
import React, { useMemo } from 'react';
import {
  View,
  StyleSheet,
  Platform,
  ViewStyle,
  StyleProp,
  Pressable,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

import { useTheme } from '../../providers/ThemeProvider';
import { useThemeStore } from '../../stores/theme.store';
import type { Theme } from '../../theme';

export type GlassCardVariant = 'subtle' | 'medium' | 'prominent' | 'soft';
export type GlassCardPadding = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: GlassCardVariant;
  padding?: GlassCardPadding;
  intensity?: number;
  warm?: boolean;
  pressable?: boolean;
  softMode?: boolean;
  solid?: boolean;
  onPress?: () => void;
  [key: string]: any;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function GlassCard({
  children,
  style,
  variant = 'medium',
  padding = 'md',
  intensity,
  warm = false,
  pressable = false,
  softMode = false,
  solid = false,
  onPress,
  ...restProps
}: GlassCardProps) {
  const theme = useTheme();
  const globalCardStyle = useThemeStore(s => s.cardStyle);
  const effectiveSurfaceStyle = solid
    ? 'solid'
    : softMode
      ? 'soft'
      : globalCardStyle;
  const isSolidMode = effectiveSurfaceStyle === 'solid';
  const isSoftMode = effectiveSurfaceStyle === 'soft';
  const isOutlinedMode = effectiveSurfaceStyle === 'outlined';
  const isNonGlassMode = isSolidMode || isSoftMode || isOutlinedMode;
  const { isDark, glass } = theme;

  // â”€â”€â”€ Metric Calculations â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const blurAmount =
    intensity ??
    glass.blur ??
    (variant === 'subtle' ? 20 : variant === 'prominent' ? 60 : 40);

  const paddingMap: Record<GlassCardPadding, number> = {
    none: 0,
    xs: theme.spacing[2],
    sm: theme.spacing[3],
    md: theme.spacing[4],
    lg: theme.spacing[6],
    xl: theme.spacing[8],
  };
  const pad = paddingMap[padding];

  const { outerStyle, innerStyle, effectiveRadius } = useMemo(() => {
    const flat = (StyleSheet.flatten(style) || {}) as Record<string, any>;
    const outer: Record<string, any> = {};
    const inner: Record<string, any> = {};

    const innerLayoutKeys = new Set([
      'flexDirection',
      'justifyContent',
      'alignItems',
      'alignContent',
      'flexWrap',
      'gap',
      'rowGap',
      'columnGap',
    ]);

    const paddingKeys = new Set([
      'padding',
      'paddingTop',
      'paddingBottom',
      'paddingLeft',
      'paddingRight',
      'paddingHorizontal',
      'paddingVertical',
      'paddingStart',
      'paddingEnd',
    ]);

    let hasExplicitPadding = false;

    for (const [key, val] of Object.entries(flat)) {
      if (paddingKeys.has(key)) {
        hasExplicitPadding = true;
        inner[key] = val;
      } else if (innerLayoutKeys.has(key)) {
        inner[key] = val;
      } else {
        outer[key] = val;
      }
    }

    if (!hasExplicitPadding && pad > 0) {
      inner.padding = pad;
    }

    // Strip solid backgrounds in glass mode so caller styles don't accidentally black-out translucency
    if (!isNonGlassMode && outer.backgroundColor) {
      const bg = String(outer.backgroundColor).trim();
      if (
        bg.startsWith('#') ||
        (bg.startsWith('rgb(') && !bg.startsWith('rgba(')) ||
        bg === theme.colors.surface ||
        bg === theme.colors.background ||
        bg === '#1E1E21' ||
        bg === '#18181b'
      ) {
        delete outer.backgroundColor;
      }
    }

    // Android: Never allow elevation on translucent frosted glass components as it creates an opaque grey/blue box
    if (!isNonGlassMode && Platform.OS === 'android' && outer.elevation) {
      delete outer.elevation;
    }

    const radius =
      flat.borderRadius ?? glass.borderRadius ?? theme.borderRadius['2xl'];

    return { outerStyle: outer, innerStyle: inner, effectiveRadius: radius };
  }, [
    style,
    pad,
    glass.borderRadius,
    theme.borderRadius,
    isNonGlassMode,
    theme.colors.surface,
    theme.colors.background,
  ]);

  // ─── Color & Gradient Matrices ─────────────────────────────
  const getGradientColors = (): readonly [string, string, ...string[]] => {
    if (warm) {
      return isDark
        ? ['rgba(212, 160, 60, 0.15)', 'rgba(212, 160, 60, 0.05)']
        : ['rgba(212, 160, 60, 0.20)', 'rgba(212, 160, 60, 0.05)'];
    }

    switch (variant) {
      case 'subtle':
        return isDark
          ? ['rgba(255, 255, 255, 0.08)', 'rgba(255, 255, 255, 0.02)']
          : ['rgba(255, 255, 255, 0.40)', 'rgba(255, 255, 255, 0.15)'];
      case 'prominent':
        return isDark
          ? ['rgba(255, 255, 255, 0.15)', 'rgba(255, 255, 255, 0.05)']
          : ['rgba(255, 255, 255, 0.85)', 'rgba(255, 255, 255, 0.45)'];
      case 'medium':
      default:
        return isDark
          ? ['rgba(255, 255, 255, 0.12)', 'rgba(255, 255, 255, 0.03)']
          : ['rgba(255, 255, 255, 0.65)', 'rgba(255, 255, 255, 0.25)'];
    }
  };

  const getBorderColor = () => {
    if (isDark) return 'rgba(255, 255, 255, 0.08)';
    return variant === 'prominent'
      ? 'rgba(255, 255, 255, 0.8)'
      : 'rgba(0, 0, 0, 0.05)';
  };

  // ─── Reanimated Interactions ───────────────────────────────
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const handlePressIn = () => {
    if (!pressable) return;
    scale.value = withSpring(0.97, { damping: 20, stiffness: 400 });
    opacity.value = withSpring(0.85);
  };

  const handlePressOut = () => {
    if (!pressable) return;
    scale.value = withSpring(1, { damping: 20, stiffness: 400 });
    opacity.value = withSpring(1);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const WrapperComponent = pressable ? AnimatedPressable : Animated.View;
  const wrapperProps = pressable
    ? {
        onPressIn: handlePressIn,
        onPressOut: handlePressOut,
        onPress,
        ...restProps,
      }
    : { ...restProps };

  // ─── RENDER: Solid / Soft / Outlined Mode ─────────────────
  if (isNonGlassMode) {
    const defaultBg = isOutlinedMode
      ? 'transparent'
      : isSoftMode
        ? isDark
          ? 'rgba(30, 41, 59, 0.7)'
          : 'rgba(241, 245, 249, 0.85)'
        : theme.colors.surface;

    const defaultBorderColor = isOutlinedMode
      ? theme.colors.border
      : theme.colors.borderLight;

    const cardBorderWidth =
      outerStyle.borderWidth !== undefined
        ? outerStyle.borderWidth
        : isOutlinedMode
          ? 1.5
          : 1;
    const cardBg =
      outerStyle.backgroundColor !== undefined
        ? outerStyle.backgroundColor
        : defaultBg;
    const cardBorderColor =
      outerStyle.borderColor !== undefined
        ? outerStyle.borderColor
        : defaultBorderColor;

    // Clean out duplicated border/bg props from outerStyle so they don't fight with the wrapper
    const {
      backgroundColor: _bg,
      borderColor: _bc,
      borderWidth: _bw,
      ...cleanedOuterStyle
    } = outerStyle;

    return (
      <WrapperComponent
        {...wrapperProps}
        style={[
          {
            backgroundColor: cardBg,
            borderRadius: effectiveRadius,
            borderWidth: cardBorderWidth,
            borderColor: cardBorderColor,
            ...(isOutlinedMode ? {} : theme.shadows.sm),
          },
          cleanedOuterStyle,
          innerStyle,
          animatedStyle,
        ]}
      >
        {children}
      </WrapperComponent>
    );
  }

  // ─── RENDER: Web CSS Backdrop Filter ───────────────────────
  if (Platform.OS === 'web') {
    const baseBg = isDark
      ? 'rgba(15, 23, 42, 0.55)'
      : 'rgba(255, 255, 255, 0.45)';

    const webStyle: any = {
      borderRadius: effectiveRadius,
      borderWidth: 1,
      borderColor: getBorderColor(),

      background: isDark
        ? `linear-gradient(145deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.01) 100%), ${baseBg}`
        : `linear-gradient(145deg, rgba(255,255,255,0.70) 0%, rgba(255,255,255,0.30) 100%), ${baseBg}`,

      backdropFilter: `blur(${blurAmount}px) saturate(1.2)`,
      WebkitBackdropFilter: `blur(${blurAmount}px) saturate(1.2)`,

      ...Platform.select({
        web: {
          boxShadow: isDark
            ? '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)'
            : '0 8px 24px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.8)',
        } as any,

        default: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.1,
          shadowRadius: 10,
          elevation: 4,
        },
      }),

      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
    };

    return (
      <WrapperComponent
        {...wrapperProps}
        style={[webStyle, outerStyle, innerStyle, animatedStyle]}
      >
        {children}
      </WrapperComponent>
    );
  }

  // ─── RENDER: Native BlurView ───────────────────────────────
  return (
    <WrapperComponent
      {...wrapperProps}
      style={[
        {
          borderRadius: effectiveRadius,
          borderWidth: 1,
          borderColor: getBorderColor(),
          overflow: 'hidden',
          backgroundColor: isDark
            ? Platform.OS === 'android'
              ? 'rgba(15, 23, 42, 0.28)'
              : 'rgba(15, 23, 42, 0.28)'
            : Platform.OS === 'android'
              ? 'rgba(255, 255, 255, 0.30)'
              : 'rgba(255, 255, 255, 0.28)',
        },
        outerStyle,
        animatedStyle,
      ]}
    >
      {Platform.OS === 'ios' && (
        <BlurView
          intensity={blurAmount}
          tint={isDark ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
      )}

      {/* Structural Tint Layer */}
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: isDark
              ? 'rgba(255, 255, 255, 0.03)'
              : 'rgba(255, 255, 255, 0.15)',
            pointerEvents: 'none' as const,
          },
        ]}
      />

      {/* Surface Gradient Reflection */}
      <LinearGradient
        colors={getGradientColors()}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[StyleSheet.absoluteFill, { pointerEvents: 'none' as const }]}
      />

      {/* Content Container */}
      <View
        style={[
          {
            width: '100%',
            backgroundColor: 'transparent',
            ...(outerStyle.flex !== undefined ||
            outerStyle.height !== undefined ||
            outerStyle.maxHeight !== undefined
              ? { flex: 1 }
              : {}),
          },
          innerStyle,
        ]}
      >
        {children}
      </View>
    </WrapperComponent>
  );
}
