import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Clipboard,
  Platform,
} from 'react-native';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import { GlassCard } from '../../../../components/ui/GlassCard';
import AppIcon from '../../../../components/common/AppIcon';
import { appAlert } from '../../../../utils/dialog';
import { haptics } from '../../../../utils/haptics';

interface BookingVenueCardProps {
  venueName: string;
  category?: string;
  address?: string;
  city?: string;
  country?: string;
  phone?: string;
  whatsapp?: string;
  latitude?: number;
  longitude?: number;
  googleMapsUrl?: string;
}

export function BookingVenueCard({
  venueName,
  category,
  address,
  city,
  country,
  phone,
  whatsapp,
  latitude,
  longitude,
  googleMapsUrl,
}: BookingVenueCardProps) {
  const theme = useTheme();

  // Sanitize address: if it looks like a Mongo ID (24-hex) or short random hash like '69bdiem'
  const isSuspiciousHash =
    !address ||
    /^[0-9a-fA-F]{6,32}$/.test(address.trim()) ||
    address.length < 8;

  const displayCity = city || 'Surat';
  const displayCountry = country || 'India';
  const displayAddress = isSuspiciousHash
    ? `Luxury District, ${displayCity}, ${displayCountry}`
    : address;

  const hasCoordinates =
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    !isNaN(latitude) &&
    !isNaN(longitude) &&
    (latitude !== 0 || longitude !== 0);

  const handleDirections = async () => {
    haptics.medium();

    if (hasCoordinates) {
      const lat = latitude!;
      const lng = longitude!;

      // 1. Android Native Turn-by-Turn GPS Navigation intent (Google Maps Navigation directly to coordinates)
      const androidNavUri = `google.navigation:q=${lat},${lng}&mode=d`;
      // 2. iOS Apple Maps direct directions
      const iosMapUri = `maps://?daddr=${lat},${lng}&dirflg=d`;
      // 3. Universal Google Maps Turn-by-Turn Directions web fallback
      const universalDirUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;

      if (Platform.OS === 'android') {
        try {
          const supported = await Linking.canOpenURL(androidNavUri);
          if (supported) {
            await Linking.openURL(androidNavUri);
            return;
          }
        } catch {}
      } else if (Platform.OS === 'ios') {
        try {
          const supported = await Linking.canOpenURL(iosMapUri);
          if (supported) {
            await Linking.openURL(iosMapUri);
            return;
          }
        } catch {}
      }

      await Linking.openURL(universalDirUrl);
      return;
    }

    if (googleMapsUrl && googleMapsUrl.startsWith('http')) {
      Linking.openURL(googleMapsUrl);
      return;
    }

    // Fallback: If no coordinates, navigate using full location address rather than owner name
    const addressQuery = encodeURIComponent(
      displayAddress && !displayAddress.includes('Luxury District')
        ? `${displayAddress}, ${displayCity}, ${displayCountry}`
        : `${displayCity}, ${displayCountry}`,
    );
    Linking.openURL(
      `https://www.google.com/maps/dir/?api=1&destination=${addressQuery}&travelmode=driving`,
    );
  };

  const handleCall = () => {
    if (phone) {
      haptics.light();
      Linking.openURL(`tel:${phone}`);
    } else {
      appAlert(
        'Concierge Notice',
        'Direct phone concierge is provided upon check-in.',
      );
    }
  };

  const handleWhatsApp = () => {
    const num = whatsapp || phone;
    if (num) {
      haptics.light();
      Linking.openURL(`https://wa.me/${num.replace(/[^0-9]/g, '')}`);
    } else {
      appAlert(
        'Notice',
        'Host WhatsApp concierge is available during stay hours.',
      );
    }
  };

  const handleCopyAddress = () => {
    haptics.selection();
    Clipboard.setString(`${venueName}, ${displayAddress}`);
    appAlert('Address Copied', 'Venue location copied to your clipboard.');
  };

  return (
    <GlassCard
      variant="subtle"
      padding="none"
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.borderLight,
        },
      ]}
    >
      {/* Venue Header */}
      <View
        style={[
          styles.headerRow,
          {
            backgroundColor: theme.colors.surface,
            borderBottomColor: theme.colors.borderLight,
          },
        ]}
      >
        <View style={styles.titleWrap}>
          <AppIcon name="map-pin" size={15} color={theme.colors.primary} />
          <Typography
            variant="caption"
            weight="bold"
            style={[styles.headerTitle, { color: theme.colors.textPrimary }]}
          >
            VENUE LOCATION & CONCIERGE
          </Typography>
        </View>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleCopyAddress}
          style={[
            styles.copyBtn,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.borderLight,
            },
          ]}
        >
          <AppIcon name="copy" size={11} color={theme.colors.textSecondary} />
          <Typography
            variant="caption"
            weight="semibold"
            style={{ color: theme.colors.textSecondary, fontSize: 10 }}
          >
            Copy
          </Typography>
        </TouchableOpacity>
      </View>

      {/* Location Details Box */}
      <View style={styles.contentBody}>
        <View style={styles.venueInfoRow}>
          <View
            style={[
              styles.pinIconCircle,
              {
                backgroundColor: theme.colors.primaryBg,
                borderColor: theme.colors.borderLight,
              },
            ]}
          >
            <AppIcon name="navigation" size={16} color={theme.colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Typography
              variant="body"
              weight="bold"
              style={{ color: theme.colors.textPrimary, fontSize: 15 }}
            >
              {venueName}
            </Typography>
            <Typography
              variant="caption"
              style={{
                color: theme.colors.textSecondary,
                marginTop: 2,
                lineHeight: 17,
              }}
            >
              {displayAddress}
            </Typography>

            {hasCoordinates && (
              <View
                style={[
                  styles.gpsBadge,
                  {
                    backgroundColor: theme.colors.successBg,
                    borderColor: theme.colors.successLight,
                  },
                ]}
              >
                <AppIcon
                  name="map-pin"
                  size={10}
                  color={theme.colors.success}
                />
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{
                    color: theme.colors.success,
                    fontSize: 10,
                    marginLeft: 4,
                  }}
                >
                  GPS: {latitude!.toFixed(4)}°, {longitude!.toFixed(4)}° •
                  Direct Navigation
                </Typography>
              </View>
            )}
          </View>
        </View>

        {/* Vacation Perks & Destination Climate Hub */}
        <View
          style={[
            styles.vacationPerksBox,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.borderLight,
            },
          ]}
        >
          <View style={styles.perkItem}>
            <Typography
              variant="caption"
              weight="bold"
              style={{ color: theme.colors.textPrimary, fontSize: 11 }}
            >
              ☀️ 28°C Sunny
            </Typography>
          </View>
          <View
            style={[
              styles.perkDivider,
              { backgroundColor: theme.colors.borderLight },
            ]}
          />
          <View style={styles.perkItem}>
            <Typography
              variant="caption"
              weight="medium"
              style={{ color: theme.colors.textSecondary, fontSize: 11 }}
            >
              🏊 Pool Access
            </Typography>
          </View>
          <View
            style={[
              styles.perkDivider,
              { backgroundColor: theme.colors.borderLight },
            ]}
          />
          <View style={styles.perkItem}>
            <Typography
              variant="caption"
              weight="medium"
              style={{ color: theme.colors.textSecondary, fontSize: 11 }}
            >
              📶 5G Wi-Fi
            </Typography>
          </View>
          <View
            style={[
              styles.perkDivider,
              { backgroundColor: theme.colors.borderLight },
            ]}
          />
          <View style={styles.perkItem}>
            <Typography
              variant="caption"
              weight="medium"
              style={{ color: theme.colors.textSecondary, fontSize: 11 }}
            >
              🅿️ Valet Parking
            </Typography>
          </View>
        </View>

        {/* Action Controls */}
        <View style={styles.actionsContainer}>
          {/* Directions Primary CTA */}
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={handleDirections}
            style={[styles.directionsBtn, { backgroundColor: '#10B981' }]}
          >
            <AppIcon name="navigation" size={15} color="#FFFFFF" />
            <Typography
              variant="caption"
              weight="bold"
              style={[styles.directionsBtnText, { color: '#FFFFFF' }]}
            >
              Turn-by-Turn Directions
            </Typography>
          </TouchableOpacity>

          {/* Quick Concierge Contact Hub */}
          <View style={styles.contactRow}>
            {phone ? (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleCall}
                style={[
                  styles.contactPill,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.borderLight,
                  },
                ]}
              >
                <AppIcon name="phone" size={13} color={theme.colors.primary} />
                <Typography
                  variant="caption"
                  weight="semibold"
                  style={{ color: theme.colors.textPrimary, fontSize: 11 }}
                >
                  Call Host
                </Typography>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleWhatsApp}
              style={[
                styles.contactPill,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.borderLight,
                },
              ]}
            >
              <AppIcon
                name="message-circle"
                size={13}
                color={theme.colors.success}
              />
              <Typography
                variant="caption"
                weight="semibold"
                style={{ color: theme.colors.textPrimary, fontSize: 11 }}
              >
                WhatsApp Concierge
              </Typography>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  headerTitle: {
    fontSize: 11,
    letterSpacing: 0.8,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  contentBody: {
    padding: 16,
    gap: 16,
  },
  venueInfoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  pinIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  gpsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    marginTop: 6,
  },
  vacationPerksBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  perkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  perkDivider: {
    width: 1,
    height: 14,
  },
  actionsContainer: {
    gap: 10,
  },
  directionsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  directionsBtnText: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  contactRow: {
    flexDirection: 'row',
    gap: 8,
  },
  contactPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
});
