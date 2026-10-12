import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { radius, shadow } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import AppIcon from '../../common/AppIcon';

export function FinanceShowcase() {
  const { isDesktop, isTablet, isWide } = useResponsive();
  const isRowLayout = isDesktop || isWide;

  return (
    <View style={styles.sectionOuter} id="personal-finance">
      <View style={styles.sectionInner}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.eyebrowPill}>
            <Text style={styles.eyebrow}>BEYOND TRIPS</Text>
          </View>
          <Text
            style={[
              styles.headline,
              isDesktop ? styles.headlineDesktop : styles.headlineMobile,
            ]}
          >
            Personal finance.{'\n'}
            <Text style={styles.headlineAccent}>Every day of the year.</Text>
          </Text>
          <Text style={styles.subheadline}>
            TripSplit isn't just for vacations. Track monthly living costs, set
            category budgets, and understand your personal spending patterns
            between journeys.
          </Text>
        </View>

        {/* 2-Column Finance Preview */}
        <View
          style={[styles.financeRow, isRowLayout && styles.financeRowDesktop]}
        >
          {/* Left Column: Monthly Spending & Budget Meter */}
          <View style={[styles.cardCol, isRowLayout && styles.cardColDesktop]}>
            <View style={styles.financeCard}>
              <View style={styles.cardHeaderRow}>
                <View>
                  <Text style={styles.monthLabel}>September 2026</Text>
                  <Text style={styles.monthlySpend}>₹34,250</Text>
                </View>
                <View style={styles.budgetStatusPill}>
                  <Text style={styles.budgetStatusText}>68% of Budget</Text>
                </View>
              </View>

              {/* Progress Bar */}
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: '68%' }]} />
              </View>
              <View style={styles.budgetMetaRow}>
                <Text style={styles.budgetSpentText}>₹34,250 spent</Text>
                <Text style={styles.budgetCapText}>₹50,000 monthly limit</Text>
              </View>

              <View style={styles.cardDivider} />

              {/* Top Categories */}
              <Text style={styles.categoriesTitle}>
                Top Spending Categories
              </Text>
              <View style={styles.categoryList}>
                <View style={styles.categoryItem}>
                  <View style={styles.catLeft}>
                    <Text style={{ fontSize: 14 }}>✈️</Text>
                    <Text style={styles.catName}>
                      Travel & Weekend Getaways
                    </Text>
                  </View>
                  <Text style={styles.catAmount}>₹18,500</Text>
                </View>
                <View style={styles.categoryItem}>
                  <View style={styles.catLeft}>
                    <Text style={{ fontSize: 14 }}>🍽️</Text>
                    <Text style={styles.catName}>Dining & Social Outings</Text>
                  </View>
                  <Text style={styles.catAmount}>₹9,450</Text>
                </View>
                <View style={styles.categoryItem}>
                  <View style={styles.catLeft}>
                    <Text style={{ fontSize: 14 }}>🚕</Text>
                    <Text style={styles.catName}>Local Transit & Commutes</Text>
                  </View>
                  <Text style={styles.catAmount}>₹6,300</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Right Column: Smart Insights & Highlights */}
          <View style={[styles.cardCol, isRowLayout && styles.cardColDesktop]}>
            <View style={styles.insightsCard}>
              <Text style={styles.insightsTitle}>Financial Clarity</Text>
              <Text style={styles.insightsSub}>
                Built into the same seamless app
              </Text>

              <View style={styles.benefitList}>
                <View style={styles.benefitItem}>
                  <View
                    style={[styles.benefitIcon, { backgroundColor: '#EFF6FF' }]}
                  >
                    <AppIcon name="pie-chart" size={16} color="#2563EB" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.benefitItemTitle}>
                      Category Budgets
                    </Text>
                    <Text style={styles.benefitItemDesc}>
                      Set monthly guardrails for food, accommodation, and daily
                      transit.
                    </Text>
                  </View>
                </View>

                <View style={styles.benefitItem}>
                  <View
                    style={[styles.benefitIcon, { backgroundColor: '#ECFDF5' }]}
                  >
                    <AppIcon name="repeat" size={16} color="#10B981" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.benefitItemTitle}>
                      Recurring Expenses & Subscriptions
                    </Text>
                    <Text style={styles.benefitItemDesc}>
                      Never miss recurring bills with automatic renewal alerts.
                    </Text>
                  </View>
                </View>

                <View style={styles.benefitItem}>
                  <View
                    style={[styles.benefitIcon, { backgroundColor: '#F5F3FF' }]}
                  >
                    <AppIcon name="lock" size={16} color="#8B5CF6" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.benefitItemTitle}>
                      Encrypted & Private
                    </Text>
                    <Text style={styles.benefitItemDesc}>
                      Your finances stay strictly yours. AES-256 encrypted with
                      zero data brokerage.
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionOuter: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    paddingVertical: 72,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
  },
  sectionInner: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  header: {
    maxWidth: 720,
    marginBottom: 44,
  },
  eyebrowPill: {
    alignSelf: 'flex-start',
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
  headlineAccent: {
    color: '#2563EB',
  },
  subheadline: {
    fontSize: 16,
    lineHeight: 26,
    color: '#475569',
    marginTop: 14,
    maxWidth: 600,
  },
  financeRow: {
    flexDirection: 'column',
    gap: 28,
  },
  financeRowDesktop: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 32,
  },
  cardCol: {
    flex: 1,
  },
  cardColDesktop: {
    maxWidth: 580,
  },
  financeCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 24,
    padding: 26,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    height: '100%',
    ...shadow.soft,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  monthLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#64748B',
  },
  monthlySpend: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.6,
    marginTop: 2,
  },
  budgetStatusPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  budgetStatusText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#2563EB',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#2563EB',
    borderRadius: 4,
  },
  budgetMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  budgetSpentText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  budgetCapText: {
    fontSize: 12,
    color: '#94A3B8',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 20,
  },
  categoriesTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  categoryList: {
    gap: 10,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.04)',
  },
  catLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  catName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  catAmount: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  insightsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 28,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    height: '100%',
    ...shadow.card,
  },
  insightsTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.4,
  },
  insightsSub: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
    marginBottom: 24,
  },
  benefitList: {
    gap: 20,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  benefitIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitItemTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  benefitItemDesc: {
    fontSize: 13,
    lineHeight: 20,
    color: '#64748B',
    marginTop: 3,
  },
});
