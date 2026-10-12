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
import { ProblemTransformationSection } from '../components/wareku-onboarding/components/ProblemTransformationSection';
import { SettlementShowcase } from '../components/wareku-onboarding/components/SettlementShowcase';
import { FinalCtaBanner } from '../components/wareku-onboarding/components/FinalCtaBanner';
import { radius, shadow } from '../components/wareku-onboarding/theme/tokens';
import { useResponsive } from '../components/wareku-onboarding/theme/useResponsive';
import AppIcon from '../components/common/AppIcon';

const STEPS = [
  {
    number: '01',
    title: 'Create Your Trip & Invite Friends',
    description:
      'Set up your adventure in seconds. Pick your primary currency, invite travel companions via private trip link or QR code, and organize itinerary stops collaboratively.',
    icon: 'compass',
  },
  {
    number: '02',
    title: 'Log Shared Bills in Any Currency',
    description:
      'Pay in Yen, Euros, or Dollars. Snap a paper receipt to itemize each meal, or type an amount. Wakeru automatically converts currencies with live interbank FX rates.',
    icon: 'camera',
  },
  {
    number: '03',
    title: 'Automated Debt Minimization',
    description:
      'Instead of everyone paying each other back in confusing circles, our graph algorithm simplifies debts. A 10-person group with 40 expenses settles in just 4 simple transfers.',
    icon: 'git-merge',
  },
  {
    number: '04',
    title: '1-Tap Settlements & Wrapped Stories',
    description:
      'Settle up with local payment rails (UPI, PayPal, bank transfer) and mark balances paid. When the trip wraps, enjoy a personalized financial and visual journey recap.',
    icon: 'check-circle-2',
  },
];

export default function HowItWorksPage() {
  const scrollRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();
  const { isDesktop, isWide } = useResponsive();
  const seo = PUBLIC_ROUTES_SEO.howItWorks;

  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'How It Works', path: '/how-it-works' },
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
              <Text style={styles.badgeText}>Simple 4-Step Process</Text>
            </View>
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 1 } as any)}
              style={[
                styles.heroHeading,
                isDesktop && styles.heroHeadingDesktop,
              ]}
            >
              How <Text style={styles.heroHeadingAccent}>Wakeru</Text> Works
            </Text>
            <Text style={styles.heroSubheading}>
              Never calculate shared vacation costs on restaurant napkins again.
              Wakeru eliminates the math anxiety and keeps every traveler
              aligned from departure to homecoming.
            </Text>
          </View>
        </View>

        {/* 4 Steps Grid */}
        <View style={styles.stepsSection}>
          <View
            style={[
              styles.stepsContainer,
              isDesktop && styles.stepsContainerDesktop,
            ]}
          >
            {STEPS.map((step, idx) => (
              <View
                key={idx}
                style={[styles.stepCard, isDesktop && styles.stepCardDesktop]}
              >
                <View style={styles.stepTopRow}>
                  <Text style={styles.stepNumber}>{step.number}</Text>
                  <View style={styles.stepIconWrap}>
                    <AppIcon
                      name={step.icon as any}
                      size={22}
                      color="#2563EB"
                    />
                  </View>
                </View>
                <Text
                  accessibilityRole="header"
                  {...({ 'aria-level': 2 } as any)}
                  style={styles.stepTitle}
                >
                  {step.title}
                </Text>
                <Text style={styles.stepDescription}>{step.description}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Before vs After Transformation */}
        <ProblemTransformationSection />

        {/* Algorithmic Debt Settlement Showcase */}
        <SettlementShowcase />

        {/* Final CTA Banner */}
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
    maxWidth: 860,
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
    fontSize: 34,
    lineHeight: 42,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: -0.8,
  },
  heroHeadingDesktop: {
    fontSize: 52,
    lineHeight: 60,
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
  stepsSection: {
    width: '100%',
    paddingVertical: 64,
    paddingHorizontal: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  stepsContainer: {
    maxWidth: 1200,
    width: '100%',
    flexDirection: 'column',
    gap: 24,
  },
  stepsContainerDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 28,
  },
  stepCard: {
    flex: 1,
    minWidth: 260,
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    padding: 28,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...shadow.soft,
  },
  stepCardDesktop: {
    width: '47%',
    flexGrow: 1,
  },
  stepTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  stepNumber: {
    fontSize: 32,
    fontWeight: '900',
    color: '#CBD5E1',
    letterSpacing: -1,
  },
  stepIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
    lineHeight: 26,
  },
  stepDescription: {
    fontSize: 15,
    lineHeight: 23,
    color: '#64748B',
  },
});
