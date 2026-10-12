import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  Platform,
  Linking,
} from 'react-native';
import { router } from 'expo-router';
import { radius, shadow } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import { useAppRelease } from '../../../hooks/useAppRelease';
import AppIcon from '../../common/AppIcon';

interface FinalCtaBannerProps {
  onStartTrip: () => void;
}

export function FinalCtaBanner({ onStartTrip }: FinalCtaBannerProps) {
  const { isDesktop, isTablet } = useResponsive();
  const { downloadUrl, version } = useAppRelease('android');
  const [downloading, setDownloading] = useState(false);

  const handleDownload = () => {
    setDownloading(true);
    setTimeout(() => setDownloading(false), 2000);
    if (downloadUrl) {
      if (Platform.OS === 'web') {
        window.open(downloadUrl, '_blank');
      } else {
        Linking.openURL(downloadUrl).catch(() => onStartTrip());
      }
    } else {
      onStartTrip();
    }
  };

  return (
    <View style={styles.sectionOuter} id="download">
      <View style={styles.cardContainer}>
        {/* Real Emotional Travel Photography Background */}
        <Image
          source={{ uri: '/landing/final-cta.jpg' }}
          style={styles.backgroundImage}
          resizeMode="cover"
          accessibilityLabel="Sunset ocean beach travel horizon"
        />
        <View style={styles.backdropOverlay} />

        {/* Content Box */}
        <View style={styles.contentBox}>
          <Text style={styles.eyebrow}>START YOUR NEXT EXPEDITION</Text>
          <Text
            style={[
              styles.heading,
              isDesktop || isTablet
                ? styles.headingDesktop
                : styles.headingMobile,
            ]}
          >
            YOUR NEXT TRIP SHOULD BE REMEMBERED{'\n'}
            FOR THE PLACES YOU WENT.{'\n'}
            <Text style={styles.headingMuted}>NOT THE MONEY YOU OWED.</Text>
          </Text>

          {/* Action Row */}
          <View style={styles.actionsRow}>
            <Pressable
              onPress={handleDownload}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
              ]}
            >
              <AppIcon name="download" size={16} color="#FFFFFF" />
              <Text style={styles.primaryBtnText}>
                {downloading ? 'Opening download...' : 'Get TripSplit'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/(auth)/login')}
              style={({ pressed }) => [
                styles.secondaryBtn,
                pressed && { opacity: 0.85 },
              ]}
            >
              <Text style={styles.secondaryBtnText}>Explore on Web</Text>
              <AppIcon name="arrow-right" size={15} color="#FFFFFF" />
            </Pressable>
          </View>

          {version && (
            <Text style={styles.metaText}>
              Current Version: Android v{version} • Progressive Web App
              Available Anywhere
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionOuter: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    paddingVertical: 48,
  },
  cardContainer: {
    maxWidth: 1360,
    width: '100%',
    minHeight: 460,
    alignSelf: 'center',
    borderRadius: 32,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    ...shadow.card,
  },
  backgroundImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  backdropOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
  },
  contentBox: {
    position: 'relative',
    zIndex: 10,
    paddingHorizontal: 24,
    paddingVertical: 56,
    alignItems: 'center',
    textAlign: 'center',
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    color: '#60A5FA',
    letterSpacing: 1.5,
    marginBottom: 16,
    textTransform: 'uppercase',
  },
  heading: {
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: -0.5,
    maxWidth: 820,
  },
  headingMobile: {
    fontSize: 26,
    lineHeight: 34,
  },
  headingDesktop: {
    fontSize: 40,
    lineHeight: 48,
  },
  headingMuted: {
    color: '#93C5FD',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 36,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  primaryBtn: {
    backgroundColor: '#2563EB',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: radius.pill,
    ...shadow.soft,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: radius.pill,
  },
  secondaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  metaText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 20,
  },
});
