import React from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../../../../providers/ThemeProvider';
import AppIcon from '../../../../components/common/AppIcon';
import { haptics } from '../../../../utils/haptics';

interface VendorQuickDockProps {
  onNewShop: () => void;
  onBookings: () => void;
  onExplore: () => void;
  onPayouts?: () => void;
  onOrganization?: () => void;
}

export function VendorQuickDock({
  onNewShop,
  onBookings,
  onExplore,
  onPayouts,
  onOrganization,
}: VendorQuickDockProps) {
  const theme = useTheme();

  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.light();
            onNewShop();
          }}
          style={[
            styles.actionTile,
            {
              backgroundColor: theme.colors.businessAccent,
              borderColor: theme.colors.businessAccent,
            },
          ]}
        >
          <AppIcon
            name="plus-circle"
            size={16}
            color={theme.colors.businessAccentOn}
          />
          <Text
            style={[
              styles.primaryBtnText,
              { color: theme.colors.businessAccentOn },
            ]}
          >
            + Add Business
          </Text>
        </TouchableOpacity>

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
            style={[
              styles.secondaryBtnText,
              { color: theme.colors.textPrimary },
            ]}
          >
            Bookings
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.container}>
        {onPayouts ? (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              haptics.light();
              onPayouts();
            }}
            style={[
              styles.actionTile,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.borderLight,
              },
            ]}
          >
            <AppIcon
              name="wallet"
              size={16}
              color={theme.colors.businessAccent}
            />
            <Text
              style={[
                styles.secondaryBtnText,
                { color: theme.colors.textPrimary },
              ]}
            >
              Payouts & Wallet
            </Text>
          </TouchableOpacity>
        ) : null}

        {onOrganization ? (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              haptics.light();
              onOrganization();
            }}
            style={[
              styles.actionTile,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.borderLight,
              },
            ]}
          >
            <AppIcon name="briefcase" size={16} color={theme.colors.positive} />
            <Text
              style={[
                styles.secondaryBtnText,
                { color: theme.colors.textPrimary },
              ]}
            >
              Brand & Org
            </Text>
          </TouchableOpacity>
        ) : (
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
              style={[
                styles.secondaryBtnText,
                { color: theme.colors.textPrimary },
              ]}
            >
              Explore
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 10,
    marginBottom: 16,
  },
  container: {
    flexDirection: 'row',
    gap: 10,
  },
  actionTile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 12,
    paddingHorizontal: 10,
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
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
});
