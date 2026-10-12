import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors, radius, shadow } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import AppIcon from '../../common/AppIcon';

const INITIAL_ITEMS = [
  {
    id: '1',
    name: 'Truffle Tagliatelle',
    priceNum: 1250,
    price: '₹1,250',
    claimedBy: 'Rahul',
    tagColor: '#2563EB',
  },
  {
    id: '2',
    name: 'Burrata Caprese',
    priceNum: 850,
    price: '₹850',
    claimedBy: 'Sarah',
    tagColor: '#06B6D4',
  },
  {
    id: '3',
    name: 'Woodfired Pizza',
    priceNum: 950,
    price: '₹950',
    claimedBy: 'Arjun & Nehal',
    tagColor: '#8B5CF6',
  },
  {
    id: '4',
    name: 'Artisan Gelato + Espresso',
    priceNum: 450,
    price: '₹450',
    claimedBy: 'Everyone (4x)',
    tagColor: '#10B981',
  },
];

export function AiReceiptShowcase() {
  const { isDesktop, isTablet, isWide } = useResponsive();
  const [items, setItems] = useState(INITIAL_ITEMS);
  const isRowLayout = isDesktop || isWide;

  const cycleClaimant = (id: string) => {
    setItems(prev =>
      prev.map(item => {
        if (item.id === id) {
          const claimants = [
            'Rahul',
            'Sarah',
            'Arjun',
            'Nehal',
            'Everyone (4x)',
          ];
          const colors = [
            '#2563EB',
            '#06B6D4',
            '#8B5CF6',
            '#10B981',
            '#F59E0B',
          ];
          const currentIndex = claimants.indexOf(item.claimedBy);
          const nextIndex = (currentIndex + 1) % claimants.length;
          return {
            ...item,
            claimedBy: claimants[nextIndex],
            tagColor: colors[nextIndex],
          };
        }
        return item;
      }),
    );
  };

  return (
    <View style={styles.sectionOuter}>
      <View
        style={[styles.sectionInner, isRowLayout && styles.sectionInnerDesktop]}
      >
        {/* Left: Editorial Copy */}
        <View style={[styles.copyCol, isRowLayout && styles.copyColDesktop]}>
          <View style={styles.eyebrowPill}>
            <Text style={styles.eyebrow}>AI RECEIPT ITEMIZER</Text>
          </View>
          <Text
            style={[
              styles.headline,
              isDesktop ? styles.headlineDesktop : styles.headlineMobile,
            ]}
          >
            One camera photo.{'\n'}
            <Text style={styles.headlineAccent}>Zero manual typing.</Text>
          </Text>

          <Text style={styles.description}>
            Snap a dinner bill in Rome, Tokyo, or New York. Wakeru's on-device
            AI vision instantly recognizes dish names, line prices, discounts,
            and local VAT — allowing your crew to tap and claim items with
            automatic proportional tax allocation.
          </Text>

          <View style={styles.stepsList}>
            <View style={styles.stepItem}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>1</Text>
              </View>
              <View>
                <Text style={styles.stepTitle}>Snap Paper or Digital Bill</Text>
                <Text style={styles.stepSub}>
                  Works with printed tickets, thermal paper, or PDF tabs
                </Text>
              </View>
            </View>
            <View style={styles.stepItem}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>2</Text>
              </View>
              <View>
                <Text style={styles.stepTitle}>AI Parses Line Items & Tax</Text>
                <Text style={styles.stepSub}>
                  Extracts discounts, service tips, and currency in 0.4 seconds
                </Text>
              </View>
            </View>
            <View style={styles.stepItem}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>3</Text>
              </View>
              <View>
                <Text style={styles.stepTitle}>Tap to Claim & Settle</Text>
                <Text style={styles.stepSub}>
                  Crew members tap their items; net balances update immediately
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Right: AI Receipt Scanner Interactive Card */}
        <View
          style={[styles.visualCol, isRowLayout && styles.visualColDesktop]}
        >
          <View style={styles.receiptCard}>
            {/* Top Merchant Bar */}
            <View style={styles.receiptTop}>
              <View>
                <Text style={styles.merchantTitle}>
                  Trattoria Da Enzo al 29
                </Text>
                <Text style={styles.merchantDate}>
                  Rome, Italy · Aug 18, 9:15 PM
                </Text>
              </View>
              <View style={styles.aiTag}>
                <AppIcon name="sparkles" size={12} color="#059669" />
                <Text style={styles.aiTagText}>AI Extracted</Text>
              </View>
            </View>

            {/* Scan Beam Indicator */}
            <View style={styles.scanBeamWrap}>
              <View style={styles.scanBeamLine} />
              <Text style={styles.scanBeamText}>
                Tap any item below to reassign claimant
              </Text>
            </View>

            {/* Receipt Items */}
            <View style={styles.itemsList}>
              {items.map(item => (
                <Pressable
                  key={item.id}
                  onPress={() => cycleClaimant(item.id)}
                  style={({ pressed }) => [
                    styles.itemRow,
                    pressed && { backgroundColor: '#F8FAFC' },
                  ]}
                >
                  <View style={styles.itemLeft}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <View style={styles.claimedPill}>
                      <View
                        style={[
                          styles.claimDot,
                          { backgroundColor: item.tagColor },
                        ]}
                      />
                      <Text
                        style={[styles.itemClaimed, { color: item.tagColor }]}
                      >
                        {item.claimedBy}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.itemPrice}>{item.price}</Text>
                </Pressable>
              ))}
            </View>

            {/* Total Section */}
            <View style={styles.receiptFooter}>
              <View style={styles.footerRow}>
                <View>
                  <Text style={styles.footerLabel}>Subtotal + VAT (10%)</Text>
                  <Text style={styles.taxSubText}>
                    Tax distributed proportionally
                  </Text>
                </View>
                <Text style={styles.footerTotal}>₹3,850</Text>
              </View>
              <View style={styles.splitCompletePill}>
                <AppIcon name="check" size={12} color="#10B981" />
                <Text style={styles.splitCompleteText}>
                  All 4 dishes claimed & balanced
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
    paddingVertical: 84,
  },
  sectionInner: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 24,
    flexDirection: 'column',
    gap: 48,
  },
  sectionInnerDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 64,
  },

  copyCol: {
    width: '100%',
  },
  copyColDesktop: {
    flex: 1.15,
    maxWidth: 620,
  },
  eyebrowPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.pill,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(5, 150, 105, 0.2)',
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '800',
    color: '#059669',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  headline: {
    color: '#0F172A',
    fontWeight: '900',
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
    color: '#059669',
  },
  description: {
    fontSize: 16,
    lineHeight: 26,
    color: '#475569',
    marginTop: 16,
    marginBottom: 28,
  },

  stepsList: {
    gap: 16,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
    borderWidth: 1,
    borderColor: 'rgba(5, 150, 105, 0.2)',
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#059669',
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
  },
  stepSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },

  // Visual
  visualCol: {
    width: '100%',
    alignItems: 'center',
  },
  visualColDesktop: {
    flex: 1,
    maxWidth: 480,
  },
  receiptCard: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 26,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.08)',
    ...shadow.xl,
  },
  receiptTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  merchantTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  merchantDate: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  aiTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(5, 150, 105, 0.15)',
  },
  aiTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
  },

  scanBeamWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  scanBeamLine: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  scanBeamText: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },

  itemsList: {
    gap: 8,
    marginBottom: 16,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  itemLeft: {
    flex: 1,
  },
  itemName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  claimedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 3,
  },
  claimDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  itemClaimed: {
    fontSize: 11,
    fontWeight: '700',
  },
  itemPrice: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0F172A',
  },

  receiptFooter: {
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: 12,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  taxSubText: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 1,
  },
  footerTotal: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
  },
  splitCompletePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    padding: 10,
    borderRadius: 12,
    justifyContent: 'center',
  },
  splitCompleteText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
});
