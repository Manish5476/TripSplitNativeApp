import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { tabularNumbersStyle } from '@tripsplit/design-system';
import { useTheme } from '../../providers/ThemeProvider';
import { Badge } from '../ui/Badge';
import AppIcon from '../common/AppIcon';
import { formatAmount } from '../../utils/formatters';
import { haptics } from '../../utils/haptics';
import type { BookingPriceBreakdown } from '../../types/local.types';

interface PriceDetailsAccordionProps {
  breakdown: BookingPriceBreakdown;
  defaultExpanded?: boolean;
  isLockedHold?: boolean;
  holdCountdownText?: string | null;
}

const TABULAR_NUMS = tabularNumbersStyle ?? {
  fontVariant: ['tabular-nums'] as const,
  fontWeight: '700' as const,
};

export function PriceDetailsAccordion({
  breakdown,
  defaultExpanded = false,
  isLockedHold = false,
  holdCountdownText,
}: PriceDetailsAccordionProps) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(defaultExpanded);

  const currency = breakdown.currency || 'INR';
  const unitPriceMinor =
    breakdown.unitPriceMinor ?? breakdown.subtotalMinor ?? 0;
  const unitsCount = Math.max(1, breakdown.unitsCount || 1);
  const durationCount = Math.max(1, breakdown.durationCount || 1);
  const subtotalMinor =
    breakdown.subtotalMinor ?? unitPriceMinor * unitsCount * durationCount;
  const taxMinor = breakdown.taxMinor ?? 0;
  const discountMinor = breakdown.discountMinor ?? 0;
  const platformFeeMinor = breakdown.platformFeeMinor ?? 0;
  const convenienceFeeMinor = breakdown.convenienceFeeMinor ?? 0;
  const totalMinor =
    breakdown.travelerPaysMinor ??
    breakdown.totalMinor ??
    subtotalMinor + taxMinor;
  const isZeroFee = platformFeeMinor === 0 && convenienceFeeMinor === 0;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
      ]}
    >
      <Pressable
        onPress={() => {
          haptics.selection();
          setExpanded(prev => !prev);
        }}
        accessibilityRole="button"
        accessibilityLabel="Toggle price details"
        style={styles.headerRow}
      >
        <View style={styles.headerLeft}>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            Price Details
          </Text>
          {isZeroFee ? (
            <Badge label="Platform Fee: ₹0" variant="success" />
          ) : null}
          {isLockedHold && holdCountdownText ? (
            <View
              style={[
                styles.holdPill,
                {
                  backgroundColor: theme.colors.successBg,
                  borderColor: theme.colors.successBorder,
                },
              ]}
            >
              <AppIcon name="clock" size={11} color={theme.colors.success} />
              <Text
                style={[
                  styles.holdText,
                  TABULAR_NUMS,
                  { color: theme.colors.success },
                ]}
              >
                {holdCountdownText}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.headerRight}>
          <Text
            style={[
              styles.headerTotal,
              TABULAR_NUMS,
              { color: theme.colors.textPrimary },
            ]}
          >
            {formatAmount(Math.round(totalMinor / 100), currency)}
          </Text>
          <AppIcon
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={16}
            color={theme.colors.textSecondary}
          />
        </View>
      </Pressable>

      {expanded ? (
        <View style={styles.body}>
          <View
            style={[styles.divider, { backgroundColor: theme.colors.border }]}
          />

          <View style={styles.row}>
            <Text
              style={[styles.rowLabel, { color: theme.colors.textSecondary }]}
            >
              {formatAmount(Math.round(unitPriceMinor / 100), currency)} ×{' '}
              {unitsCount} {breakdown.unitLabel || 'unit'} × {durationCount}{' '}
              {breakdown.durationLabel || 'night'}
            </Text>
            <Text
              style={[
                styles.rowVal,
                TABULAR_NUMS,
                { color: theme.colors.textPrimary },
              ]}
            >
              {formatAmount(Math.round(subtotalMinor / 100), currency)}
            </Text>
          </View>

          <View style={styles.row}>
            <Text
              style={[styles.rowLabel, { color: theme.colors.textSecondary }]}
            >
              Taxes & GST
              {breakdown.sacHsnCode ? ` (SAC ${breakdown.sacHsnCode})` : ''}
            </Text>
            <Text
              style={[
                styles.rowVal,
                TABULAR_NUMS,
                { color: theme.colors.textPrimary },
              ]}
            >
              {formatAmount(Math.round(taxMinor / 100), currency)}
            </Text>
          </View>

          {discountMinor > 0 ? (
            <View style={styles.row}>
              <Text style={[styles.rowLabel, { color: theme.colors.success }]}>
                Promo / Direct Discount
              </Text>
              <Text
                style={[
                  styles.rowVal,
                  TABULAR_NUMS,
                  { color: theme.colors.success },
                ]}
              >
                -{formatAmount(Math.round(discountMinor / 100), currency)}
              </Text>
            </View>
          ) : null}

          <View style={styles.row}>
            <Text
              style={[styles.rowLabel, { color: theme.colors.textSecondary }]}
            >
              Platform Fee
            </Text>
            <Text
              style={[
                styles.rowVal,
                TABULAR_NUMS,
                {
                  color: isZeroFee
                    ? theme.colors.success
                    : theme.colors.textPrimary,
                },
              ]}
            >
              {isZeroFee
                ? `${currency === 'INR' ? '₹' : ''}0`
                : formatAmount(
                    Math.round((platformFeeMinor + convenienceFeeMinor) / 100),
                    currency,
                  )}
            </Text>
          </View>

          <View
            style={[styles.divider, { backgroundColor: theme.colors.border }]}
          />

          <View style={styles.row}>
            <Text
              style={[styles.totalLabel, { color: theme.colors.textPrimary }]}
            >
              {isLockedHold ? 'Locked Total' : 'Estimated Total'}
            </Text>
            <Text
              style={[
                styles.totalVal,
                TABULAR_NUMS,
                { color: theme.colors.primary },
              ]}
            >
              {formatAmount(Math.round(totalMinor / 100), currency)}
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
  },
  holdPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  holdText: {
    fontSize: 11,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerTotal: {
    fontSize: 15,
  },
  body: {
    marginTop: 10,
    gap: 8,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  rowLabel: {
    fontSize: 13,
    flex: 1,
  },
  rowVal: {
    fontSize: 13,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  totalVal: {
    fontSize: 16,
  },
});
