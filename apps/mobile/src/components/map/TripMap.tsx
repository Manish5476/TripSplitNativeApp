// components/map/TripMap.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

import { LeafletMap } from './LeafletMap';
import { useTheme } from '../../providers/ThemeProvider';
import { GlassCard } from '../ui/GlassCard';
import AppIcon from '../common/AppIcon';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface Stop {
  _id: string;
  name: string;
  emoji?: string;
  location?: { lat: number; lng: number; formattedAddress: string };
  totalSpentBase: number;
  currency: string;
  expenseCount?: number;
}

interface TripMapProps {
  stops: Stop[];
  baseCurrency: string;
  onStopPress?: (stopId: string) => void;
  height?: number;
}

export function TripMap({
  stops,
  baseCurrency,
  onStopPress,
  height = 400,
}: TripMapProps) {
  const theme = useTheme();

  // Move styles INSIDE the component after theme is defined
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      borderRadius: theme.borderRadius['2xl'],
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
      backgroundColor: theme.colors.surface,
    },
    map: {
      width: '100%',
      height: height,
    },
    overlayContainer: {
      position: 'absolute',
      top: 12,
      left: 12,
      right: 12,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      zIndex: 10,
    },
    statsBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: theme.borderRadius.full,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.2)',
      backgroundColor: 'rgba(15,23,42,0.8)',
    },
    statsText: {
      fontSize: 11,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    statsEmoji: {
      fontSize: 14,
    },
    bottomOverlay: {
      position: 'absolute',
      bottom: 16,
      left: 16,
      right: 16,
      zIndex: 10,
    },
    stopList: {
      maxHeight: 80,
      borderRadius: theme.borderRadius.lg,
      backgroundColor: 'rgba(15,23,42,0.85)',
      padding: 8,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.08)',
    },
    stopScroll: {
      gap: 4,
    },
    stopItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 6,
      paddingHorizontal: 10,
      borderRadius: theme.borderRadius.md,
    },
    stopItemActive: {
      backgroundColor: 'rgba(234, 88, 12, 0.15)',
    },
    stopIndex: {
      width: 22,
      height: 22,
      borderRadius: 11,
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stopIndexText: {
      color: '#FFFFFF',
      fontSize: 10,
      fontWeight: '800',
    },
    stopInfo: {
      flex: 1,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    stopName: {
      fontSize: 12,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    stopAmount: {
      fontSize: 12,
      fontWeight: '700',
      color: '#EA580C',
    },
    emptyContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      borderRadius: theme.borderRadius['2xl'],
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: '700',
      marginTop: 16,
      marginBottom: 4,
      color: theme.colors.textPrimary,
    },
    emptyText: {
      fontSize: 14,
      textAlign: 'center',
      fontWeight: '500',
      color: theme.colors.textSecondary,
    },
  });

  const stopsWithLocation = stops.filter(
    s => s.location?.lat && s.location?.lng,
  );

  if (stopsWithLocation.length === 0) {
    return (
      <GlassCard
        style={styles.emptyContainer}
        intensity={theme.isDark ? 10 : 5}
      >
        <AppIcon name="map-pin" size={48} color={theme.colors.textTertiary} />
        <Text style={styles.emptyTitle}>No Locations Yet</Text>
        <Text style={styles.emptyText}>
          Add locations to stops to see them on the map
        </Text>
      </GlassCard>
    );
  }

  const coordinates = stopsWithLocation.map(s => ({
    latitude: s.location!.lat,
    longitude: s.location!.lng,
  }));

  // Calculate center
  const center = coordinates.reduce(
    (acc, c) => ({
      latitude: acc.latitude + c.latitude / coordinates.length,
      longitude: acc.longitude + c.longitude / coordinates.length,
    }),
    { latitude: 0, longitude: 0 },
  );

  const leafletMarkers = stopsWithLocation.map(stop => ({
    id: stop._id,
    latitude: stop.location!.lat,
    longitude: stop.location!.lng,
    name: stop.name,
    subtitle: `₹${stop.totalSpentBase.toLocaleString()}`,
    emoji: stop.emoji || '📍',
    type: 'stop' as const,
  }));

  // Calculate total spent
  const totalSpent = stopsWithLocation.reduce(
    (sum, s) => sum + s.totalSpentBase,
    0,
  );

  return (
    <View style={styles.container}>
      <LeafletMap
        style={styles.map}
        markers={leafletMarkers}
        polylines={coordinates}
        initialRegion={center}
        onMarkerPress={onStopPress}
        darkMode={theme.isDark}
        height={height}
      />

      {/* Top Overlay */}
      <View style={styles.overlayContainer}>
        <View style={styles.statsBadge}>
          <Text style={styles.statsEmoji}>📍</Text>
          <Text style={styles.statsText}>{stopsWithLocation.length} stops</Text>
        </View>
        <View style={styles.statsBadge}>
          <Text style={styles.statsEmoji}>💰</Text>
          <Text style={styles.statsText}>₹{totalSpent.toLocaleString()}</Text>
        </View>
      </View>

      {/* Bottom Overlay */}
      {stopsWithLocation.length > 0 && (
        <View style={styles.bottomOverlay}>
          <View style={styles.stopList}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.stopScroll}
            >
              {stopsWithLocation.map((stop, index) => (
                <TouchableOpacity
                  key={stop._id}
                  style={styles.stopItem}
                  onPress={() => onStopPress?.(stop._id)}
                >
                  <View style={styles.stopIndex}>
                    <Text style={styles.stopIndexText}>{index + 1}</Text>
                  </View>
                  <View style={styles.stopInfo}>
                    <Text style={styles.stopName}>
                      {stop.emoji || '📍'} {stop.name}
                    </Text>
                    <Text style={styles.stopAmount}>
                      ₹{stop.totalSpentBase.toLocaleString()}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      )}
    </View>
  );
}
