import React from 'react';
import { View, StyleSheet, Text, Platform } from 'react-native';
import { useTheme } from '../../../../providers/ThemeProvider';
import AppIcon from '../../../../components/common/AppIcon';

interface VendorKpiBarProps {
  totalCount: number;
  verifiedCount: number;
  pendingCount: number;
}

export function VendorKpiBar({
  totalCount,
  verifiedCount,
  pendingCount,
}: VendorKpiBarProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      {/* 1. Total Properties */}
      <View
        style={[
          styles.kpiCard,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.borderLight,
          },
        ]}
      >
        <View style={styles.topRow}>
          <Text
            style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}
          >
            LISTINGS
          </Text>
          <View
            style={[
              styles.iconDot,
              { backgroundColor: theme.colors.primaryBg },
            ]}
          >
            <AppIcon
              name="store"
              size={13}
              color={theme.colors.textSecondary}
            />
          </View>
        </View>
        <Text style={[styles.kpiValue, { color: theme.colors.textPrimary }]}>
          {totalCount}
        </Text>
        <Text style={[styles.kpiSub, { color: theme.colors.textSecondary }]}>
          Total Properties
        </Text>
      </View>

      {/* 2. Live & Verified */}
      <View
        style={[
          styles.kpiCard,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.borderLight,
          },
        ]}
      >
        <View style={styles.topRow}>
          <Text style={[styles.kpiLabel, { color: theme.colors.success }]}>
            LIVE
          </Text>
          <View
            style={[
              styles.iconDot,
              { backgroundColor: theme.colors.successBg },
            ]}
          >
            <AppIcon
              name="check-circle"
              size={13}
              color={theme.colors.success}
            />
          </View>
        </View>
        <Text style={[styles.kpiValue, { color: theme.colors.success }]}>
          {verifiedCount}
        </Text>
        <Text style={[styles.kpiSub, { color: theme.colors.textSecondary }]}>
          Verified Active
        </Text>
      </View>

      {/* 3. Under Audit */}
      <View
        style={[
          styles.kpiCard,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.borderLight,
          },
        ]}
      >
        <View style={styles.topRow}>
          <Text
            style={[
              styles.kpiLabel,
              {
                color:
                  pendingCount > 0
                    ? theme.colors.warning
                    : theme.colors.textSecondary,
              },
            ]}
          >
            REVIEW
          </Text>
          <View
            style={[
              styles.iconDot,
              { backgroundColor: theme.colors.warningBg },
            ]}
          >
            <AppIcon name="clock" size={13} color={theme.colors.warning} />
          </View>
        </View>
        <Text
          style={[
            styles.kpiValue,
            {
              color:
                pendingCount > 0
                  ? theme.colors.warning
                  : theme.colors.textPrimary,
            },
          ]}
        >
          {pendingCount}
        </Text>
        <Text style={[styles.kpiSub, { color: theme.colors.textSecondary }]}>
          Pending Audit
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  kpiCard: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  kpiLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  iconDot: {
    width: 24,
    height: 24,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  kpiSub: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
  },
});
