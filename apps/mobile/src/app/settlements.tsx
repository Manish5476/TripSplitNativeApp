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

const SETTLEMENT_FEATURES = [
  {
    icon: '🧮',
    title: 'Smart Debt Simplification',
    desc: "Wakeru models your group's debts as a graph and computes the minimum number of transfers needed to clear all balances. 10 transactions can become 3.",
  },
  {
    icon: '💸',
    title: 'One-Tap Payment Links',
    desc: "When it's time to settle, Wakeru generates payment links for UPI, PayPal, and popular local payment apps. One tap — money moves instantly.",
  },
  {
    icon: '✅',
    title: 'Confirm Payments',
    desc: 'Both the payer and the receiver confirm a settlement in-app. Balances update immediately across the entire group with a full audit trail.',
  },
  {
    icon: '🔔',
    title: 'Settlement Reminders',
    desc: 'Wakeru sends gentle reminders to group members with outstanding balances. No more awkward follow-up messages about who still owes money.',
  },
  {
    icon: '📋',
    title: 'Settlement History',
    desc: 'Every settled payment is recorded with timestamp, payer, receiver, and amount. Your complete group financial history, always available.',
  },
  {
    icon: '🌐',
    title: 'Multi-Currency Settlement',
    desc: "Settle in any currency. Wakeru shows the exact amount owed in the recipient's preferred currency based on the latest exchange rates.",
  },
];

export default function SettlementsPage() {
  const insets = useSafeAreaInsets();
  const { isDesktop, isWide } = useResponsive();
  const seo = PUBLIC_ROUTES_SEO.settlements;

  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Settlements', path: '/settlements' },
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
              <Text style={styles.badgeText}>Debt Settlements</Text>
            </View>
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 1 } as any)}
              style={[
                styles.heroHeading,
                isDesktop && styles.heroHeadingDesktop,
              ]}
            >
              Settle Group Debts{'\n'}
              <Text style={styles.heroHeadingAccent}>
                With Minimum Transfers
              </Text>
            </Text>
            <Text style={styles.heroSubheading}>
              Wakeru's smart settlement engine calculates the fewest possible
              payments needed to clear all group balances. No awkward IOUs —
              just a clean slate after every trip.
            </Text>
            <Pressable
              onPress={() => router.push('/(auth)/login')}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.btnPressed,
              ]}
            >
              <Text style={styles.primaryBtnText}>Start Settling Free</Text>
            </Pressable>
          </View>
        </View>

        {/* Settlement features */}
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
              Smart Group Settlement Tools
            </Text>
            <View
              style={[
                styles.featuresGrid,
                isDesktop && styles.featuresGridDesktop,
              ]}
            >
              {SETTLEMENT_FEATURES.map((f, idx) => (
                <View key={idx} style={styles.featureCard}>
                  <Text style={styles.featureIcon}>{f.icon}</Text>
                  <Text style={styles.featureTitle}>{f.title}</Text>
                  <Text style={styles.featureDesc}>{f.desc}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Explainer */}
        <View style={styles.explainerSection}>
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
              How Debt Simplification Works
            </Text>
            <Text style={styles.explainerText}>
              In a group of 8 people with 25 shared expenses, the naive approach
              requires up to 56 individual transactions to fully settle all
              debts. Wakeru's graph-based algorithm reduces this to as few as 7
              transfers — one per person except the last.{'\n\n'}
              The algorithm treats group debts as a directed graph: each member
              has a net balance (positive or negative) after all expenses are
              tallied. Wakeru then greedily matches the largest creditor with
              the largest debtor, repeating until all balances reach zero.
              {'\n\n'}
              Result: the minimum possible payments, the clearest possible
              instructions, and no one leaves the trip still owing complicated
              amounts to multiple people.
            </Text>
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
                { label: 'Expense Splitting', path: '/expense-splitting' },
                { label: 'Group Expenses', path: '/group-expenses' },
                { label: 'Bill Splitting', path: '/bill-splitting' },
                { label: 'Multi-Currency', path: '/multi-currency' },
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
    backgroundColor: '#DCFCE7',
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
  explainerSection: {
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
  explainerText: { fontSize: 16, color: '#475569', lineHeight: 26 },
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
