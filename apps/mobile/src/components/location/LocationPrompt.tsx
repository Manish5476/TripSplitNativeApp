// src/components/ui/LocationPrompt.tsx (Fixed Version)
import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  withRepeat,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '../../providers/ThemeProvider';

import { appAlert, showConfirmDialog } from '../../utils/dialog';
import { haptics } from '../../utils/haptics';
import { locationApi } from '../../services/api/location.api';
import AppIcon from '../common/AppIcon';
import { Card, Typography, Badge } from '../ui';

// --- Types ---
interface LocationData {
  country: string;
  countryName: string;
  currency: string;
  emoji: string;
  city: string;
  region?: string;
  latitude: number;
  longitude: number;
  formattedAddress: string;
  timezone?: string;
}

interface LocationPromptProps {
  tripId: string;
  onStopCreated?: () => void;
  onLocationDetected?: (location: LocationData) => void;
  autoDetect?: boolean;
  title?: string;
  subtitle?: string;
  showLocationCard?: boolean;
  variant?: 'default' | 'compact' | 'minimal';
  skeleton?: boolean;
}

// --- Loading Skeleton ---
const LocationSkeleton = () => {
  const theme = useTheme();
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1000, easing: Easing.linear }),
        withTiming(0, { duration: 1000, easing: Easing.linear }),
      ),
      -1,
      true,
    );
  }, []);

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: 0.3 + 0.3 * shimmer.value,
  }));

  return (
    <Card variant="outlined" padding={16} style={styles.skeletonCard}>
      <View style={styles.skeletonRow}>
        <View
          style={[
            styles.skeletonIcon,
            { backgroundColor: theme.colors.border },
          ]}
        />
        <View style={styles.skeletonContent}>
          <Animated.View
            style={[
              styles.skeletonLine,
              {
                backgroundColor: theme.colors.border,
                width: '60%',
              },
              shimmerStyle,
            ]}
          />
          <Animated.View
            style={[
              styles.skeletonLine,
              {
                backgroundColor: theme.colors.border,
                width: '40%',
                marginTop: 6,
              },
              shimmerStyle,
            ]}
          />
        </View>
      </View>
    </Card>
  );
};

// --- Main Component ---
export function LocationPrompt({
  tripId,
  onStopCreated,
  onLocationDetected,
  autoDetect = false,
  title = 'Detect Location',
  subtitle = 'Auto-create a stop based on your location',
  showLocationCard = true,
  variant = 'default',
  skeleton = false,
}: LocationPromptProps) {
  const theme = useTheme();
  const [locationInfo, setLocationInfo] = useState<LocationData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- Animation Values ---
  const pulse = useSharedValue(1);
  const cardTranslateY = useSharedValue(20);
  const cardOpacity = useSharedValue(0);

  // --- Auto Detect ---
  useEffect(() => {
    if (autoDetect) {
      detectLocation();
    }
  }, [autoDetect]);

  // --- Animation Effects ---
  useEffect(() => {
    if (locationInfo) {
      cardTranslateY.value = withSpring(0, { damping: 18, stiffness: 150 });
      cardOpacity.value = withTiming(1, { duration: 400 });
    }
  }, [locationInfo]);

  // --- Detect Location ---
  const detectLocation = async () => {
    try {
      setLoading(true);
      setError(null);
      haptics.medium();

      // Pulse animation
      pulse.value = withSequence(
        withTiming(1.1, { duration: 200 }),
        withTiming(1, { duration: 200 }),
      );

      // Request permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        showConfirmDialog({
          title: 'Permission Needed',
          message:
            'Location permission is required to detect your current location.',
          cancelLabel: 'Cancel',
          confirmLabel: 'Settings',
          onConfirm: () => {
            if (Platform.OS === 'ios') {
              Linking.openURL('app-settings:');
            } else {
              Linking.openSettings();
            }
          },
        });
        setLoading(false);
        return;
      }

      // Get current position
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { lat, lng } = {
        lat: location.coords.latitude,
        lng: location.coords.longitude,
      };

      // Reverse geocode
      const geoRes = (await locationApi.getLocationInfo(lat, lng)) as any;
      const place = geoRes?.data;

      if (place) {
        const locationData: LocationData = {
          country: place.countryCode || 'IN',
          countryName: place.country || 'India',
          currency: place.currency || 'INR',
          emoji: place.emoji || '📍',
          city: place.city || place.state || 'Unknown',
          region: place.state,
          latitude: lat,
          longitude: lng,
          formattedAddress:
            place.formattedAddress || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
          timezone: place.timezone,
        };

        setLocationInfo(locationData);
        haptics.success();

        if (onLocationDetected) {
          onLocationDetected(locationData);
        }
      } else {
        // Fallback
        const locationData: LocationData = {
          country: 'IN',
          countryName: 'India',
          currency: 'INR',
          emoji: '🇮🇳',
          city: 'Unknown',
          latitude: lat,
          longitude: lng,
          formattedAddress: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        };
        setLocationInfo(locationData);
        haptics.success();

        if (onLocationDetected) {
          onLocationDetected(locationData);
        }
      }
    } catch (error: any) {
      const code = error?.code;
      const friendlyMsg =
        code === 'LOCATION_SERVICES_DISABLED'
          ? 'Location services are disabled on your device. Enable GPS and try again.'
          : code === 'LOCATION_TIMEOUT'
            ? 'GPS request timed out. Please move to an open area or try again.'
            : code === 'LOCATION_PERMISSION_DENIED'
              ? 'Location permission denied. Enable location access in Settings.'
              : error?.message ||
                'Could not detect your location. Please try again.';
      setError(friendlyMsg);
      haptics.error?.();

      appAlert('Location Error', friendlyMsg);
    } finally {
      setLoading(false);
    }
  };

  // --- Create Stop ---
  const handleCreateStop = () => {
    haptics.medium();
    if (onStopCreated) {
      onStopCreated();
    }
  };

  // --- Retry ---
  const handleRetry = () => {
    haptics.light();
    detectLocation();
  };

  // --- Animated Styles ---
  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: cardTranslateY.value }],
    opacity: cardOpacity.value,
  }));

  // --- Variant Config ---
  const config = {
    default: {
      padding: theme.spacing.lg,
      iconSize: 44,
      titleVariant: 'body' as const,
      subtitleVariant: 'caption' as const,
      showBadge: true,
    },
    compact: {
      padding: theme.spacing.md,
      iconSize: 36,
      titleVariant: 'bodySm' as const,
      subtitleVariant: 'caption' as const,
      showBadge: false,
    },
    minimal: {
      padding: theme.spacing.sm,
      iconSize: 32,
      titleVariant: 'caption' as const,
      subtitleVariant: 'caption' as const,
      showBadge: false,
    },
  };

  const currentConfig = config[variant];

  // --- Render Skeleton ---
  if (skeleton) {
    return <LocationSkeleton />;
  }

  // --- Render Error ---
  if (error) {
    return (
      <Animated.View style={styles.container}>
        <Card
          variant="outlined"
          padding={16}
          style={[styles.errorCard, { borderColor: theme.colors.negative }]}
        >
          <View style={styles.errorContent}>
            <View
              style={[
                styles.errorIcon,
                { backgroundColor: theme.colors.dangerBg },
              ]}
            >
              <AppIcon
                name="alert-circle"
                size={24}
                color={theme.colors.danger}
              />
            </View>
            <View style={styles.errorTextContent}>
              <Typography variant="body" weight="semibold" color="textPrimary">
                Location Error
              </Typography>
              <Typography variant="caption" color="textSecondary">
                {error}
              </Typography>
            </View>
            <TouchableOpacity
              style={[
                styles.retryButton,
                {
                  backgroundColor: theme.colors.accent,
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 8,
                },
              ]}
              onPress={handleRetry}
            >
              <Typography variant="caption" weight="semibold" color="accentOn">
                Retry
              </Typography>
            </TouchableOpacity>
          </View>
        </Card>
      </Animated.View>
    );
  }

  // --- Render Location Prompt ---
  if (!locationInfo) {
    return (
      <View style={styles.container}>
        <TouchableOpacity
          onPress={detectLocation}
          disabled={loading}
          activeOpacity={0.8}
        >
          <Card variant="outlined" padding={0} style={styles.promptCard}>
            <View
              style={[
                styles.promptGradient,
                { backgroundColor: theme.colors.accent },
              ]}
            >
              <View
                style={[
                  styles.promptIconWrap,
                  {
                    width: currentConfig.iconSize,
                    height: currentConfig.iconSize,
                    borderRadius: currentConfig.iconSize / 2,
                    backgroundColor: 'rgba(0,0,0,0.12)',
                  },
                ]}
              >
                {loading ? (
                  <ActivityIndicator
                    color={theme.colors.accentOn}
                    size="small"
                  />
                ) : (
                  <AppIcon
                    name="map-pin"
                    size={20}
                    color={theme.colors.accentOn}
                  />
                )}
              </View>

              <View style={styles.promptContent}>
                <Typography
                  variant={currentConfig.titleVariant}
                  weight="semibold"
                  color="accentOn"
                >
                  {loading ? 'Detecting Location...' : title}
                </Typography>
                <Typography
                  variant={currentConfig.subtitleVariant}
                  color="accentOn"
                  style={styles.promptSub}
                  opacity={0.8}
                >
                  {loading ? 'Getting your current position' : subtitle}
                </Typography>
              </View>

              {!loading && (
                <AppIcon
                  name="chevron-right"
                  size={18}
                  color={theme.colors.accentOn}
                />
              )}
            </View>
          </Card>
        </TouchableOpacity>
      </View>
    );
  }

  // --- Render Location Card ---
  if (!showLocationCard) return null;

  return (
    <Animated.View style={[styles.container, cardStyle]}>
      <Card variant="outlined" padding={16} style={styles.locationCard}>
        <View style={styles.locationContent}>
          {/* Emoji */}
          <Animated.View style={[styles.locationEmojiWrap, pulseStyle]}>
            <Typography variant="display" style={styles.locationEmoji}>
              {locationInfo.emoji}
            </Typography>
          </Animated.View>

          {/* Location Info */}
          <View style={styles.locationInfo}>
            <Typography variant="body" weight="semibold" color="textPrimary">
              You're in {locationInfo.city}, {locationInfo.countryName}
            </Typography>
            <View style={styles.locationMeta}>
              <Typography variant="caption" color="textSecondary">
                Currency: {locationInfo.currency}
              </Typography>
              {currentConfig.showBadge && (
                <Badge label="Detected" variant="success" />
              )}
            </View>
            {locationInfo.formattedAddress && (
              <Typography
                variant="caption"
                color="textTertiary"
                style={styles.addressText}
              >
                {locationInfo.formattedAddress}
              </Typography>
            )}
          </View>

          {/* Actions */}
          <View style={styles.locationActions}>
            <TouchableOpacity
              style={[
                styles.refreshBtn,
                { backgroundColor: theme.colors.secondaryBg },
              ]}
              onPress={detectLocation}
              disabled={loading}
            >
              <AppIcon
                name="refresh-cw"
                size={16}
                color={theme.colors.textSecondary}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.createBtn,
                { backgroundColor: theme.colors.accent },
              ]}
              onPress={handleCreateStop}
            >
              <AppIcon name="plus" size={14} color={theme.colors.accentOn} />
              <Typography variant="caption" weight="semibold" color="accentOn">
                Create
              </Typography>
            </TouchableOpacity>
          </View>
        </View>

        {/* Loading Overlay */}
        {loading && (
          <View
            style={[
              StyleSheet.absoluteFill,
              styles.loadingOverlay,
              {
                backgroundColor: theme.isDark
                  ? 'rgba(0,0,0,0.5)'
                  : 'rgba(255,255,255,0.5)',
                borderRadius: theme.borderRadius.xl,
              },
            ]}
          >
            <ActivityIndicator color={theme.colors.accent} size="large" />
          </View>
        )}
      </Card>
    </Animated.View>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: '100%',
  },
  promptCard: {
    overflow: 'hidden',
    borderRadius: 16,
  },
  promptGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    minHeight: 64,
  },
  promptIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    flexShrink: 0,
  },
  promptContent: {
    flex: 1,
    gap: 2,
  },
  promptSub: {
    opacity: 0.8,
  },
  locationCard: {
    padding: 16,
    borderRadius: 16,
    position: 'relative',
  },
  locationContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  locationEmojiWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  locationEmoji: {
    fontSize: 28,
    lineHeight: 34,
  },
  locationInfo: {
    flex: 1,
    gap: 4,
  },
  locationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  addressText: {
    marginTop: 2,
    opacity: 0.6,
  },
  locationActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  refreshBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 80,
    justifyContent: 'center',
  },
  loadingOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  errorCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  errorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  errorIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorTextContent: {
    flex: 1,
    gap: 2,
  },
  retryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  // Skeleton Styles
  skeletonCard: {
    padding: 16,
    borderRadius: 16,
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  skeletonIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  skeletonContent: {
    flex: 1,
    gap: 4,
  },
  skeletonLine: {
    height: 12,
    borderRadius: 6,
  },
});
