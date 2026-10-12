import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { radius, shadow } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import AppIcon from '../../common/AppIcon';

export function ExpenseSplittingShowcase() {
  const { isDesktop, isTablet, isWide } = useResponsive();
  const isRowLayout = isDesktop || isWide;
  const [selectedPayer, setSelectedPayer] = useState('Manish');

  // Realistic Group Expense Math Demo
  const totalAmount = 18500;
  const yourShare = 12300;
  const owedToYou = 6200;

  return (
    <View style={styles.sectionOuter} id="expenses">
      <View style={styles.sectionInner}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.eyebrowPill}>
            <Text style={styles.eyebrow}>EXPENSE TRACKING & SPLITTING</Text>
          </View>
          <Text
            style={[
              styles.headline,
              isDesktop ? styles.headlineDesktop : styles.headlineMobile,
            ]}
          >
            Stop doing travel math{'\n'}
            <Text style={styles.headlineAccent}>in group chats.</Text>
          </Text>
          <Text style={styles.subheadline}>
            Someone paid for flights. Someone paid for dinner. Someone already
            transferred money. TripSplit keeps track of the entire chain so
            nobody loses a single rupee.
          </Text>
        </View>

        {/* 2-Column Product Showcase */}
        <View
          style={[styles.showcaseRow, isRowLayout && styles.showcaseRowDesktop]}
        >
          {/* Left Column: Financial UI Demonstration (Demo Content Clearly Labeled) */}
          <View
            style={[styles.ledgerCol, isRowLayout && styles.ledgerColDesktop]}
          >
            <View style={styles.ledgerCard}>
              <View style={styles.demoWatermarkRow}>
                <View style={styles.demoBadge}>
                  <Text style={styles.demoBadgeText}>
                    DEMONSTRATION PREVIEW
                  </Text>
                </View>
                <Text style={styles.demoCurrency}>INR (₹) Group Ledger</Text>
              </View>

              {/* 3 Metric Summary Boxes */}
              <View style={styles.metricsSummaryGrid}>
                <View style={styles.metricItem}>
                  <Text style={styles.metricItemLabel}>You paid</Text>
                  <Text style={[styles.metricItemValue, { color: '#0F172A' }]}>
                    ₹18,500
                  </Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricItemLabel}>Your share</Text>
                  <Text style={[styles.metricItemValue, { color: '#475569' }]}>
                    ₹12,300
                  </Text>
                </View>
                <View style={[styles.metricItem, styles.metricHighlight]}>
                  <Text style={styles.metricItemLabel}>Owed to you</Text>
                  <Text style={[styles.metricItemValue, { color: '#10B981' }]}>
                    +₹6,200
                  </Text>
                </View>
              </View>

              {/* Real Resolution: Your Trip Balance */}
              <View style={styles.balanceResolveCard}>
                <View style={styles.balanceResolveHeader}>
                  <View style={styles.resolveDot} />
                  <Text style={styles.balanceResolveTitle}>
                    Your Net Trip Balance
                  </Text>
                </View>
                <View style={styles.resolveBodyRow}>
                  <View>
                    <Text style={styles.resolveAmount}>+₹6,200</Text>
                    <Text style={styles.resolveSub}>
                      2 friends will settle this directly
                    </Text>
                  </View>
                  <View style={styles.statusPill}>
                    <AppIcon name="check" size={13} color="#10B981" />
                    <Text style={styles.statusPillText}>Balanced</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Right Column: Detailed Split Without Spreadsheet Breakdown */}
          <View
            style={[
              styles.breakdownCol,
              isRowLayout && styles.breakdownColDesktop,
            ]}
          >
            <View style={styles.breakdownCard}>
              <View style={styles.breakdownHeader}>
                <View style={styles.headerTag}>
                  <Text style={{ fontSize: 13 }}>🍽️</Text>
                  <Text style={styles.headerTagText}>
                    Dinner for the whole crew
                  </Text>
                </View>
                <Text style={styles.dishTotal}>₹3,000</Text>
              </View>

              {/* Payer Row */}
              <View style={styles.payerRow}>
                <View style={styles.payerAvatar}>
                  <Text style={styles.payerAvatarText}>M</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.payerTitle}>Manish paid upfront</Text>
                  <Text style={styles.payerSub}>
                    Split equally among 3 people
                  </Text>
                </View>
                <View style={styles.splitTag}>
                  <Text style={styles.splitTagText}>3 People</Text>
                </View>
              </View>

              <View style={styles.divider} />

              {/* Exact Share List */}
              <View style={styles.shareList}>
                <View style={styles.shareItem}>
                  <View style={styles.shareLeft}>
                    <View
                      style={[styles.shareDot, { backgroundColor: '#2563EB' }]}
                    />
                    <Text style={styles.shareName}>Your share</Text>
                  </View>
                  <Text style={styles.shareVal}>₹1,000</Text>
                </View>

                <View style={styles.shareItem}>
                  <View style={styles.shareLeft}>
                    <View
                      style={[styles.shareDot, { backgroundColor: '#06B6D4' }]}
                    />
                    <Text style={styles.shareName}>Rahul owes</Text>
                  </View>
                  <Text style={styles.shareValOwes}>₹1,000</Text>
                </View>

                <View style={styles.shareItem}>
                  <View style={styles.shareLeft}>
                    <View
                      style={[styles.shareDot, { backgroundColor: '#8B5CF6' }]}
                    />
                    <Text style={styles.shareName}>Nehal owes</Text>
                  </View>
                  <Text style={styles.shareValOwes}>₹1,000</Text>
                </View>
              </View>

              {/* Clear Value Callout */}
              <View style={styles.clarityCallout}>
                <AppIcon name="shield-check" size={15} color="#2563EB" />
                <Text style={styles.clarityText}>
                  Instant live sync across all 3 phones with zero manual
                  spreadsheet entries.
                </Text>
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
  showcaseRow: {
    flexDirection: 'column',
    gap: 28,
  },
  showcaseRowDesktop: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 32,
  },
  ledgerCol: {
    flex: 1,
  },
  ledgerColDesktop: {
    maxWidth: 580,
  },
  ledgerCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    height: '100%',
    justifyContent: 'space-between',
    ...shadow.soft,
  },
  demoWatermarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  demoBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  demoBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#2563EB',
    letterSpacing: 0.6,
  },
  demoCurrency: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  metricsSummaryGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  metricItem: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  metricHighlight: {
    borderColor: 'rgba(16, 185, 129, 0.3)',
    backgroundColor: '#F0FDF4',
  },
  metricItemLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 6,
  },
  metricItemValue: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  balanceResolveCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  balanceResolveHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  resolveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  balanceResolveTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  resolveBodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resolveAmount: {
    fontSize: 28,
    fontWeight: '900',
    color: '#10B981',
    letterSpacing: -0.8,
  },
  resolveSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#10B981',
  },
  breakdownCol: {
    flex: 1,
  },
  breakdownColDesktop: {
    maxWidth: 580,
  },
  breakdownCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 26,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...shadow.card,
  },
  breakdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  headerTagText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  dishTotal: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0F172A',
  },
  payerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  payerAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  payerAvatarText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  payerTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  payerSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  splitTag: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  splitTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 16,
  },
  shareList: {
    gap: 12,
  },
  shareItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
  },
  shareLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  shareDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  shareName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  shareVal: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
  },
  shareValOwes: {
    fontSize: 14,
    fontWeight: '800',
    color: '#2563EB',
  },
  clarityCallout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 20,
    backgroundColor: '#F0F9FF',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(37, 99, 235, 0.15)',
  },
  clarityText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#0369A1',
    fontWeight: '600',
    flex: 1,
  },
});
