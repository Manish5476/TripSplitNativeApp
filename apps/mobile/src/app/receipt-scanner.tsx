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

const SCANNER_STEPS = [
  {
    step: '01',
    title: 'Snap the Receipt',
    desc: 'Point your phone camera at any printed or digital receipt. The AI scanner works in any lighting condition and any language.',
  },
  {
    step: '02',
    title: 'AI Parses the Items',
    desc: "Wakeru's OCR engine reads vendor name, date, each line item, subtotals, taxes, and tips automatically.",
  },
  {
    step: '03',
    title: 'Assign to Group Members',
    desc: 'Tap to assign individual items to specific friends. Alex had the steak? Tap her name. Done in seconds.',
  },
  {
    step: '04',
    title: 'Add to the Group Trip',
    desc: 'The correctly split expense is logged to your current trip, all balances updated instantly across the group.',
  },
];

const SCANNER_SPECS = [
  { label: 'Receipt Types', value: 'Printed, digital, handwritten' },
  { label: 'Languages', value: '25+ languages supported' },
  { label: 'Processing Time', value: 'Under 3 seconds on average' },
  { label: 'Offline Mode', value: 'Queued and synced when online' },
  { label: 'Data Retention', value: 'Images deleted after OCR extraction' },
  { label: 'Availability', value: 'Wakeru Pro (Free trial available)' },
];

export default function ReceiptScannerPage() {
  const insets = useSafeAreaInsets();
  const { isDesktop, isWide } = useResponsive();
  const seo = PUBLIC_ROUTES_SEO.receiptScanner;

  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Receipt Scanner', path: '/receipt-scanner' },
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
              <Text style={styles.badgeText}>AI Receipt Scanner</Text>
            </View>
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 1 } as any)}
              style={[
                styles.heroHeading,
                isDesktop && styles.heroHeadingDesktop,
              ]}
            >
              Scan Receipts, Split{'\n'}
              <Text style={styles.heroHeadingAccent}>Every Item Instantly</Text>
            </Text>
            <Text style={styles.heroSubheading}>
              Wakeru's AI receipt scanner reads any printed or digital receipt
              in seconds. Assign individual items to specific group members — no
              more splitting a shared bill evenly when everyone ordered
              something different.
            </Text>
            <Pressable
              onPress={() => router.push('/(auth)/login')}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.btnPressed,
              ]}
            >
              <Text style={styles.primaryBtnText}>
                Try Receipt Scanner Free
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Steps */}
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
              How the AI Receipt Scanner Works
            </Text>
            <View
              style={[styles.stepsGrid, isDesktop && styles.stepsGridDesktop]}
            >
              {SCANNER_STEPS.map((s, idx) => (
                <View key={idx} style={styles.stepCard}>
                  <Text style={styles.stepNumber}>{s.step}</Text>
                  <Text style={styles.stepTitle}>{s.title}</Text>
                  <Text style={styles.stepDesc}>{s.desc}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Specs */}
        <View style={styles.specsSection}>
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
              Receipt Scanner Specifications
            </Text>
            <View style={styles.specsList}>
              {SCANNER_SPECS.map((spec, idx) => (
                <View key={idx} style={styles.specRow}>
                  <Text style={styles.specLabel}>{spec.label}</Text>
                  <Text style={styles.specValue}>{spec.value}</Text>
                </View>
              ))}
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
                { label: 'Bill Splitting', path: '/bill-splitting' },
                { label: 'Expense Splitting', path: '/expense-splitting' },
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
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginBottom: 20,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#D97706',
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
  specsSection: {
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
  specsList: { gap: 0 },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  specLabel: { fontSize: 14, color: '#64748B', fontWeight: '600' },
  specValue: {
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '700',
    maxWidth: '55%',
    textAlign: 'right',
  },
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
