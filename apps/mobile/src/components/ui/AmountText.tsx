import React from 'react';
import { Text, StyleProp, TextStyle } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import {
  tabularNumbersStyle,
  typeScale,
  resolveFontStyle,
} from '@tripsplit/design-system';
import { safeFormatCurrency } from '../../utils/formatters';

export type AmountPolarity = 'auto' | 'positive' | 'negative' | 'neutral';

export interface AmountTextProps {
  amount: number;
  currency?: string;
  polarity?: AmountPolarity;
  showSign?: boolean;
  variant?: keyof typeof typeScale;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}

export function AmountText({
  amount,
  currency = 'INR',
  polarity = 'auto',
  showSign = false,
  variant = 'heading',
  style,
  numberOfLines = 1,
}: AmountTextProps) {
  const theme = useTheme();
  const numeric = Number.isFinite(amount) ? amount : 0;

  const resolvedPolarity: Exclude<AmountPolarity, 'auto'> =
    polarity !== 'auto'
      ? polarity
      : numeric > 0.009
        ? 'positive'
        : numeric < -0.009
          ? 'negative'
          : 'neutral';

  const color =
    resolvedPolarity === 'positive'
      ? theme.colors.positive
      : resolvedPolarity === 'negative'
        ? theme.colors.negative
        : theme.colors.textPrimary;

  const absFormatted = safeFormatCurrency(Math.abs(numeric), currency);
  const prefix =
    showSign && numeric > 0.009 ? '+' : numeric < -0.009 ? '-' : '';

  const resolvedFont = resolveFontStyle(
    theme.typography.fontFamily.preset ?? 'system',
    variant === 'display' || variant === 'title' || variant === 'heading'
      ? 'display'
      : variant === 'micro'
        ? 'label'
        : 'sans',
    typeScale[variant]?.fontWeight ?? '700',
  );

  return (
    <Text
      numberOfLines={numberOfLines}
      style={[
        typeScale[variant],
        resolvedFont,
        tabularNumbersStyle,
        { color },
        style,
      ]}
    >
      {`${prefix}${absFormatted}`}
    </Text>
  );
}
