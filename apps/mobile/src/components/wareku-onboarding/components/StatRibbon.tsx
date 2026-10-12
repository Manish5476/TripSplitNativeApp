import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { radius, shadow } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import AppIcon from '../../common/AppIcon';

const PILLARS = [
  {
    id: 'travel-first',
    icon: 'compass',
    iconColor: '#2563EB',
    iconBg: '#EFF6FF',
    title: 'TRAVEL TOGETHER',
    desc: 'Plan daily itineraries, stops, and collaborative packing lists with your entire crew.',
  },
  {
    id: 'track-all',
    icon: 'credit-card',
    iconColor: '#06B6D4',
    iconBg: '#ECFEFF',
    title: 'TRACK EVERYTHING',
    desc: 'Capture expenses across 150+ currencies with real-time FX and on-device AI receipt parsing.',
  },
  {
    id: 'split-fair',
    icon: 'pie-chart',
    iconColor: '#8B5CF6',
    iconBg: '#F5F3FF',
    title: 'SPLIT FAIRLY',
    desc: 'Equal splits, custom shares for couples, percentages, or exact dish-by-dish itemization.',
  },
  {
    id: 'settle-easy',
    icon: 'zap',
    iconColor: '#10B981',
    iconBg: '#ECFDF5',
    title: 'SETTLE EASILY',
    desc: 'Graph debt simplification collapses complex chains into minimal direct payments.',
  },
];

export function StatRibbon() {
  const { isDesktop, isTablet, isWide } = useResponsive();
  const isRow = isDesktop || isTablet || isWide;

  return (
    <View style={styles.containerOuter}>
      <View style={styles.containerInner}>
        {PILLARS.map(item => (
          <View
            key={item.id}
            style={[styles.pillarCard, isRow && styles.pillarCardDesktop]}
          >
            <View style={[styles.iconCircle, { backgroundColor: item.iconBg }]}>
              <AppIcon
                name={item.icon as any}
                size={20}
                color={item.iconColor}
              />
            </View>
            <View style={styles.textColumn}>
              <Text style={styles.pillarTitle}>{item.title}</Text>
              <Text style={styles.pillarDesc}>{item.desc}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  containerOuter: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  containerInner: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'space-between',
  },
  pillarCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#F8FAFC',
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 18,
    paddingVertical: 18,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.06)',
    gap: 14,
    ...shadow.soft,
  },
  pillarCardDesktop: {
    minWidth: '22%',
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.8)',
  },
  textColumn: {
    flex: 1,
  },
  pillarTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: 0.6,
  },
  pillarDesc: {
    fontSize: 12.5,
    lineHeight: 18,
    color: '#64748B',
    marginTop: 4,
  },
});
