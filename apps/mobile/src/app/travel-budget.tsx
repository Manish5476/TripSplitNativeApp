import React from 'react';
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
import { FinalCtaBanner } from '../components/wareku-onboarding/components/FinalCtaBanner';
import { radius } from '../components/wareku-onboarding/theme/tokens';
import { useResponsive } from '../components/wareku-onboarding/theme/useResponsive';

const BUDGET_FEATURES = [
  {
    icon: '📊',
    title: 'Set a Trip Budget',
    desc: 'Define a total travel budget at the start of your trip. Wakeru tracks spending against it in real time.',
  },
  {
    icon: '📍',
    title: 'Per-Category Tracking',
    desc: 'Break spending down by category — accommodation, food, transport, activities — and see where your money is going.',
  },
  {
    icon: '💱',
    title: 'Multi-Currency Budget',
    desc: 'Travel across countries with different currencies. Wakeru converts every expense to your base currency automatically using live FX rates.',
  },
  {
    icon: '📴',
    title: 'Offline Budget Logging',
    desc: 'Log expenses at a beach café with no WiFi. Wakeru saves them locally and syncs your budget when connectivity returns.',
  },
  {
    icon: '📈',
    title: 'Trip Wrapped Analytics',
    desc: 'At the end of your trip, see a complete breakdown — total spent, biggest category, most expensive day, and per-person contribution.',
  },
  {
    icon: '🔔',
    title: 'Budget Alerts',
    desc: 'Get notified when spending approaches the trip budget. Never accidentally overspend as a group again.',
  },
];

export default function TravelBudgetPage() {
  const insets = useSafeAreaInsets();
  const { isDesktop, isWide } = useResponsive();
  const seo = PUBLIC_ROUTES_SEO.travelBudget;

  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Travel Budget', path: '/travel-budget' },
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
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={styles.heroSection}>
          <View
            style={[
              styles.heroInner,
              (isDesktop || isWide) && styles.heroInnerDesktop,
            ]}
          >
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Travel Budget Tracker</Text>
            </View>
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 1 } as any)}
              style={[
                styles.heroHeading,
                isDesktop && styles.heroHeadingDesktop,
              ]}
            >
              Track Your Travel Budget{'\n'}
              <Text style={styles.heroHeadingAccent}>
                With Your Entire Group
              </Text>
            </Text>
            <Text style={styles.heroSubheading}>
              Wakeru lets you set a group travel budget, track spending by
              category, convert multi-currency expenses automatically, and
              finish every trip with a detailed spending report.
            </Text>
            <Pressable
              onPress={() => router.push('/(auth)/login')}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.btnPressed,
              ]}
            >
              <Text style={styles.primaryBtnText}>Track My Travel Budget</Text>
            </Pressable>
          </View>
        </View>

        {/* Budget features grid */}
        <View style={styles.featuresSection}>
          <View
            style={[
              styles.sectionInner,
              (isDesktop || isWide) && styles.sectionInnerWide,
            ]}
          >
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 2 } as any)}
              style={[
                styles.sectionHeading,
                isDesktop && styles.sectionHeadingDesktop,
              ]}
            >
              Complete Travel Budget Management
            </Text>
            <View
              style={[
                styles.featuresGrid,
                isDesktop && styles.featuresGridDesktop,
              ]}
            >
              {BUDGET_FEATURES.map((f, idx) => (
                <View key={idx} style={styles.featureCard}>
                  <Text style={styles.featureIcon}>{f.icon}</Text>
                  <Text style={styles.featureTitle}>{f.title}</Text>
                  <Text style={styles.featureDesc}>{f.desc}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* CTA */}
        <View style={styles.relatedSection}>
          <View
            style={[
              styles.sectionInner,
              (isDesktop || isWide) && styles.sectionInnerWide,
            ]}
          >
            <Text style={styles.relatedTitle}>Also Useful For</Text>
            <View style={styles.relatedLinks}>
              {[
                { label: 'Multi-Currency Expenses', path: '/multi-currency' },
                { label: 'Trip Expenses', path: '/trip-expenses' },
                { label: 'Group Expenses', path: '/group-expenses' },
                { label: 'All Features', path: '/features' },
              ].map(link => (
                <Pressable
                  key={link.path}
                  onPress={() => router.push(link.path as any)}
                  style={({ pressed }) => [
                    styles.relatedLink,
                    pressed && styles.btnPressed,
                  ]}
                  accessibilityRole="link"
                  {...({ href: link.path } as any)}
                >
                  <Text style={styles.relatedLinkText}>{link.label} →</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        <FinalCtaBanner onStartTrip={() => router.push('/(auth)/login')} />
        <LandingFooter />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  scroll: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  heroSection: {
    backgroundColor: '#FAFBFF',
    paddingVertical: 80,
    paddingHorizontal: 24,
  },
  heroInner: { maxWidth: 760, alignSelf: 'center', alignItems: 'center' },
  heroInnerDesktop: { alignItems: 'center' },
  badge: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginBottom: 20,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#16A34A',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  heroHeading: {
    fontSize: 34,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    lineHeight: 42,
    marginBottom: 16,
  },
  heroHeadingDesktop: { fontSize: 50, lineHeight: 58 },
  heroHeadingAccent: { color: '#2563EB' },
  heroSubheading: {
    fontSize: 17,
    color: '#64748B',
    lineHeight: 27,
    textAlign: 'center',
    maxWidth: 620,
    marginBottom: 32,
  },
  featuresSection: { paddingVertical: 64, paddingHorizontal: 24 },
  relatedSection: {
    paddingVertical: 48,
    paddingHorizontal: 24,
    backgroundColor: '#F8FAFC',
  },
  sectionInner: { maxWidth: 800, alignSelf: 'center', width: '100%' },
  sectionInnerWide: { maxWidth: 1100 },
  sectionHeading: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 28,
  },
  sectionHeadingDesktop: { fontSize: 36 },
  featuresGrid: { flexDirection: 'column', gap: 16 },
  featuresGridDesktop: { flexDirection: 'row', flexWrap: 'wrap' },
  featureCard: {
    flex: 1,
    minWidth: 280,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  featureIcon: { fontSize: 28, marginBottom: 12 },
  featureTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  featureDesc: { fontSize: 14, color: '#64748B', lineHeight: 22 },
  relatedTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 16,
  },
  relatedLinks: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  relatedLink: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  relatedLinkText: { fontSize: 14, fontWeight: '600', color: '#2563EB' },
  primaryBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: radius.pill,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  btnPressed: { opacity: 0.85 },
});
