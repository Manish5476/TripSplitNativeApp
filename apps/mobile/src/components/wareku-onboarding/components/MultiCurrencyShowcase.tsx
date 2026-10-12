import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors, radius, shadow } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import AppIcon from '../../common/AppIcon';

const CURRENCIES = [
  {
    code: 'EUR',
    symbol: '€',
    rate: 91.2,
    name: 'Euro',
    exampleSpend: '€45.00',
    inr: '₹4,104',
    country: 'Europe 🇪🇺',
  },
  {
    code: 'USD',
    symbol: '$',
    rate: 84.5,
    name: 'US Dollar',
    exampleSpend: '$60.00',
    inr: '₹5,070',
    country: 'United States 🇺🇸',
  },
  {
    code: 'GBP',
    symbol: '£',
    rate: 108.4,
    name: 'British Pound',
    exampleSpend: '£32.00',
    inr: '₹3,468',
    country: 'United Kingdom 🇬🇧',
  },
  {
    code: 'JPY',
    symbol: '¥',
    rate: 0.58,
    name: 'Japanese Yen',
    exampleSpend: '¥8,500',
    inr: '₹4,930',
    country: 'Japan 🇯🇵',
  },
  {
    code: 'AED',
    symbol: 'AED',
    rate: 23.0,
    name: 'UAE Dirham',
    exampleSpend: '150 AED',
    inr: '₹3,450',
    country: 'Dubai / UAE 🇦🇪',
  },
  {
    code: 'THB',
    symbol: '฿',
    rate: 2.35,
    name: 'Thai Baht',
    exampleSpend: '1,200 ฿',
    inr: '₹2,820',
    country: 'Thailand 🇹🇭',
  },
  {
    code: 'SGD',
    symbol: 'S$',
    rate: 64.2,
    name: 'Singapore Dollar',
    exampleSpend: 'S$75.00',
    inr: '₹4,815',
    country: 'Singapore 🇸🇬',
  },
];

export function MultiCurrencyShowcase() {
  const { isDesktop, isTablet, isWide } = useResponsive();
  const [activeCur, setActiveCur] = useState(CURRENCIES[0]);

  return (
    <View style={styles.sectionOuter}>
      <View style={styles.sectionInner}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.eyebrowPill}>
            <Text style={styles.eyebrow}>REAL-TIME FX ENGINE</Text>
          </View>
          <Text
            style={[
              styles.headline,
              isDesktop ? styles.headlineDesktop : styles.headlineMobile,
            ]}
          >
            Seven currencies.{'\n'}
            <Text style={styles.headlineAccent}>
              One crystal-clear balance.
            </Text>
          </Text>
          <Text style={styles.subheadline}>
            Pay in Euros across Paris, split in Pounds through London, and
            settle back home in Rupees. Wakeru locks in live interbank
            mid-market exchange rates automatically with 0% hidden spread.
          </Text>
        </View>

        {/* Currency Stream Bar */}
        <View style={styles.streamBar}>
          {CURRENCIES.map(cur => {
            const active = cur.code === activeCur.code;
            return (
              <Pressable
                key={cur.code}
                onPress={() => setActiveCur(cur)}
                style={[styles.streamChip, active && styles.streamChipActive]}
              >
                <Text
                  style={[
                    styles.streamSymbol,
                    active && styles.streamSymbolActive,
                  ]}
                >
                  {cur.symbol}
                </Text>
                <Text
                  style={[styles.streamCode, active && styles.streamCodeActive]}
                >
                  {cur.code}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Conversion Visual Stage */}
        <View style={styles.conversionStage}>
          <View style={styles.convLeft}>
            <View style={styles.countryTag}>
              <Text style={styles.countryTagText}>{activeCur.country}</Text>
            </View>
            <Text style={styles.convLabel}>
              Paid abroad in {activeCur.name}
            </Text>
            <Text style={styles.convAmount}>{activeCur.exampleSpend}</Text>
            <Text style={styles.convSub}>Local merchant card receipt</Text>
          </View>

          <View style={styles.convArrowBox}>
            <View style={styles.arrowCircle}>
              <AppIcon name="arrow-right" size={18} color="#2563EB" />
            </View>
            <View style={styles.rateBadge}>
              <Text style={styles.rateTag}>
                1 {activeCur.code} = ₹{activeCur.rate}
              </Text>
              <Text style={styles.rateSub}>Mid-market · 0% FX spread</Text>
            </View>
          </View>

          <View style={styles.convRight}>
            <View style={[styles.countryTag, { backgroundColor: '#EFF6FF' }]}>
              <Text style={[styles.countryTagText, { color: '#2563EB' }]}>
                Home Currency 🇮🇳
              </Text>
            </View>
            <Text style={styles.convLabel}>Converted to Home Currency</Text>
            <Text style={styles.convAmountHome}>{activeCur.inr}</Text>
            <Text style={styles.convSub}>Added to shared group split</Text>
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
    paddingVertical: 84,
  },
  sectionInner: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    textAlign: 'center',
    maxWidth: 760,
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
    textTransform: 'uppercase',
  },
  headline: {
    color: '#0F172A',
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -1,
  },
  headlineDesktop: {
    fontSize: 44,
    lineHeight: 52,
  },
  headlineMobile: {
    fontSize: 30,
    lineHeight: 36,
  },
  headlineAccent: {
    color: '#2563EB',
  },
  subheadline: {
    fontSize: 16,
    lineHeight: 26,
    color: '#475569',
    marginTop: 16,
    textAlign: 'center',
    maxWidth: 620,
  },

  // Stream Bar
  streamBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
    marginBottom: 36,
  },
  streamChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  streamChipActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#2563EB',
    ...shadow.soft,
  },
  streamSymbol: {
    fontSize: 15,
    fontWeight: '800',
    color: '#64748B',
  },
  streamSymbolActive: {
    color: '#2563EB',
  },
  streamCode: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  streamCodeActive: {
    color: '#2563EB',
  },

  // Conversion Stage
  conversionStage: {
    width: '100%',
    maxWidth: 960,
    backgroundColor: '#F8FAFC',
    borderRadius: 28,
    padding: 36,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 24,
    ...shadow.soft,
  },
  convLeft: {
    flex: 1,
    minWidth: 200,
  },
  countryTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 8,
  },
  countryTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  convRight: {
    flex: 1,
    minWidth: 200,
    alignItems: 'flex-end',
  },
  convLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  convAmount: {
    fontSize: 32,
    fontWeight: '900',
    color: '#0F172A',
    marginTop: 4,
  },
  convAmountHome: {
    fontSize: 32,
    fontWeight: '900',
    color: '#2563EB',
    marginTop: 4,
  },
  convSub: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  convArrowBox: {
    alignItems: 'center',
    gap: 8,
  },
  arrowCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    ...shadow.soft,
  },
  rateBadge: {
    alignItems: 'center',
    gap: 2,
  },
  rateTag: {
    fontSize: 12,
    fontWeight: '800',
    color: '#2563EB',
  },
  rateSub: {
    fontSize: 9.5,
    fontWeight: '600',
    color: '#059669',
  },
});
