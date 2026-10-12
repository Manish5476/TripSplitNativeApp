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

const CURRENCY_FEATURES = [
  {
    icon: '🌍',
    title: '150+ Currencies',
    desc: 'From USD and EUR to JPY, INR, THB, and beyond — Wakeru supports 150+ world currencies with live interbank FX rates updated throughout the day.',
  },
  {
    icon: '🔄',
    title: 'Automatic Conversion',
    desc: 'Set your group base currency once. Every expense logged in a foreign currency is converted automatically — no manual maths, no currency converters.',
  },
  {
    icon: '📌',
    title: 'Per-Expense Currency',
    desc: 'Log each expense in the currency you actually paid in. Breakfast in Yen, hotel in Euros, taxi in Baht. Wakeru tracks them all independently.',
  },
  {
    icon: '📴',
    title: 'Offline FX Rates',
    desc: 'Wakeru caches the latest exchange rates for offline use. Log expenses on a mountain or airplane without a connection — rates sync automatically when you reconnect.',
  },
  {
    icon: '📊',
    title: 'FX Rate Transparency',
    desc: 'See exactly which exchange rate was applied to every conversion. No hidden markups, no surprises — complete financial transparency for your group.',
  },
  {
    icon: '🧮',
    title: 'Multi-Currency Balances',
    desc: 'Group balances are always shown in your chosen base currency, so settlements are always clear regardless of which currencies were spent.',
  },
];

const POPULAR_CURRENCIES = [
  'USD',
  'EUR',
  'GBP',
  'JPY',
  'INR',
  'AUD',
  'CAD',
  'SGD',
  'THB',
  'AED',
  'CHF',
  'MXN',
];

export default function MultiCurrencyPage() {
  const insets = useSafeAreaInsets();
  const { isDesktop, isWide } = useResponsive();
  const seo = PUBLIC_ROUTES_SEO.multiCurrency;

  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Multi-Currency', path: '/multi-currency' },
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
              <Text style={styles.badgeText}>Multi-Currency Support</Text>
            </View>
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 1 } as any)}
              style={[
                styles.heroHeading,
                isDesktop && styles.heroHeadingDesktop,
              ]}
            >
              150+ Currencies,{'\n'}
              <Text style={styles.heroHeadingAccent}>
                Zero Manual Conversion
              </Text>
            </Text>
            <Text style={styles.heroSubheading}>
              Travel across multiple countries without touching a currency
              calculator. Wakeru converts every international expense
              automatically using live interbank exchange rates.
            </Text>
            <Pressable
              onPress={() => router.push('/(auth)/login')}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.btnPressed,
              ]}
            >
              <Text style={styles.primaryBtnText}>Start Tracking Free</Text>
            </Pressable>
          </View>
        </View>

        {/* Currency features */}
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
              Everything You Need for International Travel
            </Text>
            <View
              style={[
                styles.featuresGrid,
                isDesktop && styles.featuresGridDesktop,
              ]}
            >
              {CURRENCY_FEATURES.map((f, idx) => (
                <View key={idx} style={styles.featureCard}>
                  <Text style={styles.featureIcon}>{f.icon}</Text>
                  <Text style={styles.featureTitle}>{f.title}</Text>
                  <Text style={styles.featureDesc}>{f.desc}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Popular currencies */}
        <View style={styles.currenciesSection}>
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
              Popular Currencies
            </Text>
            <View style={styles.currencyChips}>
              {POPULAR_CURRENCIES.map(c => (
                <View key={c} style={styles.currencyChip}>
                  <Text style={styles.currencyCode}>{c}</Text>
                </View>
              ))}
              <View style={styles.currencyChipMore}>
                <Text style={styles.currencyCodeMore}>+140 more</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Related */}
        <View style={styles.relatedSection}>
          <View
            style={[
              styles.sectionInner,
              (isDesktop || isWide) && styles.sectionInnerWide,
            ]}
          >
            <Text style={styles.relatedTitle}>Related Features</Text>
            <View style={styles.relatedLinks}>
              {[
                { label: 'Trip Expenses', path: '/trip-expenses' },
                { label: 'Travel Budget', path: '/travel-budget' },
                { label: 'Group Expenses', path: '/group-expenses' },
                { label: 'Settlements', path: '/settlements' },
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
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginBottom: 20,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7C3AED',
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
  currenciesSection: {
    backgroundColor: '#F8FAFC',
    paddingVertical: 64,
    paddingHorizontal: 24,
  },
  relatedSection: { paddingVertical: 48, paddingHorizontal: 24 },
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
  currencyChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  currencyChip: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  currencyCode: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
    fontFamily: 'monospace',
  },
  currencyChipMore: {
    backgroundColor: '#EEF2FF',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  currencyCodeMore: { fontSize: 14, fontWeight: '600', color: '#4F46E5' },
  relatedTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 16,
  },
  relatedLinks: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  relatedLink: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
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
