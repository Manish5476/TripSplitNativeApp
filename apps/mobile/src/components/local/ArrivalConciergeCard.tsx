import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Linking,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from '../ui/Typography';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import AppIcon from '../common/AppIcon';
import { IStop } from '../../types/trip.types';
import { useNearbyBusinesses } from '../../hooks/useLocal';
import { formatAmount } from '../../utils/formatters';
import { haptics } from '../../utils/haptics';

interface ArrivalConciergeCardProps {
  tripId: string;
  stop: IStop;
  distanceKm: number;
  matchedBooking?: any;
  onDismiss: () => void;
  onOpenExplore?: () => void;
}

export function ArrivalConciergeCard({
  tripId,
  stop,
  distanceKm,
  matchedBooking,
  onDismiss,
  onOpenExplore,
}: ArrivalConciergeCardProps) {
  const theme = useTheme();

  const stopLat = stop.location?.lat ?? (stop as any)?.latitude;
  const stopLng = stop.location?.lng ?? (stop as any)?.longitude;

  // Fetch top 3 nearby verified places around arrival coordinates
  const { data: nearby = [] } = useNearbyBusinesses(
    typeof stopLat === 'number' ? stopLat : undefined,
    typeof stopLng === 'number' ? stopLng : undefined,
    5,
  );
  const topSpots = nearby.slice(0, 3);

  const handleOpenDirections = (
    bizName: string,
    lat?: number,
    lng?: number,
  ) => {
    haptics.light();
    const targetLat = lat ?? stopLat;
    const targetLng = lng ?? stopLng;
    if (typeof targetLat !== 'number' || typeof targetLng !== 'number') return;

    const label = encodeURIComponent(bizName);
    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${targetLat},${targetLng}`,
      android: `geo:0,0?q=${targetLat},${targetLng}(${label})`,
      default: `https://www.google.com/maps/search/?api=1&query=${targetLat},${targetLng}`,
    });

    Linking.openURL(url!).catch(() => {
      Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${targetLat},${targetLng}`,
      );
    });
  };

  return (
    <Card variant="outlined" padding={16} style={styles.card}>
      {/* Header with Arrival Badge and Dismiss button */}
      <View style={styles.headerRow}>
        <View style={styles.badgeRow}>
          <Badge label="🎉 WELCOME CONCIERGE" variant="verified" />
          <Typography
            variant="caption"
            weight="bold"
            style={{ color: theme.colors.accent, marginLeft: 6 }}
          >
            📍 {distanceKm.toFixed(1)} km away
          </Typography>
        </View>

        <TouchableOpacity
          onPress={() => {
            haptics.light();
            onDismiss();
          }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={styles.closeBtn}
          accessibilityLabel="Dismiss arrival concierge"
        >
          <AppIcon name="x" size={16} color={theme.colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Welcome Title */}
      <Typography
        variant="h3"
        weight="bold"
        style={{ color: theme.colors.textPrimary, marginTop: 4 }}
      >
        Welcome to {stop.name}! 🏔️
      </Typography>
      <Typography
        variant="caption"
        style={{ color: theme.colors.textSecondary, marginTop: 2 }}
      >
        You've reached your itinerary stop. Here are your arrival essentials:
      </Typography>

      {/* Booked Stay / Activity Shortcut */}
      {matchedBooking && (
        <View
          style={[
            styles.bookedStayCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.borderLight,
            },
          ]}
        >
          <View style={styles.stayTopRow}>
            <View
              style={[
                styles.stayIconBox,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <AppIcon name="home" size={16} color={theme.colors.accent} />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Typography
                  variant="body"
                  weight="bold"
                  numberOfLines={1}
                  style={{ color: theme.colors.textPrimary }}
                >
                  {matchedBooking.businessName || 'Booked Stay'}
                </Typography>
                <Badge label="Confirmed" variant="success" />
              </View>
              <Typography
                variant="caption"
                style={{ color: theme.colors.textTertiary, marginTop: 2 }}
              >
                Ref #{matchedBooking.bookingReference} • Reserved via Wakeru
                Local
              </Typography>
            </View>
          </View>

          <View style={styles.stayActionsRow}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {
                haptics.medium();
                const targetResId =
                  matchedBooking.reservation?.id || matchedBooking.id;
                router.push(`/(app)/reservations/${targetResId}` as any);
              }}
              style={[
                styles.stayPassBtn,
                { backgroundColor: theme.colors.accent },
              ]}
            >
              <AppIcon
                name="shield-check"
                size={14}
                color={theme.colors.accentOn}
              />
              <Typography
                variant="caption"
                weight="bold"
                style={{ color: theme.colors.accentOn, marginLeft: 5 }}
              >
                View Check-In Pass
              </Typography>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() =>
                handleOpenDirections(
                  matchedBooking.businessName || stop.name,
                  matchedBooking.businessLatitude,
                  matchedBooking.businessLongitude,
                )
              }
              style={[
                styles.stayDirBtn,
                {
                  borderColor: theme.colors.border,
                  backgroundColor: theme.colors.surfaceElevated,
                },
              ]}
            >
              <AppIcon
                name="navigation"
                size={14}
                color={theme.colors.accent}
              />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Top Nearby Recommendations */}
      {topSpots.length > 0 && (
        <View style={styles.spotsSection}>
          <Typography
            variant="caption"
            weight="bold"
            style={{
              color: theme.colors.textPrimary,
              letterSpacing: 0.5,
              marginBottom: 8,
            }}
          >
            TOP PICKS NEAR YOUR ARRIVAL POINT
          </Typography>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.spotsScroll}
          >
            {topSpots.map((spot: any) => {
              const coverMedia =
                spot.media?.find(
                  (m: any) =>
                    m.mediaType === 'cover' ||
                    m.moderationStatus === 'APPROVED',
                ) || spot.media?.[0];
              const imageUrl =
                coverMedia?.url ||
                'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400';

              return (
                <TouchableOpacity
                  key={spot.id}
                  activeOpacity={0.8}
                  onPress={() => {
                    haptics.light();
                    router.push(`/(app)/explore/business/${spot.id}` as any);
                  }}
                  style={[
                    styles.spotCard,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.borderLight,
                    },
                  ]}
                >
                  <Image
                    source={{ uri: imageUrl }}
                    style={styles.spotImage}
                    resizeMode="cover"
                  />
                  <View style={styles.spotDetails}>
                    <Typography
                      variant="caption"
                      weight="bold"
                      numberOfLines={1}
                      style={{ color: theme.colors.textPrimary }}
                    >
                      {spot.businessName}
                    </Typography>

                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: 4,
                      }}
                    >
                      <Typography
                        variant="caption"
                        style={{
                          color: theme.colors.accent,
                          fontSize: 10,
                          fontWeight: '700',
                        }}
                      >
                        {spot.category}
                      </Typography>
                      {spot.rating !== undefined && (
                        <View
                          style={{ flexDirection: 'row', alignItems: 'center' }}
                        >
                          <AppIcon name="star" size={10} color="#F59E0B" />
                          <Typography
                            variant="caption"
                            weight="bold"
                            style={{
                              color: theme.colors.textPrimary,
                              fontSize: 10,
                              marginLeft: 2,
                            }}
                          >
                            {spot.rating.toFixed(1)}
                          </Typography>
                        </View>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Footer Navigation Action */}
      <View style={styles.footerRow}>
        <TouchableOpacity
          onPress={() => {
            haptics.selection();
            if (onOpenExplore) {
              onOpenExplore();
            } else {
              router.push('/(app)/explore' as any);
            }
          }}
          style={styles.exploreLink}
        >
          <Typography
            variant="caption"
            weight="bold"
            style={{ color: theme.colors.accent }}
          >
            Explore all in {stop.name} →
          </Typography>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            haptics.light();
            onDismiss();
          }}
          style={styles.settledBtn}
        >
          <Typography
            variant="caption"
            style={{ color: theme.colors.textTertiary }}
          >
            I'm Settled
          </Typography>
        </TouchableOpacity>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  closeBtn: {
    padding: 6,
  },
  bookedStayCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    marginTop: 12,
  },
  stayTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stayIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stayActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  stayPassBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 9,
  },
  stayDirBtn: {
    width: 36,
    height: 36,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spotsSection: {
    marginTop: 14,
  },
  spotsScroll: {
    gap: 8,
  },
  spotCard: {
    width: 140,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  spotImage: {
    width: '100%',
    height: 70,
    backgroundColor: '#141416',
  },
  spotDetails: {
    padding: 8,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.06)',
  },
  exploreLink: {
    paddingVertical: 4,
  },
  settledBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
});
