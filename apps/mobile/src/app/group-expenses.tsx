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

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Create a Group',
    desc: 'Name your trip — "Bali 2026", "Weekend in Goa" — and invite your travel crew with a link.',
  },
  {
    step: '02',
    title: 'Log Every Expense',
    desc: 'Add hotel bills, meals, transport, and tours. Use any currency. Wakeru converts them all to your group currency in real time.',
  },
  {
    step: '03',
    title: 'Smart Splitting',
    desc: 'Split costs equally, by percentage, or by exact amounts. Or scan a receipt with AI and assign individual items.',
  },
  {
    step: '04',
    title: 'Settle Instantly',
    desc: 'Wakeru calculates who owes whom with minimum transactions. Settle via UPI, PayPal, or bank transfer — one tap.',
  },
];

const USE_CASES = [
  {
    title: 'Weekend Road Trips',
    desc: 'Petrol, hotel, tolls, food — log it as you go and settle before you drive home.',
  },
  {
    title: 'International Group Travel',
    desc: '10 people, 5 countries, 8 currencies — Wakeru handles every exchange rate.',
  },
  {
    title: 'Friend Groups & Flatmates',
    desc: 'Not just travel — use Wakeru for any shared expense between friends.',
  },
  {
    title: 'Family Trips',
    desc: 'Track the family vacation budget, split between couples, and keep the spreadsheet-resistant uncle in the loop.',
  },
];

export default function GroupExpensesPage() {
  const insets = useSafeAreaInsets();
  const { isDesktop, isWide } = useResponsive();
  const seo = PUBLIC_ROUTES_SEO.groupExpenses;

  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Group Expenses', path: '/group-expenses' },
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
              <Text style={styles.badgeText}>Group Expense Splitting</Text>
            </View>
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 1 } as any)}
              style={[
                styles.heroHeading,
                isDesktop && styles.heroHeadingDesktop,
              ]}
            >
              Split Group Travel Costs{'\n'}
              <Text style={styles.heroHeadingAccent}>
                Without the Awkwardness
              </Text>
            </Text>
            <Text style={styles.heroSubheading}>
              Wakeru is the group expense splitter built for real travel groups
              — up to 50 people, any number of currencies, any split method.
              Every expense tracked, every balance visible in real time.
            </Text>
            <Pressable
              onPress={() => router.push('/(auth)/login')}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.btnPressed,
              ]}
            >
              <Text style={styles.primaryBtnText}>Start Splitting Free</Text>
            </Pressable>
          </View>
        </View>

        {/* How it works */}
        <View style={styles.stepsSection}>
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
              How Group Expense Splitting Works
            </Text>
            <View
              style={[styles.stepsGrid, isDesktop && styles.stepsGridDesktop]}
            >
              {HOW_IT_WORKS.map((item, idx) => (
                <View key={idx} style={styles.stepCard}>
                  <Text style={styles.stepNumber}>{item.step}</Text>
                  <Text style={styles.stepTitle}>{item.title}</Text>
                  <Text style={styles.stepDesc}>{item.desc}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Use cases */}
        <View style={styles.useCasesSection}>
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
              Perfect for Every Group
            </Text>
            <View
              style={[
                styles.useCasesGrid,
                isDesktop && styles.useCasesGridDesktop,
              ]}
            >
              {USE_CASES.map((uc, idx) => (
                <View key={idx} style={styles.useCaseCard}>
                  <Text style={styles.useCaseTitle}>{uc.title}</Text>
                  <Text style={styles.useCaseDesc}>{uc.desc}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Internal links */}
        <View style={styles.relatedSection}>
          <View
            style={[
              styles.sectionInner,
              (isDesktop || isWide) && styles.sectionInnerWide,
            ]}
          >
            <Text style={styles.relatedTitle}>Explore More Features</Text>
            <View style={styles.relatedLinks}>
              {[
                { label: 'Bill Splitting', path: '/bill-splitting' },
                { label: 'Multi-Currency', path: '/multi-currency' },
                { label: 'Receipt Scanner', path: '/receipt-scanner' },
                { label: 'Settlements', path: '/settlements' },
                { label: 'Travel Budget', path: '/travel-budget' },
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
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginBottom: 20,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4F46E5',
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
  stepsSection: { paddingVertical: 64, paddingHorizontal: 24 },
  useCasesSection: {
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
  stepsGrid: { flexDirection: 'column', gap: 16 },
  stepsGridDesktop: { flexDirection: 'row', flexWrap: 'wrap' },
  stepCard: {
    flex: 1,
    minWidth: 220,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 24,
  },
  stepNumber: {
    fontSize: 32,
    fontWeight: '900',
    color: '#E2E8F0',
    marginBottom: 8,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  stepDesc: { fontSize: 14, color: '#64748B', lineHeight: 22 },
  useCasesGrid: { flexDirection: 'column', gap: 16 },
  useCasesGridDesktop: { flexDirection: 'row', flexWrap: 'wrap' },
  useCaseCard: {
    flex: 1,
    minWidth: 220,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  useCaseTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  useCaseDesc: { fontSize: 14, color: '#64748B', lineHeight: 22 },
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
