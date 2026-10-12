import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { radius, shadow } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import { usePublicPlans } from '../../../hooks/useEntitlements';
import AppIcon from '../../common/AppIcon';

export function PricingPreviewSection() {
  const { isDesktop, isTablet, isWide } = useResponsive();
  const isRowLayout = isDesktop || isTablet || isWide;
  const { data: plans = [], isLoading } = usePublicPlans();
  const [billingCycle, setBillingCycle] = useState<'month' | 'year'>('month');

  // Fallback plans if backend query is offline
  const fallbackPlans = [
    {
      key: 'free',
      name: 'Free',
      description:
        'Everything required to travel and split expenses with friends.',
      pricing: { amount: 0, currency: 'INR' },
      featuresList: [
        'Unlimited group trips & friends',
        'Multi-currency travel tracking',
        'Automatic debt simplification',
        'Offline trip logging',
      ],
    },
    {
      key: 'pro',
      name: 'Pro',
      description:
        'Advanced AI receipt itemization, live FX, and rich travel stats.',
      pricing: {
        amount: billingCycle === 'month' ? 399 : 319,
        currency: 'INR',
      },
      featuresList: [
        'Everything in Free',
        'AI camera receipt scanner',
        'Trip Wrapped annual recap',
        'PDF & CSV detailed ledger exports',
      ],
      isPopular: true,
    },
  ];

  const displayPlans = plans.length > 0 ? plans : fallbackPlans;

  return (
    <View style={styles.sectionOuter} id="pricing">
      <View style={styles.sectionInner}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.eyebrowPill}>
            <Text style={styles.eyebrow}>TRANSPARENT MEMBERSHIP</Text>
          </View>
          <Text
            style={[
              styles.headline,
              isDesktop ? styles.headlineDesktop : styles.headlineMobile,
            ]}
          >
            Simple pricing for every crew.
          </Text>
          <Text style={styles.subheadline}>
            Start 100% free with your entire group. Upgrade to Pro whenever you
            want automated AI receipt scanning and advanced analytics.
          </Text>

          {/* Billing Cycle Switcher */}
          <View style={styles.cycleToggleRow}>
            <Pressable
              onPress={() => setBillingCycle('month')}
              style={[
                styles.cycleBtn,
                billingCycle === 'month' && styles.cycleBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.cycleBtnText,
                  billingCycle === 'month' && styles.cycleBtnTextActive,
                ]}
              >
                Monthly
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setBillingCycle('year')}
              style={[
                styles.cycleBtn,
                billingCycle === 'year' && styles.cycleBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.cycleBtnText,
                  billingCycle === 'year' && styles.cycleBtnTextActive,
                ]}
              >
                Annual (Save 20%)
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Pricing Cards */}
        {isLoading ? (
          <ActivityIndicator
            size="large"
            color="#2563EB"
            style={{ padding: 40 }}
          />
        ) : (
          <View
            style={[styles.plansGrid, isRowLayout && styles.plansGridDesktop]}
          >
            {displayPlans.map((plan: any) => {
              const isFree = (plan.pricing?.amount || 0) === 0;
              const isPopular = plan.isPopular || plan.key === 'pro';

              return (
                <View
                  key={plan.key}
                  style={[styles.planCard, isPopular && styles.planCardPopular]}
                >
                  {isPopular && (
                    <View style={styles.popularBadge}>
                      <Text style={styles.popularBadgeText}>RECOMMENDED</Text>
                    </View>
                  )}

                  <Text style={styles.planName}>{plan.name}</Text>
                  <Text style={styles.planDesc}>{plan.description}</Text>

                  {/* Price */}
                  <View style={styles.priceRow}>
                    <Text style={styles.priceAmount}>
                      {isFree ? 'Free' : `₹${plan.pricing?.amount || 399}`}
                    </Text>
                    {!isFree && (
                      <Text style={styles.pricePeriod}>
                        /
                        {billingCycle === 'month'
                          ? 'month'
                          : 'mo billed yearly'}
                      </Text>
                    )}
                  </View>

                  <View style={styles.divider} />

                  {/* Features */}
                  <View style={styles.featureList}>
                    {(
                      plan.featuresList || [
                        'Unlimited group trips',
                        'Multi-currency travel tracking',
                        'Graph debt simplification',
                        '1-Tap settlement',
                      ]
                    ).map((feat: string, i: number) => (
                      <View key={i} style={styles.featureItem}>
                        <AppIcon name="check" size={14} color="#10B981" />
                        <Text style={styles.featureText}>{feat}</Text>
                      </View>
                    ))}
                  </View>

                  {/* CTA */}
                  <Pressable
                    onPress={() =>
                      router.push(isFree ? '/(auth)/login' : '/pricing')
                    }
                    style={({ pressed }) => [
                      styles.ctaBtn,
                      isPopular ? styles.ctaBtnPopular : styles.ctaBtnFree,
                      pressed && { opacity: 0.85 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.ctaBtnText,
                        isPopular && styles.ctaBtnTextPopular,
                      ]}
                    >
                      {isFree ? 'Start Free' : 'Upgrade to Pro'}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}

        {/* Feature Comparison Link */}
        <Pressable
          onPress={() => router.push('/pricing')}
          style={styles.compareLinkRow}
        >
          <Text style={styles.compareLinkText}>
            See full feature comparison table
          </Text>
          <AppIcon name="arrow-right" size={14} color="#2563EB" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionOuter: {
    width: '100%',
    backgroundColor: '#FAFCFF',
    paddingVertical: 72,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  sectionInner: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    textAlign: 'center',
    maxWidth: 720,
    marginBottom: 44,
  },
  eyebrowPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.pill,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(37, 99, 235, 0.15)',
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '800',
    color: '#2563EB',
    letterSpacing: 0.8,
  },
  headline: {
    fontWeight: '900',
    color: '#0F172A',
    textAlign: 'center',
    letterSpacing: -1,
  },
  headlineMobile: {
    fontSize: 32,
    lineHeight: 38,
  },
  headlineDesktop: {
    fontSize: 44,
    lineHeight: 50,
  },
  subheadline: {
    fontSize: 16,
    lineHeight: 26,
    color: '#475569',
    marginTop: 14,
    textAlign: 'center',
    maxWidth: 600,
  },
  cycleToggleRow: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: radius.pill,
    padding: 4,
    marginTop: 24,
  },
  cycleBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  cycleBtnActive: {
    backgroundColor: '#FFFFFF',
    ...shadow.soft,
  },
  cycleBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  cycleBtnTextActive: {
    color: '#0F172A',
    fontWeight: '700',
  },
  plansGrid: {
    flexDirection: 'column',
    gap: 24,
    width: '100%',
    maxWidth: 820,
  },
  plansGridDesktop: {
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'center',
  },
  planCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 28,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'space-between',
    ...shadow.card,
  },
  planCardPopular: {
    borderColor: '#2563EB',
    borderWidth: 2,
    position: 'relative',
  },
  popularBadge: {
    position: 'absolute',
    top: -12,
    alignSelf: 'center',
    backgroundColor: '#2563EB',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  popularBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  planName: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
    marginTop: 4,
  },
  planDesc: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 6,
    lineHeight: 18,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginTop: 18,
    marginBottom: 4,
  },
  priceAmount: {
    fontSize: 34,
    fontWeight: '900',
    color: '#0F172A',
  },
  pricePeriod: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 18,
  },
  featureList: {
    gap: 12,
    marginBottom: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  featureText: {
    fontSize: 13.5,
    color: '#334155',
  },
  ctaBtn: {
    paddingVertical: 12,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaBtnFree: {
    backgroundColor: '#F1F5F9',
  },
  ctaBtnPopular: {
    backgroundColor: '#2563EB',
    ...shadow.soft,
  },
  ctaBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  ctaBtnTextPopular: {
    color: '#FFFFFF',
  },
  compareLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 32,
    paddingVertical: 8,
  },
  compareLinkText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2563EB',
  },
});
