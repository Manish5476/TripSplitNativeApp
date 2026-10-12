import React, { useRef, useState } from 'react';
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
import { radius, shadow } from '../components/wareku-onboarding/theme/tokens';
import { useResponsive } from '../components/wareku-onboarding/theme/useResponsive';
import { usePublicPlans } from '../hooks/useEntitlements';
import { useAuthStore } from '../stores/auth.store';
import AppIcon from '../components/common/AppIcon';

interface FallbackPlan {
  key: string;
  name: string;
  tagline: string;
  monthlyInr: number;
  yearlyInr: number;
  monthlyUsd: number;
  yearlyUsd: number;
  features: string[];
  isPopular?: boolean;
}

const FALLBACK_PLANS: FallbackPlan[] = [
  {
    key: 'free',
    name: 'Free Traveler',
    tagline: 'Essential ledger for casual weekend getaways & friend trips',
    monthlyInr: 0,
    yearlyInr: 0,
    monthlyUsd: 0,
    yearlyUsd: 0,
    features: [
      'Up to 5 active trips',
      'Up to 10 travelers per trip',
      'Up to 5 itinerary stops per trip',
      '3 AI receipt OCR scans / month',
      '1 monthly financial export (CSV/PDF)',
      'Multi-currency balance ledger',
      '100% offline logging & cloud sync',
    ],
  },
  {
    key: 'pro',
    name: 'Pro Explorer',
    tagline: 'For frequent travelers, group leaders, and road-trippers',
    monthlyInr: 399,
    yearlyInr: 3830,
    monthlyUsd: 4.99,
    yearlyUsd: 39.99,
    isPopular: true,
    features: [
      'Up to 50 active trips',
      'Up to 50 travelers per trip',
      'Up to 25 itinerary stops per trip',
      '30 AI receipt OCR scans / month',
      '25 monthly financial exports',
      'Advanced Category Analytics & Charts',
      'Custom Trip Covers & Wallpapers',
      'Recurring bill & subscription splits',
    ],
  },
  {
    key: 'super_pro',
    name: 'Super Pro Nomad',
    tagline:
      'Uncapped power for digital nomads, tour guides & global expeditions',
    monthlyInr: 899,
    yearlyInr: 8630,
    monthlyUsd: 9.99,
    yearlyUsd: 79.99,
    features: [
      'Unlimited trips & archives',
      'Up to 200 travelers per trip',
      'Up to 100 itinerary stops per trip',
      'Unlimited AI receipt scans',
      'Unlimited PDF, CSV & Excel exports',
      'All Pro analytics & features included',
      'Priority 24/7 dedicated support',
    ],
  },
];

export default function PricingPage() {
  const scrollRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();
  const { isDesktop, isWide } = useResponsive();
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const { data: serverPlans } = usePublicPlans();

  const [billingCycle, setBillingCycle] = useState<'month' | 'year'>('month');
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');

  const seo = PUBLIC_ROUTES_SEO.pricing;
  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Pricing', path: '/pricing' },
  ]);

  const handleCta = () => {
    if (isAuthenticated) {
      router.push('/(app)/plans');
    } else {
      router.push('/(auth)/login');
    }
  };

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
        {/* Hero Header */}
        <View style={styles.heroSection}>
          <View
            style={[
              styles.heroInner,
              (isDesktop || isWide) && styles.heroInnerDesktop,
            ]}
          >
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Transparent & Honest</Text>
            </View>
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 1 } as any)}
              style={[
                styles.heroHeading,
                isDesktop && styles.heroHeadingDesktop,
              ]}
            >
              Simple Pricing for{' '}
              <Text style={styles.heroHeadingAccent}>Every Journey</Text>
            </Text>
            <Text style={styles.heroSubheading}>
              Start splitting costs for free with your entire travel crew.
              Upgrade to Pro whenever you want automated AI receipt scanning,
              rich analytics, and expanded group capacity.
            </Text>

            {/* Controls Bar: Billing Cycle & Currency Switcher */}
            <View style={styles.controlsBar}>
              {/* Billing Cycle Toggle */}
              <View style={styles.togglePillGroup}>
                <Pressable
                  onPress={() => setBillingCycle('month')}
                  style={[
                    styles.toggleBtn,
                    billingCycle === 'month' && styles.toggleBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.toggleBtnText,
                      billingCycle === 'month' && styles.toggleBtnTextActive,
                    ]}
                  >
                    Monthly
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setBillingCycle('year')}
                  style={[
                    styles.toggleBtn,
                    billingCycle === 'year' && styles.toggleBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.toggleBtnText,
                      billingCycle === 'year' && styles.toggleBtnTextActive,
                    ]}
                  >
                    Yearly
                  </Text>
                  <View style={styles.saveBadge}>
                    <Text style={styles.saveBadgeText}>SAVE 20%</Text>
                  </View>
                </Pressable>
              </View>

              {/* Currency Toggle */}
              <View style={styles.currencyPillGroup}>
                <Pressable
                  onPress={() => setCurrency('INR')}
                  style={[
                    styles.currencyBtn,
                    currency === 'INR' && styles.currencyBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.currencyBtnText,
                      currency === 'INR' && styles.currencyBtnTextActive,
                    ]}
                  >
                    ₹ INR
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setCurrency('USD')}
                  style={[
                    styles.currencyBtn,
                    currency === 'USD' && styles.currencyBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.currencyBtnText,
                      currency === 'USD' && styles.currencyBtnTextActive,
                    ]}
                  >
                    $ USD
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>

        {/* Pricing Cards Section */}
        <View style={styles.pricingSection}>
          <View
            style={[
              styles.pricingContainer,
              isDesktop && styles.pricingContainerDesktop,
            ]}
          >
            {FALLBACK_PLANS.map(plan => {
              const isPro = plan.key === 'pro';
              const isSuper = plan.key === 'super_pro';

              // Look up server plan if available
              const serverPlan = serverPlans?.find(p => p.key === plan.key);

              let displayPrice = 'Free';
              let billingNote = '';
              const currencySymbol = currency === 'INR' ? '₹' : '$';

              if (plan.monthlyInr > 0) {
                if (currency === 'INR') {
                  const mPrice = serverPlan?.pricing?.amount ?? plan.monthlyInr;
                  const yPrice =
                    serverPlan?.pricing?.yearlyAmount ?? plan.yearlyInr;
                  displayPrice =
                    billingCycle === 'year' ? `₹${yPrice}` : `₹${mPrice}`;
                  billingNote =
                    billingCycle === 'year'
                      ? 'Billed annually (Save 20%)'
                      : `or ₹${yPrice}/yr (Save 20%)`;
                } else {
                  const tier = serverPlan?.pricing?.tiers?.USD;
                  const mPrice = tier?.amount ?? plan.monthlyUsd;
                  const yPrice = tier?.yearlyAmount ?? plan.yearlyUsd;
                  displayPrice =
                    billingCycle === 'year' ? `$${yPrice}` : `$${mPrice}`;
                  billingNote =
                    billingCycle === 'year'
                      ? 'Billed annually (Save 20%)'
                      : `or $${yPrice}/yr (Save 20%)`;
                }
              }

              const periodSuffix =
                plan.monthlyInr === 0
                  ? '/ forever'
                  : billingCycle === 'year'
                    ? '/ year'
                    : '/ month';

              return (
                <View
                  key={plan.key}
                  style={[
                    styles.planCard,
                    isPro && styles.planCardPro,
                    isSuper && styles.planCardSuper,
                  ]}
                >
                  {isPro && (
                    <View style={styles.popularBadge}>
                      <Text style={styles.popularBadgeText}>MOST POPULAR</Text>
                    </View>
                  )}

                  <View style={styles.planHeader}>
                    <Text
                      style={[styles.planName, isPro && styles.planNamePro]}
                    >
                      {serverPlan?.name ?? plan.name}
                    </Text>
                    <Text style={styles.planTagline}>
                      {serverPlan?.description ?? plan.tagline}
                    </Text>

                    <View style={styles.priceWrap}>
                      <Text style={styles.priceAmount}>{displayPrice}</Text>
                      <Text style={styles.pricePeriod}>{periodSuffix}</Text>
                    </View>
                    {billingNote !== '' && (
                      <Text style={styles.billingNote}>{billingNote}</Text>
                    )}
                  </View>

                  <Pressable
                    onPress={handleCta}
                    style={({ pressed }) => [
                      isPro || isSuper
                        ? styles.planBtnPrimary
                        : styles.planBtnSecondary,
                      pressed && styles.btnPressed,
                    ]}
                  >
                    <Text
                      style={[
                        isPro || isSuper
                          ? styles.planBtnPrimaryText
                          : styles.planBtnSecondaryText,
                      ]}
                    >
                      {plan.monthlyInr === 0
                        ? 'Get Started Free'
                        : `Upgrade to ${serverPlan?.name ?? plan.name}`}
                    </Text>
                  </Pressable>

                  <View style={styles.featuresList}>
                    {plan.features.map((feat, idx) => (
                      <View key={idx} style={styles.featureItem}>
                        <AppIcon
                          name="check"
                          size={16}
                          color={
                            isPro ? '#2563EB' : isSuper ? '#059669' : '#10B981'
                          }
                        />
                        <Text
                          style={[
                            styles.featureText,
                            idx === 0 && styles.featureTextBold,
                          ]}
                        >
                          {feat}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Feature Comparison Matrix & FAQ */}
        <View style={styles.comparisonSection}>
          <View style={styles.comparisonInner}>
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 2 } as any)}
              style={styles.comparisonHeading}
            >
              Frequently Asked Billing Questions
            </Text>

            <View style={styles.faqPreviewCard}>
              <Text style={styles.faqQ}>
                Does everyone in my travel group need to pay for Pro?
              </Text>
              <Text style={styles.faqA}>
                No! Only the trip organizer or member scanning receipts needs
                Pro. All other group members can join, log cash expenses, view
                balances, and settle debts for free without paying a single
                rupee.
              </Text>
            </View>

            <View style={styles.faqPreviewCard}>
              <Text style={styles.faqQ}>
                Can I cancel my membership at any time?
              </Text>
              <Text style={styles.faqA}>
                Yes. You can cancel auto-renewal with 1 tap in your account
                settings at any point. Your Pro benefits remain active until the
                end of the paid billing period, and your existing trips will
                never be deleted.
              </Text>
            </View>

            <View style={styles.faqPreviewCard}>
              <Text style={styles.faqQ}>
                What payment methods are supported?
              </Text>
              <Text style={styles.faqA}>
                We support instant UPI (Google Pay, PhonePe, Paytm, BHIM),
                Indian NetBanking, and all major Credit and Debit Cards (Visa,
                Mastercard, RuPay, Amex) through RBI-regulated 256-bit encrypted
                gateways.
              </Text>
            </View>
          </View>
        </View>

        {/* Call to Action */}
        <FinalCtaBanner onStartTrip={handleCta} />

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
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  heroInner: {
    maxWidth: 960,
    width: '100%',
    alignItems: 'center',
    textAlign: 'center',
  },
  heroInnerDesktop: {
    paddingVertical: 24,
  },
  badge: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginBottom: 18,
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
    marginBottom: 14,
    letterSpacing: -0.8,
  },
  heroHeadingDesktop: {
    fontSize: 48,
    lineHeight: 56,
    letterSpacing: -1.5,
  },
  heroHeadingAccent: {
    color: '#2563EB',
  },
  heroSubheading: {
    fontSize: 16,
    lineHeight: 25,
    color: '#475569',
    textAlign: 'center',
    maxWidth: 680,
    marginBottom: 28,
  },
  controlsBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  togglePillGroup: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: radius.pill,
    padding: 4,
    alignItems: 'center',
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    gap: 6,
  },
  toggleBtnActive: {
    backgroundColor: '#FFFFFF',
    ...shadow.soft,
  },
  toggleBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  toggleBtnTextActive: {
    color: '#0F172A',
    fontWeight: '700',
  },
  saveBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  saveBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  currencyPillGroup: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: radius.pill,
    padding: 4,
  },
  currencyBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
  },
  currencyBtnActive: {
    backgroundColor: '#FFFFFF',
    ...shadow.soft,
  },
  currencyBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  currencyBtnTextActive: {
    color: '#0F172A',
    fontWeight: '700',
  },
  pricingSection: {
    width: '100%',
    paddingVertical: 56,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  pricingContainer: {
    maxWidth: 1140,
    width: '100%',
    flexDirection: 'column',
    gap: 24,
  },
  pricingContainerDesktop: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  planCard: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 24,
    padding: 32,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'space-between',
    ...shadow.soft,
  },
  planCardPro: {
    backgroundColor: '#FFFFFF',
    borderColor: '#2563EB',
    borderWidth: 2,
    position: 'relative',
    ...shadow.glow,
  },
  planCardSuper: {
    backgroundColor: '#FFFFFF',
    borderColor: '#10B981',
    borderWidth: 1.5,
    ...shadow.soft,
  },
  popularBadge: {
    position: 'absolute',
    top: -13,
    alignSelf: 'center',
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  popularBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  planHeader: {
    marginBottom: 24,
  },
  planName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 6,
  },
  planNamePro: {
    color: '#2563EB',
  },
  planTagline: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 18,
    minHeight: 38,
  },
  priceWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  priceAmount: {
    fontSize: 38,
    fontWeight: '900',
    color: '#0F172A',
  },
  pricePeriod: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  billingNote: {
    fontSize: 12,
    fontWeight: '600',
    color: '#10B981',
    marginTop: 6,
  },
  planBtnPrimary: {
    backgroundColor: '#2563EB',
    paddingVertical: 13,
    borderRadius: radius.pill,
    alignItems: 'center',
    marginBottom: 28,
    ...shadow.soft,
  },
  planBtnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  planBtnSecondary: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingVertical: 13,
    borderRadius: radius.pill,
    alignItems: 'center',
    marginBottom: 28,
  },
  planBtnSecondaryText: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '700',
  },
  featuresList: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  featureText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#334155',
    flex: 1,
  },
  featureTextBold: {
    fontWeight: '700',
    color: '#0F172A',
  },
  comparisonSection: {
    width: '100%',
    paddingVertical: 48,
    paddingHorizontal: 24,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  comparisonInner: {
    maxWidth: 800,
    width: '100%',
    gap: 16,
  },
  comparisonHeading: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 16,
  },
  faqPreviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  faqQ: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  faqA: {
    fontSize: 13,
    lineHeight: 21,
    color: '#64748B',
  },
  btnPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
