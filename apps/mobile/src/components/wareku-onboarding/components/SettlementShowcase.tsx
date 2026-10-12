import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { radius, shadow } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import AppIcon from '../../common/AppIcon';

export function SettlementShowcase() {
  const { isDesktop, isTablet, isWide } = useResponsive();
  const [settled, setSettled] = useState(false);
  const isRowLayout = isDesktop || isTablet || isWide;

  return (
    <View style={styles.sectionOuter} id="settlements">
      <View style={styles.sectionInner}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.eyebrowPill}>
            <Text style={styles.eyebrow}>
              SETTLEMENTS & DEBT SIMPLIFICATION
            </Text>
          </View>
          <Text
            style={[
              styles.headline,
              isDesktop ? styles.headlineDesktop : styles.headlineMobile,
            ]}
          >
            Know exactly{'\n'}
            <Text style={styles.headlineAccent}>who owes whom.</Text>
          </Text>
          <Text style={styles.subheadline}>
            No confusing debt webs. TripSplit uses graph debt simplification so
            friends settle up with direct, transparent transfers.
          </Text>
        </View>

        {/* Ledger Visualization Stage */}
        <View style={styles.stageCard}>
          <View
            style={[styles.ledgerRow, isRowLayout && styles.ledgerRowDesktop]}
          >
            {/* Manish: ₹1,200 owed */}
            <View style={styles.personCard}>
              <View
                style={[styles.avatarCircle, { backgroundColor: '#2563EB' }]}
              >
                <Text style={styles.avatarText}>M</Text>
              </View>
              <Text style={styles.personName}>Manish</Text>
              <Text style={[styles.personAmount, { color: '#2563EB' }]}>
                ₹1,200 owed
              </Text>
              <View style={styles.roleTag}>
                <Text style={styles.roleTagText}>To be received</Text>
              </View>
            </View>

            {/* Subtle Ledger Arrow Indicator */}
            <View style={styles.flowArrowBox}>
              <View style={styles.arrowIcon}>
                <AppIcon name="arrow-right" size={20} color="#64748B" />
              </View>
              <Text style={styles.arrowLabel}>Direct Settle</Text>
            </View>

            {/* Rahul: ₹750 owed */}
            <View style={styles.personCard}>
              <View
                style={[styles.avatarCircle, { backgroundColor: '#F59E0B' }]}
              >
                <Text style={styles.avatarText}>R</Text>
              </View>
              <Text style={styles.personName}>Rahul</Text>
              <Text style={[styles.personAmount, { color: '#D97706' }]}>
                {settled ? 'Settled ✓' : '₹750 owed'}
              </Text>
              <View
                style={[
                  styles.roleTag,
                  settled && { backgroundColor: '#ECFDF5' },
                ]}
              >
                <Text
                  style={[styles.roleTagText, settled && { color: '#059669' }]}
                >
                  {settled ? 'Paid via UPI' : 'Pending payment'}
                </Text>
              </View>
            </View>

            {/* Subtle Ledger Arrow Indicator */}
            <View style={styles.flowArrowBox}>
              <View style={styles.arrowIcon}>
                <AppIcon name="arrow-right" size={20} color="#64748B" />
              </View>
              <Text style={styles.arrowLabel}>Optimized</Text>
            </View>

            {/* Nehal: Settled ✓ */}
            <View style={[styles.personCard, styles.personCardSettled]}>
              <View
                style={[styles.avatarCircle, { backgroundColor: '#10B981' }]}
              >
                <Text style={styles.avatarText}>N</Text>
              </View>
              <Text style={styles.personName}>Nehal</Text>
              <Text style={[styles.personAmount, { color: '#10B981' }]}>
                Settled ✓
              </Text>
              <View style={[styles.roleTag, { backgroundColor: '#ECFDF5' }]}>
                <Text style={[styles.roleTagText, { color: '#059669' }]}>
                  All clean
                </Text>
              </View>
            </View>
          </View>

          {/* Settle Up Action Bar */}
          <View style={styles.actionBar}>
            <View style={styles.actionInfo}>
              <AppIcon name="shield-check" size={18} color="#10B981" />
              <Text style={styles.actionInfoText}>
                {settled
                  ? 'All transfers completed cleanly'
                  : 'Net balance simplified to 2 transfers'}
              </Text>
            </View>

            <Pressable
              onPress={() => setSettled(!settled)}
              style={({ pressed }) => [
                styles.settleBtn,
                settled && styles.settleBtnDone,
                pressed && { opacity: 0.85 },
              ]}
            >
              <AppIcon
                name={settled ? 'check' : 'zap'}
                size={15}
                color="#FFFFFF"
              />
              <Text style={styles.settleBtnText}>
                {settled ? 'Settled Successfully ✓' : 'Settle Up (₹750)'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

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
  stageCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 28,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...shadow.card,
  },
  ledgerRow: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
  },
  ledgerRowDesktop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  personCard: {
    flex: 1,
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.06)',
  },
  personCardSettled: {
    backgroundColor: '#F0FDF4',
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  personName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  personAmount: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 4,
  },
  roleTag: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.pill,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  roleTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  flowArrowBox: {
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  arrowIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
    marginTop: 4,
  },
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 28,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexWrap: 'wrap',
    gap: 14,
  },
  actionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionInfoText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  settleBtn: {
    backgroundColor: '#2563EB',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: radius.pill,
    ...shadow.soft,
  },
  settleBtnDone: {
    backgroundColor: '#10B981',
  },
  settleBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
