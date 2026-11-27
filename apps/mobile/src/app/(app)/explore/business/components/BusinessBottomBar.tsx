import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import { Button } from '../../../../../components/ui/Button';
import AppIcon from '../../../../../components/common/AppIcon';
import { haptics } from '../../../../../utils/haptics';

interface BusinessBottomBarProps {
  insetsBottom: number;
  startingPriceMinor?: number;
  isOwnListing?: boolean;
  isPreviewAsCustomer?: boolean;
  onCall: () => void;
  onWhatsApp: () => void;
  onMessage?: () => void;
  onDirections: () => void;
  onRequestBooking: () => void;
  onPreviewAsCustomer?: () => void;
  onManageListing?: () => void;
}

export function BusinessBottomBar({
  insetsBottom,
  startingPriceMinor,
  isOwnListing = false,
  isPreviewAsCustomer = false,
  onCall,
  onWhatsApp,
  onMessage,
  onDirections,
  onRequestBooking,
  onPreviewAsCustomer,
  onManageListing,
}: BusinessBottomBarProps) {
  const theme = useTheme();

  const formattedPrice =
    startingPriceMinor != null && startingPriceMinor > 0
      ? `₹${(startingPriceMinor / 100).toLocaleString('en-IN')}`
      : null;

  return (
    <View
      style={[
        styles.floatingContainer,
        {
          bottom:
            Math.max(insetsBottom, 16) + (Platform.OS === 'ios' ? 14 : 12),
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.borderLight,
        },
      ]}
    >
      {/* Quick Concierge Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => {
            haptics.light();
            onCall();
          }}
          style={[
            styles.actionCircleBtn,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.borderLight,
            },
          ]}
          accessibilityLabel="Call Host"
        >
          <AppIcon name="phone" size={17} color={theme.colors.textPrimary} />
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => {
            haptics.light();
            onWhatsApp();
          }}
          style={[
            styles.actionCircleBtn,
            {
              backgroundColor: theme.colors.successLight,
              borderColor: theme.colors.successBorder,
            },
          ]}
          accessibilityLabel="WhatsApp Host"
        >
          <AppIcon
            name="message-circle"
            size={17}
            color={theme.colors.success}
          />
        </TouchableOpacity>

        {!isOwnListing && onMessage ? (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => {
              haptics.light();
              onMessage();
            }}
            style={[
              styles.actionCircleBtn,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.borderLight,
              },
            ]}
            accessibilityLabel="In-app Message Host"
          >
            <AppIcon name="mail" size={17} color={theme.colors.accent} />
          </TouchableOpacity>
        ) : null}

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => {
            haptics.light();
            onDirections();
          }}
          style={[
            styles.actionCircleBtn,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.borderLight,
            },
          ]}
          accessibilityLabel="Get Directions"
        >
          <AppIcon
            name="navigation"
            size={17}
            color={theme.colors.textPrimary}
          />
        </TouchableOpacity>
      </View>

      {/* Starting Rate or Primary CTA */}
      <View style={styles.ctaWrap}>
        {formattedPrice && (
          <View style={styles.pricePreviewCol}>
            <Text
              style={[styles.fromText, { color: theme.colors.textSecondary }]}
            >
              From
            </Text>
            <Text
              style={[
                styles.rateText,
                {
                  color: theme.colors.textPrimary,
                  fontWeight: '800',
                },
              ]}
            >
              {formattedPrice}
            </Text>
          </View>
        )}

        {isOwnListing ? (
          <View style={styles.ownerActionsRow}>
            <View
              style={[
                styles.ownListingPill,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.borderLight,
                },
              ]}
            >
              <AppIcon
                name="shield"
                size={13}
                color={theme.colors.textSecondary}
              />
              <Text
                style={[
                  styles.ownListingPillText,
                  { color: theme.colors.textSecondary },
                ]}
                numberOfLines={1}
              >
                {isPreviewAsCustomer ? 'Preview Mode' : 'This is your business'}
              </Text>
            </View>
            {isPreviewAsCustomer && onManageListing ? (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  haptics.selection();
                  onManageListing();
                }}
                style={[
                  styles.previewCtaBtn,
                  { backgroundColor: theme.colors.primary },
                ]}
              >
                <Text
                  style={[
                    styles.previewCtaText,
                    { color: theme.colors.textInverse },
                  ]}
                >
                  Manage
                </Text>
              </TouchableOpacity>
            ) : onPreviewAsCustomer ? (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  haptics.selection();
                  onPreviewAsCustomer();
                }}
                style={[
                  styles.previewCtaBtn,
                  { backgroundColor: theme.colors.primary },
                ]}
              >
                <Text
                  style={[
                    styles.previewCtaText,
                    { color: theme.colors.textInverse },
                  ]}
                >
                  Preview
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              haptics.selection();
              onRequestBooking();
            }}
            style={styles.reserveCtaBtn}
          >
            <Text style={styles.reserveCtaText}>Reserve Stay</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 36,
    borderWidth: 1,
    zIndex: 100,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.16,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  quickActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  ctaWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
  },
  pricePreviewCol: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingLeft: 4,
  },
  fromText: {
    fontSize: 10,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  rateText: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  reserveCtaBtn: {
    flex: 1,
    backgroundColor: '#059669',
    borderRadius: 24,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#059669',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  reserveCtaText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  ownerActionsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
  },
  ownListingPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 10,
  },
  ownListingPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  previewCtaBtn: {
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  previewCtaText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
