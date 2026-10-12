import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { radius, shadow } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import AppIcon from '../../common/AppIcon';

const styles = StyleSheet.create({
  sectionOuter: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    paddingVertical: 72,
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
    marginBottom: 36,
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
  tabsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 24,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  tabBtn: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tabBtnActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  tabBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  tabBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  mockupContainer: {
    width: '100%',
    maxWidth: 820,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    ...shadow.card,
  },
  mockupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 16,
  },
  browserDots: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  browserUrlPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  browserUrlText: {
    fontSize: 11.5,
    color: '#64748B',
    fontWeight: '500',
  },
  mockupBody: {
    padding: 24,
  },
  mockupMeta: {
    marginBottom: 20,
  },
  metaTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  metaSub: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  screenInner: {
    gap: 16,
  },
  topStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tripHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  liveBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  liveBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB',
  },
  bigStatCard: {
    backgroundColor: '#F8FAFC',
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  bigStatLbl: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  bigStatVal: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0F172A',
    marginVertical: 4,
  },
  bigStatSub: {
    fontSize: 12,
    color: '#64748B',
  },
  miniList: {
    gap: 10,
  },
  miniListItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  miniListText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  miniListVal: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  filterPill: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  expenseStream: {
    gap: 10,
  },
  streamItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  streamIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  streamTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  streamSub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  streamAmt: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  settleSummaryBox: {
    gap: 12,
  },
  settleTransferItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  transferNames: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  transferReason: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  transferAmt: {
    fontSize: 16,
    fontWeight: '900',
    color: '#10B981',
  },
});

const SCREENS = [
  {
    id: 'dashboard',
    label: 'Trip Dashboard',
    title: 'Real-Time Trip Operations',
    sub: 'Total spend, members list, and immediate balance resolution in one cockpit.',
    mockContent: (
      <View style={styles.screenInner}>
        <View style={styles.topStatus}>
          <Text style={styles.tripHeading}>Amalfi Coast Roadtrip 🇮🇹</Text>
          <View style={styles.liveBadge}>
            <Text style={styles.liveBadgeText}>Active</Text>
          </View>
        </View>
        <View style={styles.bigStatCard}>
          <Text style={styles.bigStatLbl}>TOTAL TRIP EXPENSES</Text>
          <Text style={styles.bigStatVal}>€1,840.50</Text>
          <Text style={styles.bigStatSub}>
            Converted: ₹1,67,853 · 4 members
          </Text>
        </View>
        <View style={styles.miniList}>
          <View style={styles.miniListItem}>
            <Text style={styles.miniListText}>Your Total Contribution</Text>
            <Text style={styles.miniListVal}>₹54,200</Text>
          </View>
          <View style={styles.miniListItem}>
            <Text style={styles.miniListText}>Net Status</Text>
            <Text style={[styles.miniListVal, { color: '#10B981' }]}>
              Owed ₹12,250
            </Text>
          </View>
        </View>
      </View>
    ),
  },
  {
    id: 'expenses',
    label: 'Shared Expenses',
    title: 'Multi-Payer Expense Stream',
    sub: 'Every coffee, rental car, and hotel voucher timestamped and itemized.',
    mockContent: (
      <View style={styles.screenInner}>
        <View style={styles.topStatus}>
          <Text style={styles.tripHeading}>Expense Ledger</Text>
          <Text style={styles.filterPill}>All 24 items</Text>
        </View>
        <View style={styles.expenseStream}>
          <View style={styles.streamItem}>
            <View style={styles.streamIcon}>
              <Text>🏨</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.streamTitle}>Positano Cliffside Villa</Text>
              <Text style={styles.streamSub}>Paid by Rahul · Split by 4</Text>
            </View>
            <Text style={styles.streamAmt}>€640.00</Text>
          </View>
          <View style={styles.streamItem}>
            <View style={styles.streamIcon}>
              <Text>🚗</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.streamTitle}>
                Convertible Fiat 500 Rental
              </Text>
              <Text style={styles.streamSub}>Paid by Manish · Split by 4</Text>
            </View>
            <Text style={styles.streamAmt}>€220.00</Text>
          </View>
          <View style={styles.streamItem}>
            <View style={styles.streamIcon}>
              <Text>🍝</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.streamTitle}>
                Trattoria da Adolfo Seafood
              </Text>
              <Text style={styles.streamSub}>Paid by Nehal · Split by 4</Text>
            </View>
            <Text style={styles.streamAmt}>€145.00</Text>
          </View>
        </View>
      </View>
    ),
  },
  {
    id: 'settlement',
    label: 'Settlement Graph',
    title: 'Net Debt Simplification',
    sub: '10 messy cross-debts mathematically reduced to 2 simple UPI payments.',
    mockContent: (
      <View style={styles.screenInner}>
        <View style={styles.topStatus}>
          <Text style={styles.tripHeading}>Optimized Settlements</Text>
          <View style={[styles.liveBadge, { backgroundColor: '#ECFDF5' }]}>
            <Text style={[styles.liveBadgeText, { color: '#059669' }]}>
              Simplified
            </Text>
          </View>
        </View>
        <View style={styles.settleSummaryBox}>
          <View style={styles.settleTransferItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.transferNames}>Rahul → Manish</Text>
              <Text style={styles.transferReason}>
                Villa & dining net delta
              </Text>
            </View>
            <Text style={styles.transferAmt}>₹7,850</Text>
          </View>
          <View style={styles.settleTransferItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.transferNames}>Nehal → Manish</Text>
              <Text style={styles.transferReason}>
                Car rental & tolls net delta
              </Text>
            </View>
            <Text style={styles.transferAmt}>₹4,400</Text>
          </View>
        </View>
      </View>
    ),
  },
];

export function RealProductUiSection() {
  const { isDesktop, isTablet, isWide } = useResponsive();
  const [activeTab, setActiveTab] = useState(SCREENS[0].id);

  const activeScreen = SCREENS.find(s => s.id === activeTab) || SCREENS[0];

  return (
    <View style={styles.sectionOuter} id="product-ui">
      <View style={styles.sectionInner}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.eyebrowPill}>
            <Text style={styles.eyebrow}>REAL PRODUCT EXPERIENCE</Text>
          </View>
          <Text
            style={[
              styles.headline,
              isDesktop ? styles.headlineDesktop : styles.headlineMobile,
            ]}
          >
            See TripSplit in action.
          </Text>
          <Text style={styles.subheadline}>
            Designed for real group journeys. No bloated dashboards — just
            clean, purpose-built interfaces for travelers.
          </Text>

          {/* Interactive Screen Selector Tabs */}
          <View style={styles.tabsRow}>
            {SCREENS.map(s => {
              const active = s.id === activeTab;
              return (
                <Pressable
                  key={s.id}
                  onPress={() => setActiveTab(s.id)}
                  style={[styles.tabBtn, active && styles.tabBtnActive]}
                >
                  <Text
                    style={[
                      styles.tabBtnText,
                      active && styles.tabBtnTextActive,
                    ]}
                  >
                    {s.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Real Product UI Mockup Container */}
        <View style={styles.mockupContainer}>
          <View style={styles.mockupHeader}>
            <View style={styles.browserDots}>
              <View style={[styles.dot, { backgroundColor: '#EF4444' }]} />
              <View style={[styles.dot, { backgroundColor: '#F59E0B' }]} />
              <View style={[styles.dot, { backgroundColor: '#10B981' }]} />
            </View>
            <View style={styles.browserUrlPill}>
              <AppIcon name="lock" size={11} color="#64748B" />
              <Text style={styles.browserUrlText}>
                tripsplit.app/trips/amalfi-2026
              </Text>
            </View>
          </View>

          <View style={styles.mockupBody}>
            <View style={styles.mockupMeta}>
              <Text style={styles.metaTitle}>{activeScreen.title}</Text>
              <Text style={styles.metaSub}>{activeScreen.sub}</Text>
            </View>
            {activeScreen.mockContent}
          </View>
        </View>
      </View>
    </View>
  );
}
