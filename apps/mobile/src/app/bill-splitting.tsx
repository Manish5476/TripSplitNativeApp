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

const SPLIT_METHODS = [
  {
    icon: '➗',
    title: 'Equal Split',
    desc: 'Divide the total evenly across everyone — the most common method for shared meals, Ubers, or entrance fees.',
  },
  {
    icon: '📊',
    title: 'Percentage Split',
    desc: 'Assign a custom percentage to each person. Great for situations where people share costs proportionally to room size, income, or agreement.',
  },
  {
    icon: '💰',
    title: 'Exact Amounts',
    desc: 'Specify precisely what each person owes down to the cent. Full control for any scenario.',
  },
  {
    icon: '🧾',
    title: 'Itemized Receipt Split',
    desc: "Use Wakeru's AI scanner to parse any receipt and assign individual line items to specific people. Everyone pays only for what they ordered.",
  },
];

const SCENARIOS = [
  {
    title: 'Restaurant Bills',
    desc: 'Stop calculating who had the steak and who had the salad — Wakeru scans the receipt and assigns items.',
  },
  {
    title: 'Hotel & Accommodation',
    desc: 'Split a villa, apartment, or hotel across multiple rooms and couples without spreadsheet errors.',
  },
  {
    title: 'Activities & Tours',
    desc: 'Some people opted out of the boat tour — exclude them from that expense in one tap.',
  },
  {
    title: 'Shared Transport',
    desc: 'Airport taxis, rental cars, petrol — split the cost of getting there however makes sense.',
  },
];

export default function BillSplittingPage() {
  const insets = useSafeAreaInsets();
  const { isDesktop, isWide } = useResponsive();
  const seo = PUBLIC_ROUTES_SEO.billSplitting;

  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Bill Splitting', path: '/bill-splitting' },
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
              <Text style={styles.badgeText}>Bill Splitting App</Text>
            </View>
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 1 } as any)}
              style={[
                styles.heroHeading,
                isDesktop && styles.heroHeadingDesktop,
              ]}
            >
              Split Bills & Expenses{'\n'}
              <Text style={styles.heroHeadingAccent}>4 Different Ways</Text>
            </Text>
            <Text style={styles.heroSubheading}>
              Wakeru is the most flexible bill splitting app for groups. Equal
              splits, percentage splits, exact amounts, or AI receipt
              itemization — choose the right method for every expense.
            </Text>
            <Pressable
              onPress={() => router.push('/(auth)/login')}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.btnPressed,
              ]}
            >
              <Text style={styles.primaryBtnText}>Split Bills Free</Text>
            </Pressable>
          </View>
        </View>

        {/* Split Methods */}
        <View style={styles.methodsSection}>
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
              4 Ways to Split Any Bill
            </Text>
            <View
              style={[
                styles.methodsGrid,
                isDesktop && styles.methodsGridDesktop,
              ]}
            >
              {SPLIT_METHODS.map((m, idx) => (
                <View key={idx} style={styles.methodCard}>
                  <Text style={styles.methodIcon}>{m.icon}</Text>
                  <Text style={styles.methodTitle}>{m.title}</Text>
                  <Text style={styles.methodDesc}>{m.desc}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Scenarios */}
        <View style={styles.scenariosSection}>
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
              Split Anything, Any Way
            </Text>
            <View
              style={[
                styles.scenariosGrid,
                isDesktop && styles.scenariosGridDesktop,
              ]}
            >
              {SCENARIOS.map((s, idx) => (
                <View key={idx} style={styles.scenarioCard}>
                  <Text style={styles.scenarioTitle}>{s.title}</Text>
                  <Text style={styles.scenarioDesc}>{s.desc}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Related links */}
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
                { label: 'Receipt Scanner', path: '/receipt-scanner' },
                { label: 'Group Expenses', path: '/group-expenses' },
                { label: 'Settlements', path: '/settlements' },
                { label: 'Expense Splitting', path: '/expense-splitting' },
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
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginBottom: 20,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#EA580C',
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
  methodsSection: { paddingVertical: 64, paddingHorizontal: 24 },
  scenariosSection: {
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
  methodsGrid: { flexDirection: 'column', gap: 16 },
  methodsGridDesktop: { flexDirection: 'row', flexWrap: 'wrap' },
  methodCard: {
    flex: 1,
    minWidth: 220,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  methodIcon: { fontSize: 28, marginBottom: 12 },
  methodTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  methodDesc: { fontSize: 14, color: '#64748B', lineHeight: 22 },
  scenariosGrid: { flexDirection: 'column', gap: 16 },
  scenariosGridDesktop: { flexDirection: 'row', flexWrap: 'wrap' },
  scenarioCard: {
    flex: 1,
    minWidth: 220,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  scenarioTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  scenarioDesc: { fontSize: 14, color: '#64748B', lineHeight: 22 },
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
