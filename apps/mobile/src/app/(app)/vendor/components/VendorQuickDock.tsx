import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Platform,
} from 'react-native';
import { useTheme } from '../../../../providers/ThemeProvider';
import AppIcon from '../../../../components/common/AppIcon';
import { haptics } from '../../../../utils/haptics';

interface VendorQuickDockProps {
  onNewShop: () => void;
  onBookings: () => void;
  onExplore: () => void;
}

export function VendorQuickDock({
  onNewShop,
  onBookings,
  onExplore,
}: VendorQuickDockProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      {/* 1. New Business / Property */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => {
          haptics.light();
          onNewShop();
        }}
        style={[
          styles.actionTile,
          {
            backgroundColor: theme.colors.primary,
            borderColor: theme.colors.primary,
          },
        ]}
      >
        <AppIcon
          name="plus-circle"
          size={16}
          color={theme.colors.textInverse}
        />
        <Text
          style={[styles.primaryBtnText, { color: theme.colors.textInverse }]}
        >
          + Add Business
        </Text>
      </TouchableOpacity>

      {/* 2. Reservations & Bookings */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => {
          haptics.light();
          onBookings();
        }}
        style={[
          styles.actionTile,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.borderLight,
          },
        ]}
      >
        <AppIcon name="calendar" size={16} color={theme.colors.info} />
        <Text
          style={[styles.secondaryBtnText, { color: theme.colors.textPrimary }]}
        >
          Bookings
        </Text>
      </TouchableOpacity>

      {/* 3. Explore Marketplace */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => {
          haptics.light();
          onExplore();
        }}
        style={[
          styles.actionTile,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.borderLight,
          },
        ]}
      >
        <AppIcon name="compass" size={16} color={theme.colors.warning} />
        <Text
          style={[styles.secondaryBtnText, { color: theme.colors.textPrimary }]}
        >
          Explore
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  actionTile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 14,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  primaryBtnText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  secondaryBtnText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
});
