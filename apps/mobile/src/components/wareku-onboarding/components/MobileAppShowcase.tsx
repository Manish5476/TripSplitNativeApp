import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { radius, shadow } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import AppIcon from '../../common/AppIcon';

export function MobileAppShowcase() {
  const { isDesktop, isTablet, isWide } = useResponsive();
  const isRowLayout = isDesktop || isTablet || isWide;

  return (
    <View style={styles.sectionOuter} id="mobile-app">
      <View style={styles.sectionInner}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.eyebrowPill}>
            <Text style={styles.eyebrow}>MOBILE APP EXPERIENCE</Text>
          </View>
          <Text
            style={[
              styles.headline,
              isDesktop ? styles.headlineDesktop : styles.headlineMobile,
            ]}
          >
            Built for journeys on the move.
          </Text>
          <Text style={styles.subheadline}>
            Fast, responsive, and available completely offline. Everything you
            need right in your pocket.
          </Text>
        </View>

        {/* 3 Mobile Frames Container */}
        <View
          style={[styles.phonesRow, isRowLayout && styles.phonesRowDesktop]}
        >
          {/* Phone Frame 1: Dashboard */}
          <View style={styles.phoneFrame}>
            <View style={styles.phoneNotch}>
              <View style={styles.cameraDot} />
            </View>
            <View style={styles.phoneScreen}>
              <Text style={styles.screenTag}>TRIP DASHBOARD</Text>
              <Text style={styles.phoneTripTitle}>Leh Ladakh Expedition</Text>
              <View style={styles.phoneSpendCard}>
                <Text style={styles.phoneSpendLbl}>Total Spend</Text>
                <Text style={styles.phoneSpendVal}>₹42,800</Text>
                <Text style={styles.phoneSpendSub}>You are owed ₹8,400</Text>
              </View>
              <View style={styles.phoneStopsList}>
                <View style={styles.phoneStopItem}>
                  <Text style={{ fontSize: 12 }}>⛺</Text>
                  <Text style={styles.phoneStopName}>Pangong Lake Camp</Text>
                </View>
                <View style={styles.phoneStopItem}>
                  <Text style={{ fontSize: 12 }}>🏍️</Text>
                  <Text style={styles.phoneStopName}>Khardung La Pass</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Phone Frame 2: Trip Expenses */}
          <View style={[styles.phoneFrame, styles.phoneFrameFeatured]}>
            <View style={styles.phoneNotch}>
              <View style={styles.cameraDot} />
            </View>
            <View style={styles.phoneScreen}>
              <Text style={styles.screenTag}>LIVE SPLITTING</Text>
              <Text style={styles.phoneTripTitle}>Expense Stream</Text>
              <View style={styles.phoneExpenseCard}>
                <Text style={styles.phoneExpCategory}>
                  🍽️ Tibetan Cafe Dinner
                </Text>
                <Text style={styles.phoneExpVal}>₹2,850</Text>
                <Text style={styles.phoneExpMeta}>
                  Manish paid · Split by 4
                </Text>
              </View>
              <View style={styles.phoneMiniSplitRow}>
                <Text style={styles.phoneMiniSplitTxt}>
                  Your share: ₹712.50
                </Text>
                <Text style={styles.phoneMiniSplitBadge}>Auto-split ✓</Text>
              </View>
            </View>
          </View>

          {/* Phone Frame 3: Balance & Settlement */}
          <View style={styles.phoneFrame}>
            <View style={styles.phoneNotch}>
              <View style={styles.cameraDot} />
            </View>
            <View style={styles.phoneScreen}>
              <Text style={styles.screenTag}>1-TAP SETTLE</Text>
              <Text style={styles.phoneTripTitle}>Net Balances</Text>
              <View
                style={[
                  styles.phoneSpendCard,
                  {
                    backgroundColor: '#F0FDF4',
                    borderColor: 'rgba(16, 185, 129, 0.3)',
                  },
                ]}
              >
                <Text style={[styles.phoneSpendLbl, { color: '#059669' }]}>
                  To Receive
                </Text>
                <Text style={[styles.phoneSpendVal, { color: '#059669' }]}>
                  +₹8,400
                </Text>
                <Text style={styles.phoneSpendSub}>From Rahul & Nehal</Text>
              </View>
              <View style={styles.phoneSettleBtn}>
                <AppIcon name="zap" size={12} color="#FFFFFF" />
                <Text style={styles.phoneSettleBtnText}>Settle via UPI</Text>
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
  phonesRow: {
    flexDirection: 'column',
    gap: 24,
    width: '100%',
    alignItems: 'center',
  },
  phonesRowDesktop: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 28,
  },
  phoneFrame: {
    width: 270,
    height: 480,
    backgroundColor: '#0F172A',
    borderRadius: 36,
    padding: 10,
    borderWidth: 3,
    borderColor: '#334155',
    ...shadow.card,
  },
  phoneFrameFeatured: {
    transform: [{ scale: 1.04 }],
    borderColor: '#2563EB',
  },
  phoneNotch: {
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#1E293B',
  },
  phoneScreen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 16,
    gap: 12,
  },
  screenTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#2563EB',
    letterSpacing: 0.5,
  },
  phoneTripTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  phoneSpendCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  phoneSpendLbl: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#64748B',
  },
  phoneSpendVal: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
    marginVertical: 2,
  },
  phoneSpendSub: {
    fontSize: 11,
    color: '#10B981',
    fontWeight: '600',
  },
  phoneStopsList: {
    gap: 8,
  },
  phoneStopItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 10,
  },
  phoneStopName: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#0F172A',
  },
  phoneExpenseCard: {
    backgroundColor: '#F8FAFC',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  phoneExpCategory: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  phoneExpVal: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0F172A',
    marginVertical: 4,
  },
  phoneExpMeta: {
    fontSize: 11,
    color: '#64748B',
  },
  phoneMiniSplitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    padding: 10,
    borderRadius: 10,
  },
  phoneMiniSplitTxt: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  phoneMiniSplitBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB',
  },
  phoneSettleBtn: {
    backgroundColor: '#10B981',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radius.pill,
    marginTop: 8,
  },
  phoneSettleBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
