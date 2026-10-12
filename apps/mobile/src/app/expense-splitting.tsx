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
import { ExpenseSplittingShowcase } from '../components/wareku-onboarding/components/ExpenseSplittingShowcase';
import { AiReceiptShowcase } from '../components/wareku-onboarding/components/AiReceiptShowcase';
import { SettlementShowcase } from '../components/wareku-onboarding/components/SettlementShowcase';
import { FinalCtaBanner } from '../components/wareku-onboarding/components/FinalCtaBanner';
import { radius, shadow } from '../components/wareku-onboarding/theme/tokens';
import { useResponsive } from '../components/wareku-onboarding/theme/useResponsive';
import AppIcon from '../components/common/AppIcon';

const MODES = [
  {
    title: 'Equal Split',
    description:
      'Evenly divide shared vacation expenses like Airbnb stays, rental cars, and group grocery runs in 1 tap.',
    icon: 'users',
    badge: 'Most Popular',
  },
  {
    title: 'Exact Amount Shares',
    description:
      'Assign specific currency amounts per member. Ideal when someone bought their own drinks or souvenirs.',
    icon: 'dollar-sign',
    badge: 'Precision',
  },
  {
    title: 'Custom Percentages',
    description:
      'Split costs proportionally (e.g. 60/40 for couples, or custom shares based on room sizes in vacation villas).',
    icon: 'percent',
    badge: 'Proportional',
  },
  {
    title: 'AI Itemized Checks',
    description:
      'Snap the dining receipt with your camera. Our AI parses every line item, tax, and tip for painless assignment.',
    icon: 'receipt',
    badge: 'Smart OCR',
  },
];

export default function ExpenseSplittingPage() {
  const scrollRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();
  const { isDesktop, isWide } = useResponsive();
  const seo = PUBLIC_ROUTES_SEO.expenseSplitting;

  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Expense Splitting', path: '/expense-splitting' },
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
                Fair • Flexible • Transparent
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
              Group Expense Splitting{' '}
              <Text style={styles.heroHeadingAccent}>Done Right</Text>
            </Text>
            <Text style={styles.heroSubheading}>
              Whether splitting a luxury villa evenly or breaking down complex
              dinners with different appetites, Wakeru adapts to any scenario
              with mathematical accuracy and total transparency.
            </Text>
          </View>
        </View>

        {/* 4 Splitting Modes Grid */}
        <View style={styles.modesSection}>
          <View
            style={[
              styles.modesContainer,
              isDesktop && styles.modesContainerDesktop,
            ]}
          >
            {MODES.map((mode, idx) => (
              <View
                key={idx}
                style={[styles.modeCard, isDesktop && styles.modeCardDesktop]}
              >
                <View style={styles.modeTopRow}>
                  <View style={styles.iconWrap}>
                    <AppIcon
                      name={mode.icon as any}
                      size={20}
                      color="#2563EB"
                    />
                  </View>
                  <View style={styles.modeBadge}>
                    <Text style={styles.modeBadgeText}>{mode.badge}</Text>
                  </View>
                </View>
                <Text
                  accessibilityRole="header"
                  {...({ 'aria-level': 2 } as any)}
                  style={styles.modeTitle}
                >
                  {mode.title}
                </Text>
                <Text style={styles.modeDescription}>{mode.description}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Deep Dive Showcase 1: Interactive Splitting Engine */}
        <ExpenseSplittingShowcase />

        {/* Deep Dive Showcase 2: AI Receipt Parsing */}
        <AiReceiptShowcase />

        {/* Deep Dive Showcase 3: Debt Minimization */}
        <SettlementShowcase />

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
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginBottom: 20,
  },
  badgeText: {
    color: '#2563EB',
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
    color: '#2563EB',
  },
  heroSubheading: {
    fontSize: 17,
    lineHeight: 26,
    color: '#475569',
    textAlign: 'center',
    maxWidth: 680,
  },
  modesSection: {
    width: '100%',
    paddingVertical: 56,
    paddingHorizontal: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  modesContainer: {
    maxWidth: 1200,
    width: '100%',
    flexDirection: 'column',
    gap: 20,
  },
  modesContainerDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
  },
  modeCard: {
    flex: 1,
    minWidth: 260,
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...shadow.soft,
  },
  modeCardDesktop: {
    width: '47%',
    flexGrow: 1,
  },
  modeTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modeBadge: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  modeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },
  modeTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  modeDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: '#64748B',
  },
});
