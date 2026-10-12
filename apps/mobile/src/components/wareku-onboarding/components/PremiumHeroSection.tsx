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
import { radius, shadow } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import { useAppRelease } from '../../../hooks/useAppRelease';
import AppIcon from '../../common/AppIcon';

interface PremiumHeroSectionProps {
  onStartTrip: () => void;
  onSeeHowItWorks?: () => void;
}

export function PremiumHeroSection({
  onStartTrip,
  onSeeHowItWorks,
}: PremiumHeroSectionProps) {
  const { isDesktop, isTablet, isWide } = useResponsive();
  const { downloadUrl, version } = useAppRelease('android');
  const [downloading, setDownloading] = useState(false);

  const handleDownloadClick = () => {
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
    <View style={styles.sectionOuter}>
      <View
        style={[styles.sectionInner, isDesktop && styles.sectionInnerDesktop]}
      >
        {/* LEFT COLUMN: Editorial Travel & Split Copy */}
        <View
          style={[styles.copyColumn, isDesktop && styles.copyColumnDesktop]}
        >
          {/* Eyebrow */}
          <View style={styles.eyebrowPill}>
            <View style={styles.eyebrowDot} />
            <Text style={styles.eyebrowText}>
              TRAVEL TOGETHER. SPLIT SMARTER.
            </Text>
          </View>

          {/* Headline */}
          <Text
            accessibilityRole="header"
            {...({ 'aria-level': 1 } as any)}
            style={[
              styles.heading,
              isDesktop
                ? isWide
                  ? styles.headingWide
                  : styles.headingDesktop
                : styles.headingMobile,
            ]}
          >
            Travel together.{'\n'}
            <Text style={styles.headingAccent}>Split everything.</Text>
          </Text>

          {/* Subheadline */}
          <Text style={styles.subheadline}>
            Plan trips, track shared expenses, see who owes whom, and settle up
            without the spreadsheet chaos.
          </Text>

          {/* Primary Action Buttons */}
          <View style={styles.ctaRow}>
            <Pressable
              onPress={handleDownloadClick}
              style={({ pressed }) => [
                styles.primaryCtaBtn,
                pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
              ]}
            >
              <AppIcon name="download" size={16} color="#FFFFFF" />
              <Text style={styles.primaryCtaText}>
                {downloading ? 'Opening download...' : 'Get TripSplit'}
              </Text>
            </Pressable>

            <Pressable
              onPress={onSeeHowItWorks || onStartTrip}
              style={({ pressed }) => [
                styles.secondaryCtaBtn,
                pressed && { opacity: 0.85 },
              ]}
            >
              <Text style={styles.secondaryCtaText}>See how it works</Text>
              <AppIcon name="arrow-right" size={14} color="#0F172A" />
            </Pressable>
          </View>

          {/* Trust / Reliability Micro-Proof */}
          <View style={styles.trustStrip}>
            <View style={styles.trustItem}>
              <View style={styles.trustIconCircle}>
                <AppIcon name="shield-check" size={12} color="#10B981" />
              </View>
              <Text style={styles.trustText}>Clear expense tracking</Text>
            </View>
            <View style={styles.trustItem}>
              <View style={styles.trustIconCircle}>
                <AppIcon name="check" size={12} color="#10B981" />
              </View>
              <Text style={styles.trustText}>Transparent balances</Text>
            </View>
            <View style={styles.trustItem}>
              <View style={styles.trustIconCircle}>
                <AppIcon name="zap" size={12} color="#10B981" />
              </View>
              <Text style={styles.trustText}>Easy group settlement</Text>
            </View>
          </View>

          {version && (
            <Text style={styles.versionNote}>
              Latest Android APK v{version} • No credit card required • 100%
              Free
            </Text>
          )}
        </View>

        {/* RIGHT COLUMN: Real Travel Photography Anchor + Realistic Floating TripSplit UI */}
        <View
          style={[styles.visualColumn, isDesktop && styles.visualColumnDesktop]}
        >
          <View style={styles.imageAnchorContainer}>
            {/* Visual Anchor: High-Resolution Travel Photography */}
            <Image
              source={{ uri: '/landing/hero-travel.jpg' }}
              style={styles.heroTravelImage}
              resizeMode="cover"
              accessibilityLabel="Friends enjoying scenic mountain sunset journey together"
            />

            {/* Soft Ambient Depth Gradient */}
            <View style={styles.imageGradientOverlay} />

            {/* Floating Realistic TripSplit Product UI Card 1: Dinner Split */}
            <View style={[styles.productCardOverlay, styles.cardDinner]}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.categoryBadge}>
                  <Text style={{ fontSize: 13 }}>🍽️</Text>
                  <Text style={styles.categoryBadgeText}>Dinner</Text>
                </View>
                <Text style={styles.expenseTotalText}>₹2,450</Text>
              </View>

              <View style={styles.cardDetailRow}>
                <Text style={styles.detailLabel}>You paid</Text>
                <Text style={styles.detailValue}>₹3,000</Text>
              </View>

              <View style={styles.cardDetailRow}>
                <Text style={styles.detailLabel}>Shared with</Text>
                <Text style={styles.detailValueSub}>3 people shared</Text>
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.cardBalanceRow}>
                <View style={styles.balanceIndicatorDot} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.balanceLabel}>Trip Balance</Text>
                  <Text style={styles.balanceHighlight}>₹550 owed to you</Text>
                </View>
                <View style={styles.settlePill}>
                  <Text style={styles.settlePillText}>Ready ✓</Text>
                </View>
              </View>
            </View>

            {/* Floating Realistic TripSplit Product UI Card 2: Travel Itinerary Leg */}
            <View style={[styles.productCardOverlay, styles.cardItinerary]}>
              <View style={styles.cardHeaderRow}>
                <View
                  style={[styles.categoryBadge, { backgroundColor: '#EFF6FF' }]}
                >
                  <Text style={{ fontSize: 13 }}>🏔️</Text>
                  <Text
                    style={[styles.categoryBadgeText, { color: '#2563EB' }]}
                  >
                    Manali Expedition
                  </Text>
                </View>
                <View style={styles.activeTripTag}>
                  <View style={styles.livePulseDot} />
                  <Text style={styles.activeTripTagText}>Day 2 Active</Text>
                </View>
              </View>
              <Text style={styles.itineraryLegTitle}>
                Solang Pass & Cafe Hopping
              </Text>
              <Text style={styles.itineraryLegMeta}>
                4 members · All 12 expenses synchronized
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionOuter: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    paddingVertical: 36,
  },
  sectionInner: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 20,
    flexDirection: 'column',
    gap: 36,
  },
  sectionInnerDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 24,
    gap: 56,
  },
  copyColumn: {
    flex: 1,
    maxWidth: 580,
  },
  copyColumnDesktop: {
    paddingRight: 12,
  },
  eyebrowPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: 'rgba(37, 99, 235, 0.15)',
  },
  eyebrowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2563EB',
  },
  eyebrowText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#2563EB',
    letterSpacing: 0.8,
  },
  heading: {
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -1.2,
  },
  headingMobile: {
    fontSize: 38,
    lineHeight: 44,
  },
  headingDesktop: {
    fontSize: 52,
    lineHeight: 58,
  },
  headingWide: {
    fontSize: 60,
    lineHeight: 66,
  },
  headingAccent: {
    color: '#2563EB',
  },
  subheadline: {
    fontSize: 18,
    lineHeight: 28,
    color: '#475569',
    marginTop: 18,
    maxWidth: 500,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 30,
    flexWrap: 'wrap',
  },
  primaryCtaBtn: {
    backgroundColor: '#2563EB',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 26,
    paddingVertical: 14,
    borderRadius: radius.pill,
    ...shadow.soft,
  },
  primaryCtaText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryCtaBtn: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: radius.pill,
  },
  secondaryCtaText: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: '600',
  },
  trustStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    marginTop: 28,
    flexWrap: 'wrap',
  },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  trustIconCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trustText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#475569',
  },
  versionNote: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 14,
  },
  visualColumn: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  visualColumnDesktop: {
    maxWidth: 620,
  },
  imageAnchorContainer: {
    width: '100%',
    height: 460,
    borderRadius: 28,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0F172A',
    ...shadow.card,
  },
  heroTravelImage: {
    width: '100%',
    height: '100%',
  },
  imageGradientOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 23, 42, 0.12)',
  },
  productCardOverlay: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    ...shadow.card,
  },
  cardDinner: {
    bottom: 22,
    left: 20,
    right: 20,
    maxWidth: 340,
  },
  cardItinerary: {
    top: 20,
    right: 20,
    maxWidth: 290,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  expenseTotalText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  cardDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 2,
  },
  detailLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  detailValueSub: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2563EB',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
  },
  cardBalanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  balanceIndicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  balanceLabel: {
    fontSize: 10.5,
    color: '#64748B',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  balanceHighlight: {
    fontSize: 14,
    fontWeight: '800',
    color: '#10B981',
  },
  settlePill: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  settlePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10B981',
  },
  activeTripTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  livePulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  activeTripTagText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#059669',
  },
  itineraryLegTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 4,
  },
  itineraryLegMeta: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
});
