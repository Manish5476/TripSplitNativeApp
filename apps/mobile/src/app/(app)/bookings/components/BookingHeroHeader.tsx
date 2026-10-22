import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import AppIcon from '../../../../components/common/AppIcon';
import { BookingRequest, Business } from '../../../../types/local.types';
import { haptics } from '../../../../utils/haptics';

interface BookingHeroHeaderProps {
  booking: BookingRequest;
  business?: Business | null;
  onBack: () => void;
}

const CATEGORY_META: Record<
  string,
  { label: string; emoji: string; fallbackImage: string }
> = {
  stay: {
    label: 'Luxury Stay',
    emoji: '🏨',
    fallbackImage:
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&auto=format&fit=crop&q=80',
  },
  hotel: {
    label: 'Boutique Hotel',
    emoji: '🏨',
    fallbackImage:
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&auto=format&fit=crop&q=80',
  },
  resort: {
    label: 'Exclusive Resort & Spa',
    emoji: '🌴',
    fallbackImage:
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200&auto=format&fit=crop&q=80',
  },
  homestay: {
    label: 'Heritage Sanctuary',
    emoji: '🏡',
    fallbackImage:
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&auto=format&fit=crop&q=80',
  },
  dining: {
    label: 'Fine Dining & Lounge',
    emoji: '🍽️',
    fallbackImage:
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&auto=format&fit=crop&q=80',
  },
  rental: {
    label: 'Private Vehicle & Mobility',
    emoji: '🚗',
    fallbackImage:
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&auto=format&fit=crop&q=80',
  },
  activity: {
    label: 'Curated Adventure & Tour',
    emoji: '🏄',
    fallbackImage:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop&q=80',
  },
};

export function BookingHeroHeader({
  booking,
  business,
  onBack,
}: BookingHeroHeaderProps) {
  const theme = useTheme();

  const rawCat = (
    booking?.businessCategory ||
    business?.category ||
    'stay'
  ).toLowerCase();
  const meta = CATEGORY_META[rawCat] || CATEGORY_META.stay;

  // Filter out arbitrary appliance / washing machine uploads from hero banner
  const isSuspiciousHeroImage = (url?: string) => {
    if (!url) return true;
    const lower = url.toLowerCase();
    return (
      lower.includes('washing') ||
      lower.includes('haier') ||
      lower.includes('appliance') ||
      lower.includes('machine') ||
      lower.includes('laundry') ||
      lower.includes('dryer')
    );
  };

  const candidateCovers: string[] = [
    (business as any)?.coverImageUrl,
    (booking as any)?.service?.images?.[0]?.url,
    (booking as any)?.business?.coverImageUrl,
    ...((business as any)?.media || []).map((m: any) => m?.url),
  ].filter(Boolean);

  const cleanCover = candidateCovers.find(url => !isSuspiciousHeroImage(url));
  const coverUrl = cleanCover || meta.fallbackImage;

  const normalizedStatus = (booking?.status || '').toUpperCase();

  const getStatusBadge = () => {
    switch (normalizedStatus) {
      case 'ACCEPTED':
      case 'CONFIRMED':
        return {
          label: 'CONFIRMED RESERVATION',
          color: theme.colors.success,
          bg: theme.colors.successBg,
          border: theme.colors.successBorder || theme.colors.successLight,
          dot: theme.colors.success,
        };
      case 'REQUESTED':
      case 'PENDING':
        return {
          label: 'AWAITING HOST ACCEPTANCE',
          color: theme.colors.warning,
          bg: theme.colors.warningBg,
          border: theme.colors.warningLight,
          dot: theme.colors.warning,
        };
      case 'COMPLETED':
        return {
          label: 'ITINERARY COMPLETED',
          color: theme.colors.primary,
          bg: theme.colors.primaryBg,
          border: theme.colors.borderLight,
          dot: theme.colors.primary,
        };
      case 'CANCELLED':
      case 'DECLINED':
      case 'REJECTED':
        return {
          label:
            normalizedStatus === 'REJECTED'
              ? 'RESERVATION REJECTED'
              : normalizedStatus === 'DECLINED'
                ? 'RESERVATION DECLINED'
                : 'CANCELLED',
          color: theme.colors.danger,
          bg: theme.colors.dangerBg,
          border: theme.colors.dangerLight,
          dot: theme.colors.danger,
        };
      default:
        return {
          label: normalizedStatus || 'ACTIVE',
          color: theme.colors.info,
          bg: theme.colors.infoBg,
          border: theme.colors.infoLight,
          dot: theme.colors.info,
        };
    }
  };

  const status = getStatusBadge();
  const venueTitle =
    booking?.businessName ||
    business?.businessName ||
    (business as any)?.name ||
    'Verified Luxury Partner';

  return (
    <View style={styles.heroContainer}>
      {/* High-res Venue Imagery */}
      <Image
        source={{ uri: coverUrl }}
        style={styles.heroImage}
        resizeMode="cover"
      />

      {/* Deep cinematic gradient backdrop for crystal clear text readability */}
      <LinearGradient
        colors={[
          'rgba(0, 0, 0, 0.55)',
          'rgba(0, 0, 0, 0.25)',
          'rgba(0, 0, 0, 0.85)',
          'rgba(9, 9, 11, 0.98)',
        ]}
        locations={[0, 0.35, 0.75, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Top Floating Controls */}
      <View style={styles.topNavRow}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.light();
            onBack();
          }}
          style={styles.navIconBtn}
        >
          <AppIcon name="arrow-left" size={18} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Reference Code Pill */}
        <View style={styles.refPill}>
          <AppIcon name="ticket" size={12} color="#FFFFFF" />
          <Typography variant="caption" weight="bold" style={styles.refText}>
            #{booking?.bookingReference || 'RESERVATION'}
          </Typography>
        </View>
      </View>

      {/* Hero Body Content */}
      <View style={styles.heroContent}>
        {/* Category Pill & Glowing Status Badge */}
        <View style={styles.badgeRow}>
          <View style={styles.categoryBadge}>
            <Typography
              variant="caption"
              weight="bold"
              style={styles.categoryText}
            >
              {meta.emoji} {meta.label.toUpperCase()}
            </Typography>
          </View>

          <View style={styles.vacationVibeBadge}>
            <Typography
              variant="caption"
              weight="bold"
              style={styles.vacationVibeText}
            >
              ✨ VACATION PASS
            </Typography>
          </View>

          <View
            style={[
              styles.statusPill,
              { backgroundColor: status.bg, borderColor: status.border },
            ]}
          >
            <View style={[styles.statusDot, { backgroundColor: status.dot }]} />
            <Typography
              variant="caption"
              weight="bold"
              style={[styles.statusText, { color: status.color }]}
            >
              {status.label}
            </Typography>
          </View>
        </View>

        {/* Venue Title */}
        <Typography
          variant="h2"
          weight="bold"
          style={styles.heroTitle}
          numberOfLines={2}
        >
          {venueTitle}
        </Typography>

        {/* Verified Trust Strip */}
        <View style={styles.trustStrip}>
          <View style={styles.verifiedRow}>
            <AppIcon name="shield" size={13} color={theme.colors.success} />
            <Typography
              variant="caption"
              weight="medium"
              style={styles.trustText}
            >
              Wakeru Verified Partner
            </Typography>
          </View>
          <Typography variant="caption" style={styles.trustDivider}>
            •
          </Typography>
          <View style={styles.verifiedRow}>
            <AppIcon name="star" size={12} color={theme.colors.warning} />
            <Typography
              variant="caption"
              weight="bold"
              style={styles.trustText}
            >
              {business?.rating
                ? `${business.rating.toFixed(1)} / 5`
                : 'Luxury Certified'}
            </Typography>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroContainer: {
    height: 320,
    width: '100%',
    position: 'relative',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 20,
  },
  heroImage: {
    ...StyleSheet.absoluteFill,
  },
  topNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  navIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  refPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  refText: {
    color: '#FFFFFF',
    letterSpacing: 0.8,
    fontSize: 11,
    fontFamily: Platform.select({
      ios: 'Menlo',
      android: 'monospace',
      default: 'monospace',
    }),
  },
  heroContent: {
    gap: 10,
    zIndex: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  categoryText: {
    color: '#FFFFFF',
    letterSpacing: 0.6,
    fontSize: 10,
  },
  vacationVibeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(56, 189, 248, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.4)',
  },
  vacationVibeText: {
    color: '#38BDF8',
    letterSpacing: 0.8,
    fontSize: 10,
    fontWeight: '800',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 10,
    letterSpacing: 0.6,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.4,
  },
  trustStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  trustText: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 12,
  },
  trustDivider: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 12,
  },
});
