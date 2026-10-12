import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  Platform,
} from 'react-native';
import { radius, shadow } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import AppIcon from '../../common/AppIcon';

interface FeatureGridSectionProps {
  onExploreFeatures?: () => void;
  onSelectFeature?: (featureId: string) => void;
}

const FEATURES = [
  {
    id: 'split',
    icon: 'split',
    iconColor: '#EA580C',
    iconBg: '#FFF7ED',
    title: 'Smart Expense Splitting',
    description:
      'Split equally, by shares, percentage, or custom amounts with zero math.',
    image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80',
    tag: 'Bali, Indonesia',
  },
  {
    id: 'fx',
    icon: 'globe',
    iconColor: '#2563EB',
    iconBg: '#EFF6FF',
    title: 'Multi-Currency Support',
    description:
      'Add expenses in 120+ currencies with real-time ECB exchange rates.',
    image:
      'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=600&auto=format&fit=crop&q=80',
    tag: 'Paris, France',
  },
  {
    id: 'itinerary',
    icon: 'map-pin',
    iconColor: '#E11D48',
    iconBg: '#FFF1F2',
    title: 'Itinerary & Bookings',
    description:
      'Plan day-by-day stops, hotel bookings, flight tags, and activities.',
    image:
      'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&auto=format&fit=crop&q=80',
    tag: 'Kyoto, Japan',
  },
  {
    id: 'ocr',
    icon: 'camera',
    iconColor: '#059669',
    iconBg: '#ECFDF5',
    title: 'AI Receipt Scanner',
    description:
      'Scan restaurant checks and receipts for instant itemized splits.',
    image:
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80',
    tag: 'Rome, Italy',
  },
  {
    id: 'upi',
    icon: 'zap',
    iconColor: '#7C3AED',
    iconBg: '#F5F3FF',
    title: 'Settle with 1-Tap UPI',
    description:
      'Instant direct bank settlement. Revert or undo payments anytime.',
    image:
      'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600&auto=format&fit=crop&q=80',
    tag: 'Agra, India',
  },
  {
    id: 'chat',
    icon: 'message-circle',
    iconColor: '#0891B2',
    iconBg: '#ECFEFF',
    title: 'Trip Chat & Feed',
    description:
      'Discuss plans, share trip updates, and view balance notifications live.',
    image:
      'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=600&auto=format&fit=crop&q=80',
    tag: 'Santorini, Greece',
  },
  {
    id: 'stories',
    icon: 'sparkles',
    iconColor: '#4F46E5',
    iconBg: '#EEF2FF',
    title: 'Trip Wrapped & Recaps',
    description:
      'Celebrate travel synergy with visual route maps and spending digests.',
    image:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80',
    tag: 'Zermatt, Switzerland',
  },
  {
    id: 'offline',
    icon: 'wifi-off',
    iconColor: '#D97706',
    iconBg: '#FEF3C7',
    title: 'Offline-First Vault',
    description:
      'Log shared expenses mid-flight or on remote mountain trails seamlessly.',
    image:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80',
    tag: 'Yosemite, USA',
  },
];

export function FeatureGridSection({
  onExploreFeatures,
  onSelectFeature,
}: FeatureGridSectionProps) {
  const { isDesktop, isTablet } = useResponsive();

  return (
    <View style={styles.sectionOuter}>
      <View style={styles.sectionInner}>
        {/* Section Header */}
        <View style={styles.header}>
          <View style={styles.eyebrowPill}>
            <Text style={styles.eyebrowText}>ALL-IN-ONE TRAVEL COMPANION</Text>
          </View>
          <Text style={styles.sectionTitle}>
            Everything you need, in one place
          </Text>
        </View>

        {/* 4x2 / 2x4 Feature Grid */}
        <View style={styles.grid}>
          {FEATURES.map(f => (
            <Pressable
              key={f.id}
              onPress={() => onSelectFeature?.(f.id)}
              style={({ pressed }) => [
                styles.featureCard,
                isDesktop
                  ? styles.cardDesktop
                  : isTablet
                    ? styles.cardTablet
                    : styles.cardMobile,
                pressed && styles.cardPressed,
              ]}
            >
              {/* Destination Cover Banner */}
              <View style={styles.cardImageContainer}>
                <Image
                  source={{ uri: f.image }}
                  style={styles.cardImage}
                  resizeMode="cover"
                />
                <View style={styles.imageOverlay} />
                <View style={styles.locationBadge}>
                  <AppIcon name="map-pin" size={10} color="#FFFFFF" />
                  <Text style={styles.locationText}>{f.tag}</Text>
                </View>
                <View
                  style={[
                    styles.floatingIconCircle,
                    { backgroundColor: f.iconBg },
                  ]}
                >
                  <AppIcon name={f.icon as any} size={16} color={f.iconColor} />
                </View>
              </View>

              <View style={styles.cardBody}>
                <Text style={styles.cardTitle}>{f.title}</Text>
                <Text style={styles.cardDesc}>{f.description}</Text>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Bottom Action Link */}
        <Pressable
          onPress={onExploreFeatures}
          style={({ pressed }) => [
            styles.exploreBtn,
            pressed && styles.btnPressed,
          ]}
        >
          <Text style={styles.exploreText}>Explore All Features</Text>
          <AppIcon name="arrow-right" size={16} color="#0F172A" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionOuter: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    paddingVertical: 64,
  },
  sectionInner: {
    maxWidth: 1240,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  eyebrowPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginBottom: 12,
  },
  eyebrowText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#2563EB',
    letterSpacing: 0.8,
  },
  sectionTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#0F172A',
    textAlign: 'center',
    letterSpacing: -0.8,
  },

  // Grid
  grid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
    justifyContent: 'center',
    marginBottom: 36,
  },
  featureCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.9)',
    overflow: 'hidden',
    ...shadow.soft,
    ...Platform.select({
      web: {
        transition: 'all 0.2s ease',
        cursor: 'pointer',
      } as any,
    }),
  },
  cardDesktop: {
    width: '23%',
    minHeight: 250,
  },
  cardTablet: {
    width: '47%',
    minHeight: 240,
  },
  cardMobile: {
    width: '100%',
  },
  cardPressed: {
    transform: [{ scale: 0.985 }],
  },
  cardImageContainer: {
    width: '100%',
    height: 120,
    position: 'relative',
    backgroundColor: '#E2E8F0',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.25)',
  },
  locationBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  locationText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  floatingIconCircle: {
    position: 'absolute',
    bottom: -16,
    right: 14,
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    ...shadow.soft,
  },
  cardBody: {
    padding: 16,
    paddingTop: 18,
  },
  cardTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  cardDesc: {
    fontSize: 12.5,
    lineHeight: 18,
    color: '#64748B',
    fontWeight: '500',
  },

  // Explore button
  exploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: radius.pill,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...shadow.soft,
  },
  exploreText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  btnPressed: {
    opacity: 0.85,
  },
});
