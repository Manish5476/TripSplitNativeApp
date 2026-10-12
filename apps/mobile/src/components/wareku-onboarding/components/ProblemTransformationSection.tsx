import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { radius, shadow } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import AppIcon from '../../common/AppIcon';

const STEPS = [
  {
    step: '01',
    title: 'Create or join a trip',
    desc: 'Set your destination, invite friends with a single invite link or QR code, and plan your itinerary together.',
    icon: 'compass',
    iconColor: '#2563EB',
    iconBg: '#EFF6FF',
    badge: 'Trip Setup',
  },
  {
    step: '02',
    title: 'Add expenses as you go',
    desc: 'Log flights, stays, activities, and meals. Split equally, by shares, % or item. Scan receipts with AI.',
    icon: 'credit-card',
    iconColor: '#06B6D4',
    iconBg: '#ECFEFF',
    badge: 'Real-time FX',
  },
  {
    step: '03',
    title: 'See balances & settle up',
    desc: 'Know exactly who owes whom. Graph optimization collapses multiple debts into the minimum direct payments.',
    icon: 'check-circle',
    iconColor: '#10B981',
    iconBg: '#ECFDF5',
    badge: '1-Tap Settlement',
  },
];

export function ProblemTransformationSection() {
  const { isDesktop, isTablet, isWide } = useResponsive();
  const isRowLayout = isDesktop || isTablet || isWide;

  return (
    <View style={styles.sectionOuter} id="how-it-works">
      <View style={styles.sectionInner}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.eyebrowPill}>
            <Text style={styles.eyebrow}>HOW TRIPSPLIT WORKS</Text>
          </View>
          <Text
            style={[
              styles.headline,
              isDesktop ? styles.headlineDesktop : styles.headlineMobile,
            ]}
          >
            Three simple steps.{'\n'}
            <Text style={styles.headlineHighlight}>
              Zero financial friction.
            </Text>
          </Text>
          <Text style={styles.subheadline}>
            Travel memories should be about the trip, not who owes money. Here
            is how TripSplit makes every group journey effortless.
          </Text>
        </View>

        {/* 3 Step Cards */}
        <View
          style={[
            styles.stepsContainer,
            isRowLayout && styles.stepsContainerRow,
          ]}
        >
          {STEPS.map((s, idx) => (
            <View
              key={s.step}
              style={[styles.stepCard, isRowLayout && styles.stepCardRow]}
            >
              <View style={styles.stepTopRow}>
                <Text style={styles.stepNumber}>{s.step}</Text>
                <View
                  style={[styles.stepIconCircle, { backgroundColor: s.iconBg }]}
                >
                  <AppIcon name={s.icon as any} size={18} color={s.iconColor} />
                </View>
              </View>
              <Text style={styles.stepTitle}>{s.title}</Text>
              <Text style={styles.stepDesc}>{s.desc}</Text>
              <View style={styles.stepBadge}>
                <Text style={[styles.stepBadgeText, { color: s.iconColor }]}>
                  {s.badge}
                </Text>
              </View>
            </View>
          ))}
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
  headlineHighlight: {
    color: '#2563EB',
  },
  subheadline: {
    fontSize: 16,
    lineHeight: 26,
    color: '#475569',
    marginTop: 14,
    maxWidth: 600,
  },
  stepsContainer: {
    flexDirection: 'column',
    gap: 20,
  },
  stepsContainerRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 24,
  },
  stepCard: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 24,
    padding: 26,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.06)',
    ...shadow.soft,
  },
  stepCardRow: {
    minHeight: 240,
  },
  stepTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  stepNumber: {
    fontSize: 32,
    fontWeight: '900',
    color: '#CBD5E1',
    letterSpacing: -0.5,
  },
  stepIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
    marginBottom: 10,
  },
  stepDesc: {
    fontSize: 14,
    lineHeight: 22,
    color: '#475569',
    flex: 1,
  },
  stepBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 16,
  },
  stepBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
