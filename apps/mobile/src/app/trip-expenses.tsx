import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Platform,
  Pressable,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SEOHead } from '../components/seo/SEOHead';
import { PUBLIC_ROUTES_SEO } from '../utils/seo/seo.config';
import { buildBreadcrumbSchema } from '../utils/seo/schemas';
import { LandingNavBar } from '../components/wareku-onboarding/components/LandingNavBar';
import { LandingFooter } from '../components/wareku-onboarding/components/LandingFooter';
import { MultiCurrencyShowcase } from '../components/wareku-onboarding/components/MultiCurrencyShowcase';
import { ItineraryShowcase } from '../components/wareku-onboarding/components/ItineraryShowcase';
import { TripWrappedShowcase } from '../components/wareku-onboarding/components/TripWrappedShowcase';
import { FinalCtaBanner } from '../components/wareku-onboarding/components/FinalCtaBanner';
import { radius, shadow } from '../components/wareku-onboarding/theme/tokens';
import { useResponsive } from '../components/wareku-onboarding/theme/useResponsive';
import AppIcon from '../components/common/AppIcon';

const HIGHLIGHTS = [
  {
    title: 'Live Interbank FX Rates',
    description:
      'Automatic real-time conversion across 150+ currencies. No more guessing foreign exchange fees at market stalls.',
    icon: 'refresh-cw',
  },
  {
    title: '100% Offline Capability',
    description:
      'Keep logging expenses on remote mountain trails or underground transit. Data synchronizes seamlessly when you reconnect.',
    icon: 'wifi-off',
  },
  {
    title: 'Smart Category Budgets',
    description:
      'Monitor group spend across flights, accommodation, food & drinks, and activities with proactive pace indicators.',
    icon: 'pie-chart',
  },
  {
    title: 'Itinerary Cost Mapping',
    description:
      'Attach expenses directly to scheduled trip days and locations so everyone knows what was spent where.',
    icon: 'map-pin',
  },
];

export default function TripExpensesPage() {
  const scrollRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();
  const { isDesktop, isWide } = useResponsive();
  const seo = PUBLIC_ROUTES_SEO.tripExpenses;

  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Trip Expenses', path: '/trip-expenses' },
  ]);

  return (
    <View style={styles.safeArea}>
      <SEOHead
        title={seo.title}
        description={seo.description}
        path={seo.path}
        keywords={seo.keywords}
        schema={breadcrumbs}
      />
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#FFFFFF"
        translucent={Platform.OS === 'android'}
      />

      <LandingNavBar
        onLogin={() => router.push('/(auth)/login')}
        onGetApp={() => router.push('/(auth)/login')}
        onNavigateSection={section => {
          if (section === 'hero') router.push('/');
        }}
      />

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View
            style={[
              styles.heroInner,
              (isDesktop || isWide) && styles.heroInnerDesktop,
            ]}
          >
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                Global Currency & Budget Engine
              </Text>
            </View>
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 1 } as any)}
              style={[
                styles.heroHeading,
                isDesktop && styles.heroHeadingDesktop,
              ]}
            >
              Multi-Currency{' '}
              <Text style={styles.heroHeadingAccent}>
                Travel Expense Tracking
              </Text>
            </Text>
            <Text style={styles.heroSubheading}>
              Cross borders with absolute peace of mind. Wakeru tracks
              international travel expenses in real time, handles complex
              multi-currency conversions, and stores records safely offline.
            </Text>
          </View>
        </View>

        {/* Feature Highlights Grid */}
        <View style={styles.highlightsSection}>
          <View
            style={[
              styles.highlightsContainer,
              isDesktop && styles.highlightsContainerDesktop,
            ]}
          >
            {HIGHLIGHTS.map((item, idx) => (
              <View
                key={idx}
                style={[
                  styles.highlightCard,
                  isDesktop && styles.highlightCardDesktop,
                ]}
              >
                <View style={styles.iconWrap}>
                  <AppIcon name={item.icon as any} size={22} color="#06B6D4" />
                </View>
                <Text
                  accessibilityRole="header"
                  {...({ 'aria-level': 2 } as any)}
                  style={styles.highlightTitle}
                >
                  {item.title}
                </Text>
                <Text style={styles.highlightDescription}>
                  {item.description}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Multi-Currency Showcase */}
        <MultiCurrencyShowcase />

        {/* Itinerary & Travel Planning Showcase */}
        <ItineraryShowcase />

        {/* Trip Wrapped & Memory Story Showcase */}
        <TripWrappedShowcase />

        {/* Call to Action */}
        <FinalCtaBanner onStartTrip={() => router.push('/(auth)/login')} />

        <LandingFooter />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  heroSection: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 64,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  heroInner: {
    maxWidth: 880,
    width: '100%',
    alignItems: 'center',
    textAlign: 'center',
  },
  heroInnerDesktop: {
    paddingVertical: 32,
  },
  badge: {
    backgroundColor: '#ECFEFF',
    borderWidth: 1,
    borderColor: '#A5F3FC',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginBottom: 20,
  },
  badgeText: {
    color: '#0891B2',
    fontSize: 13,
    fontWeight: '700',
  },
  heroHeading: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: -0.8,
  },
  heroHeadingDesktop: {
    fontSize: 50,
    lineHeight: 58,
    letterSpacing: -1.6,
  },
  heroHeadingAccent: {
    color: '#0891B2',
  },
  heroSubheading: {
    fontSize: 17,
    lineHeight: 26,
    color: '#475569',
    textAlign: 'center',
    maxWidth: 680,
  },
  highlightsSection: {
    width: '100%',
    paddingVertical: 56,
    paddingHorizontal: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  highlightsContainer: {
    maxWidth: 1200,
    width: '100%',
    flexDirection: 'column',
    gap: 20,
  },
  highlightsContainerDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
  },
  highlightCard: {
    flex: 1,
    minWidth: 260,
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...shadow.soft,
  },
  highlightCardDesktop: {
    width: '47%',
    flexGrow: 1,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#ECFEFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  highlightTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  highlightDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: '#64748B',
  },
});
