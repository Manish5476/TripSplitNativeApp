import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radius, shadow } from '../theme/tokens';
import AppIcon from '../../common/AppIcon';

export function PhoneMockupsHero() {
  return (
    <View style={styles.container}>
      {/* Soft Ambient Background Glows */}
      <View style={styles.ambientGlowOne} />
      <View style={styles.ambientGlowTwo} />
      <View style={styles.ambientGlowThree} />

      {/* High-Precision Floating Info Badges */}
      <View style={[styles.floatingPill, styles.badgeFx]}>
        <Text style={styles.badgeEmoji}>💶</Text>
        <View>
          <Text style={styles.badgePillTitle}>Live FX Rate</Text>
          <Text style={styles.badgePillSub}>€1 = ₹91.20 · 0% Fee</Text>
        </View>
      </View>

      <View style={[styles.floatingPill, styles.badgeGraph]}>
        <View style={styles.badgeZapIcon}>
          <AppIcon name="zap" size={13} color="#2563EB" />
        </View>
        <View>
          <Text style={styles.badgePillTitle}>Graph Simplified</Text>
          <Text style={styles.badgePillSub}>10 debts → 2 transfers</Text>
        </View>
      </View>

      <View style={[styles.floatingPill, styles.badgeAi]}>
        <Text style={styles.badgeEmoji}>✨</Text>
        <View>
          <Text style={styles.badgePillTitle}>AI Itemizer</Text>
          <Text style={styles.badgePillSub}>Receipt parsed in 0.4s</Text>
        </View>
      </View>

      <View style={[styles.floatingPill, styles.badgeRating]}>
        <Text style={styles.badgeStarEmoji}>★</Text>
        <View>
          <Text style={styles.badgePillTitle}>4.9 / 5 Rating</Text>
          <Text style={styles.badgePillSub}>50,000+ travelers</Text>
        </View>
      </View>

      {/* PHONE 2 (Back / Offset Settlements Mockup) */}
      <View style={styles.phoneTwoWrapper}>
        <View style={styles.phoneFrame}>
          {/* Dynamic Island */}
          <View style={styles.dynamicIsland}>
            <View style={styles.islandDot} />
            <Text style={styles.islandText}>₹2,140 UPI</Text>
          </View>

          {/* Screen Content */}
          <View style={styles.screenContainer}>
            {/* Status Bar */}
            <View style={styles.phoneStatusBar}>
              <Text style={styles.statusTime}>9:41</Text>
              <View style={styles.statusIcons}>
                <AppIcon name="wifi" size={11} color="#0F172A" />
                <AppIcon name="battery" size={11} color="#0F172A" />
              </View>
            </View>

            {/* Screen Header */}
            <View style={styles.screenHeader}>
              <View>
                <Text style={styles.screenTitle}>Settlements</Text>
                <Text style={styles.screenSubtitle}>Net debt optimized</Text>
              </View>
              <View style={styles.headerAvatar}>
                <Text style={styles.headerAvatarText}>A</Text>
              </View>
            </View>

            {/* Net Balance Card */}
            <View style={styles.owedCard}>
              <View style={styles.owedHeaderRow}>
                <Text style={styles.owedLabel}>You are owed</Text>
                <View style={styles.liveSyncBadge}>
                  <View style={styles.liveSyncDot} />
                  <Text style={styles.liveSyncText}>Synced</Text>
                </View>
              </View>
              <Text style={styles.owedAmount}>₹2,140</Text>
              <Text style={styles.owedSub}>
                2 settlements pending from crew
              </Text>
              <View style={styles.settleUpiBtn}>
                <AppIcon name="zap" size={11} color="#FFFFFF" />
                <Text style={styles.settleUpiBtnText}>1-Tap UPI Settle</Text>
              </View>
            </View>

            {/* Settlement Transactions */}
            <View style={styles.settleList}>
              <View style={styles.settleItem}>
                <View style={styles.settleNames}>
                  <Text style={styles.settleFrom}>Nehal</Text>
                  <Text style={styles.settleArrow}>→</Text>
                  <Text style={styles.settleTo}>Arjun</Text>
                </View>
                <Text style={styles.settleAmt}>₹2,140</Text>
              </View>
              <View style={styles.pendingRow}>
                <View style={styles.pendingTag}>
                  <Text style={styles.pendingTagText}>Pending</Text>
                </View>
                <View style={styles.oneTapUpiPill}>
                  <Text style={styles.oneTapUpiText}>Pay UPI →</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.settleItem}>
                <View style={styles.settleNames}>
                  <Text style={styles.settleFrom}>Sarah</Text>
                  <Text style={styles.settleArrow}>→</Text>
                  <Text style={styles.settleTo}>Rahul</Text>
                </View>
                <Text style={styles.settleAmtMuted}>₹1,350</Text>
              </View>
              <View style={styles.paidRow}>
                <View style={styles.paidBadge}>
                  <Text style={styles.paidTag}>Paid via GPay</Text>
                </View>
                <Text style={styles.viewLink}>Receipt ✓</Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.settleItem}>
                <View style={styles.settleNames}>
                  <Text style={styles.settleFrom}>Arjun</Text>
                  <Text style={styles.settleArrow}>→</Text>
                  <Text style={styles.settleTo}>Nehal</Text>
                </View>
                <Text style={styles.settleAmtMuted}>₹850</Text>
              </View>
              <View style={styles.paidRow}>
                <View style={styles.paidBadge}>
                  <Text style={styles.paidTag}>Paid via PhonePe</Text>
                </View>
                <Text style={styles.viewLink}>Receipt ✓</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* PHONE 1 (Front / Main Dashboard Mockup) */}
      <View style={styles.phoneOneWrapper}>
        <View style={[styles.phoneFrame, styles.phoneFrameFront]}>
          {/* Dynamic Island */}
          <View style={styles.dynamicIsland}>
            <Text style={styles.islandEmoji}>✈️</Text>
            <Text style={styles.islandText}>Euro Trip · Day 3</Text>
          </View>

          {/* Screen Content */}
          <View style={styles.screenContainer}>
            {/* Status Bar */}
            <View style={styles.phoneStatusBar}>
              <Text style={styles.statusTime}>10:24</Text>
              <View style={styles.statusIcons}>
                <AppIcon name="wifi" size={11} color="#0F172A" />
                <AppIcon name="battery" size={11} color="#0F172A" />
              </View>
            </View>

            {/* Trip Nav Header */}
            <View style={styles.tripNavHeader}>
              <View style={styles.tripNavLeft}>
                <Text style={styles.backArrow}>←</Text>
                <View>
                  <Text style={styles.tripTitle}>Euro Trip 2026</Text>
                  <Text style={styles.tripRoute}>
                    London • Paris • Amsterdam
                  </Text>
                </View>
              </View>
              <View style={styles.membersIconBadge}>
                <Text style={styles.crewCountText}>4 👥</Text>
              </View>
            </View>

            {/* Trip Overview Card */}
            <View style={styles.overviewCard}>
              <View style={styles.overviewCardTop}>
                <Text style={styles.overviewLabel}>Trip Overview</Text>
                <View style={styles.fxLiveTag}>
                  <Text style={styles.fxLiveText}>EUR/INR Live</Text>
                </View>
              </View>
              <View style={styles.overviewAmountsRow}>
                <View>
                  <Text style={styles.amountSmallLabel}>Total Spent</Text>
                  <Text style={styles.overviewTotalAmount}>₹68,420</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.amountSmallLabel}>Your Share</Text>
                  <Text style={styles.overviewYouAmount}>₹12,840</Text>
                </View>
              </View>

              <View style={styles.progressRow}>
                <Text style={styles.progressSub}>Day 3 of 6 (Paris)</Text>
                <Text style={styles.progressSub}>60% budget</Text>
              </View>
              <View style={styles.progressTrack}>
                <LinearGradient
                  colors={['#2563EB', '#06B6D4']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.progressFill}
                />
              </View>
            </View>

            {/* 4 Action Pills */}
            <View style={styles.actionsPillsRow}>
              <View style={styles.actionChip}>
                <View
                  style={[
                    styles.actionIconCircle,
                    { backgroundColor: '#EFF6FF' },
                  ]}
                >
                  <Text style={styles.actionIconText}>+</Text>
                </View>
                <Text style={styles.actionChipLabel}>Add Bill</Text>
              </View>
              <View style={styles.actionChip}>
                <View
                  style={[
                    styles.actionIconCircle,
                    { backgroundColor: '#ECFEFF' },
                  ]}
                >
                  <Text style={styles.actionIconText}>⚖️</Text>
                </View>
                <Text style={styles.actionChipLabel}>Split</Text>
              </View>
              <View style={styles.actionChip}>
                <View
                  style={[
                    styles.actionIconCircle,
                    { backgroundColor: '#F5F3FF' },
                  ]}
                >
                  <Text style={styles.actionIconText}>📍</Text>
                </View>
                <Text style={styles.actionChipLabel}>Plan</Text>
              </View>
              <View style={styles.actionChip}>
                <View
                  style={[
                    styles.actionIconCircle,
                    { backgroundColor: '#ECFDF5' },
                  ]}
                >
                  <Text style={styles.actionIconText}>⚡</Text>
                </View>
                <Text style={styles.actionChipLabel}>Settle</Text>
              </View>
            </View>

            {/* Recent Expenses List */}
            <View style={styles.recentHeader}>
              <Text style={styles.recentTitle}>Live Expenses</Text>
              <Text style={styles.viewAllText}>View All</Text>
            </View>

            <View style={styles.expensesList}>
              <View style={styles.expenseRow}>
                <View
                  style={[
                    styles.expenseIconWrap,
                    { backgroundColor: '#EFF6FF' },
                  ]}
                >
                  <Text style={{ fontSize: 13 }}>🍽️</Text>
                </View>
                <View style={styles.expenseInfo}>
                  <Text style={styles.expenseTitle}>Dishoom Shoreditch</Text>
                  <Text style={styles.expenseBy}>Paid by Sarah · 4 splits</Text>
                </View>
                <View style={styles.expenseCostCol}>
                  <Text style={styles.expenseCost}>₹2,850</Text>
                  <Text style={styles.expenseTime}>Just now</Text>
                </View>
              </View>

              <View style={styles.expenseRow}>
                <View
                  style={[
                    styles.expenseIconWrap,
                    { backgroundColor: '#ECFEFF' },
                  ]}
                >
                  <Text style={{ fontSize: 13 }}>🚆</Text>
                </View>
                <View style={styles.expenseInfo}>
                  <Text style={styles.expenseTitle}>Eurostar Paris Nord</Text>
                  <Text style={styles.expenseBy}>Paid by Rahul · €200</Text>
                </View>
                <View style={styles.expenseCostCol}>
                  <Text style={styles.expenseCost}>₹18,420</Text>
                  <Text style={styles.expenseTime}>Yesterday</Text>
                </View>
              </View>

              <View style={styles.expenseRow}>
                <View
                  style={[
                    styles.expenseIconWrap,
                    { backgroundColor: '#F5F3FF' },
                  ]}
                >
                  <Text style={{ fontSize: 13 }}>🏨</Text>
                </View>
                <View style={styles.expenseInfo}>
                  <Text style={styles.expenseTitle}>
                    Le Marais Boutique Stay
                  </Text>
                  <Text style={styles.expenseBy}>Paid by Arjun</Text>
                </View>
                <View style={styles.expenseCostCol}>
                  <Text style={styles.expenseCost}>₹34,000</Text>
                  <Text style={styles.expenseTime}>2d ago</Text>
                </View>
              </View>
            </View>

            {/* Bottom App Navigation Bar */}
            <View style={styles.phoneTabBar}>
              <View style={styles.tabItemActive}>
                <AppIcon name="home" size={13} color="#2563EB" />
                <Text style={styles.tabLabelActive}>Home</Text>
              </View>
              <View style={styles.tabItem}>
                <AppIcon name="credit-card" size={13} color="#94A3B8" />
                <Text style={styles.tabLabel}>Expenses</Text>
              </View>
              <View style={styles.tabItem}>
                <AppIcon name="arrow-left-right" size={13} color="#94A3B8" />
                <Text style={styles.tabLabel}>Settlements</Text>
              </View>
              <View style={styles.tabItem}>
                <AppIcon name="map-pin" size={13} color="#94A3B8" />
                <Text style={styles.tabLabel}>Plan</Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    minHeight: 560,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 24,
  },

  // Glows
  ambientGlowOne: {
    position: 'absolute',
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: 'rgba(37, 99, 235, 0.09)',
    top: 20,
    right: 0,
  },
  ambientGlowTwo: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(6, 182, 212, 0.08)',
    bottom: 10,
    left: 10,
  },
  ambientGlowThree: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(16, 185, 129, 0.06)',
    top: 120,
    left: '35%',
  },

  // High-Precision Floating Info Badges
  floatingPill: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    zIndex: 25,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.08)',
    ...shadow.soft,
  },
  badgeFx: {
    top: 30,
    left: -10,
  },
  badgeGraph: {
    bottom: 80,
    left: -15,
  },
  badgeAi: {
    top: 50,
    right: -10,
  },
  badgeRating: {
    bottom: 120,
    right: -12,
  },
  badgeEmoji: {
    fontSize: 16,
  },
  badgeStarEmoji: {
    fontSize: 16,
    color: '#F59E0B',
    fontWeight: '900',
  },
  badgeZapIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgePillTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  badgePillSub: {
    fontSize: 9,
    fontWeight: '600',
    color: '#64748B',
  },

  // Phone Mockup Common Frame
  phoneFrame: {
    width: 275,
    height: 550,
    borderRadius: 40,
    backgroundColor: '#0F172A',
    padding: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(15, 23, 42, 0.18)',
    ...shadow.xl,
  },
  phoneFrameFront: {
    zIndex: 10,
    borderColor: 'rgba(37, 99, 235, 0.25)',
  },
  dynamicIsland: {
    position: 'absolute',
    top: 14,
    alignSelf: 'center',
    width: 100,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#000000',
    zIndex: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 6,
  },
  islandEmoji: {
    fontSize: 10,
  },
  islandDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#10B981',
  },
  islandText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  screenContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 32,
    overflow: 'hidden',
    paddingTop: 8,
    justifyContent: 'space-between',
  },
  phoneStatusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 4,
  },
  statusTime: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F172A',
  },
  statusIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  // Position wrapper for dual phone depth composition
  phoneOneWrapper: {
    zIndex: 10,
    transform: [{ rotate: '-2deg' }],
  },
  phoneTwoWrapper: {
    position: 'absolute',
    right: 12,
    top: 18,
    zIndex: 5,
    transform: [{ rotate: '6deg' }, { scale: 0.94 }],
    opacity: 0.95,
  },

  // Phone 1 Details
  tripNavHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  tripNavLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backArrow: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  tripTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  tripRoute: {
    fontSize: 9,
    color: '#64748B',
  },
  membersIconBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  crewCountText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#2563EB',
  },

  overviewCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 12,
    marginTop: 4,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.06)',
    ...shadow.soft,
  },
  overviewCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  overviewLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
  },
  fxLiveTag: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  fxLiveText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#059669',
  },
  overviewAmountsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  amountSmallLabel: {
    fontSize: 9,
    color: '#94A3B8',
  },
  overviewTotalAmount: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0F172A',
  },
  overviewYouAmount: {
    fontSize: 16,
    fontWeight: '900',
    color: '#2563EB',
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 4,
  },
  progressSub: {
    fontSize: 9,
    fontWeight: '600',
    color: '#94A3B8',
  },
  progressTrack: {
    width: '100%',
    height: 4,
    backgroundColor: '#F1F5F9',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    width: '60%',
    height: '100%',
  },

  actionsPillsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    marginTop: 8,
  },
  actionChip: {
    alignItems: 'center',
    gap: 3,
  },
  actionIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionIconText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2563EB',
  },
  actionChipLabel: {
    fontSize: 8,
    fontWeight: '700',
    color: '#475569',
  },

  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    marginTop: 8,
    marginBottom: 4,
  },
  recentTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F172A',
  },
  viewAllText: {
    fontSize: 9,
    color: '#2563EB',
    fontWeight: '600',
  },
  expensesList: {
    paddingHorizontal: 12,
    gap: 6,
  },
  expenseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.04)',
  },
  expenseIconWrap: {
    width: 26,
    height: 26,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  expenseInfo: {
    flex: 1,
  },
  expenseTitle: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  expenseBy: {
    fontSize: 8.5,
    color: '#64748B',
  },
  expenseCostCol: {
    alignItems: 'flex-end',
  },
  expenseCost: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0F172A',
  },
  expenseTime: {
    fontSize: 8,
    color: '#94A3B8',
  },

  phoneTabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingVertical: 6,
  },
  tabItemActive: {
    alignItems: 'center',
    gap: 2,
  },
  tabLabelActive: {
    fontSize: 8,
    fontWeight: '700',
    color: '#2563EB',
  },
  tabItem: {
    alignItems: 'center',
    gap: 2,
  },
  tabLabel: {
    fontSize: 8,
    fontWeight: '500',
    color: '#94A3B8',
  },

  // Phone 2 Details
  screenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  screenTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  screenSubtitle: {
    fontSize: 9,
    color: '#64748B',
  },
  headerAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerAvatarText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },

  owedCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.06)',
    ...shadow.soft,
  },
  owedHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  owedLabel: {
    fontSize: 9.5,
    color: '#64748B',
    fontWeight: '600',
  },
  liveSyncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  liveSyncDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#10B981',
  },
  liveSyncText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#059669',
  },
  owedAmount: {
    fontSize: 22,
    fontWeight: '900',
    color: '#10B981',
    marginTop: 2,
  },
  owedSub: {
    fontSize: 8.5,
    color: '#94A3B8',
    marginTop: 1,
  },
  settleUpiBtn: {
    backgroundColor: '#2563EB',
    paddingVertical: 6,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 8,
  },
  settleUpiBtnText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },

  settleList: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 12,
    marginTop: 8,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.05)',
  },
  settleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settleNames: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  settleFrom: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  settleArrow: {
    fontSize: 9,
    color: '#94A3B8',
  },
  settleTo: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  settleAmt: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#0F172A',
  },
  settleAmtMuted: {
    fontSize: 11,
    color: '#64748B',
  },
  pendingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 3,
  },
  pendingTag: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  pendingTagText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#B45309',
  },
  oneTapUpiPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: radius.pill,
  },
  oneTapUpiText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#2563EB',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 5,
  },
  paidRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  paidBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  paidTag: {
    fontSize: 8,
    fontWeight: '700',
    color: '#059669',
  },
  viewLink: {
    fontSize: 8.5,
    color: '#2563EB',
    fontWeight: '600',
  },
});
