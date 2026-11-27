import React from 'react';
import {
  Platform,
  StyleSheet,
  Text as RNText,
  TextInput as RNTextInput,
  type TextInputProps,
  type TextProps,
  type TextStyle,
} from 'react-native';
import {
  inferTypographyRole,
  normalizeExplicitFontStyle,
  resolveFontStyle,
  useTheme,
} from '@tripsplit/design-system';

const ICON_OR_SYSTEM_PATTERN =
  /lucide|ionicons|material|fontawesome|entypo|feather|antdesign|evilicons|foundation|octicons|simpleline|zocial|glyph/i;

function computeThemedTextStyle(
  style: TextProps['style'],
  preset: ReturnType<typeof useTheme>['typography']['fontFamily']['preset'],
  widerTracking: number,
): TextProps['style'] {
  const flat = StyleSheet.flatten(style) as TextStyle | undefined;
  const explicitFamily = flat?.fontFamily;

  if (explicitFamily) {
    if (ICON_OR_SYSTEM_PATTERN.test(explicitFamily)) {
      return style;
    }
    const normalized = normalizeExplicitFontStyle(
      explicitFamily,
      flat?.fontWeight,
    );
    if (
      normalized.fontFamily === explicitFamily &&
      normalized.fontWeight === flat?.fontWeight
    ) {
      return style;
    }
    return [style, normalized];
  }

  if (!preset || preset === 'system') {
    return style;
  }

  const role = inferTypographyRole(flat);
  const resolved = resolveFontStyle(preset, role, flat?.fontWeight);
  const extraLabelTracking =
    role === 'label' &&
    flat?.textTransform === 'uppercase' &&
    flat?.letterSpacing === undefined
      ? { letterSpacing: widerTracking }
      : undefined;

  return extraLabelTracking
    ? [style, resolved, extraLabelTracking]
    : [style, resolved];
}

export const ThemedRNText = React.forwardRef<
  React.ComponentRef<typeof RNText>,
  TextProps
>(({ style, ...props }, ref) => {
  const theme = useTheme();
  const preset = theme.typography.fontFamily.preset ?? 'system';
  const widerTracking = theme.typography.letterSpacing.wider ?? 0.8;
  const resolvedStyle = computeThemedTextStyle(style, preset, widerTracking);

  return <RNText ref={ref} style={resolvedStyle} {...props} />;
});

ThemedRNText.displayName = 'ThemedRNText';

export const ThemedRNTextInput = React.forwardRef<
  React.ComponentRef<typeof RNTextInput>,
  TextInputProps
>(({ style, ...props }, ref) => {
  const theme = useTheme();
  const preset = theme.typography.fontFamily.preset ?? 'system';
  const widerTracking = theme.typography.letterSpacing.wider ?? 0.8;
  const flat = StyleSheet.flatten(style) as TextStyle | undefined;

  let resolvedStyle: TextInputProps['style'] = style;
  if (flat?.fontFamily) {
    if (!ICON_OR_SYSTEM_PATTERN.test(flat.fontFamily)) {
      const normalized = normalizeExplicitFontStyle(
        flat.fontFamily,
        flat.fontWeight,
      );
      resolvedStyle = [style, normalized];
    }
  } else if (preset && preset !== 'system') {
    const resolved = resolveFontStyle(preset, 'sans', flat?.fontWeight);
    const tracking =
      flat?.textTransform === 'uppercase' && flat?.letterSpacing === undefined
        ? { letterSpacing: widerTracking }
        : undefined;
    resolvedStyle = tracking ? [style, resolved, tracking] : [style, resolved];
  } else if (Platform.OS === 'web') {
    resolvedStyle = style;
  }

  return <RNTextInput ref={ref} style={resolvedStyle} {...props} />;
});

ThemedRNTextInput.displayName = 'ThemedRNTextInput';
