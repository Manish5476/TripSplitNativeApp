import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { radius, shadow } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import AppIcon from '../../common/AppIcon';

const FAQS = [
  {
    q: 'What is TripSplit?',
    a: 'TripSplit is a modern travel companion and expense-splitting operating system designed specifically for friends, families, and group expeditions. It lets you plan trip itineraries, log expenses in 150+ foreign currencies, scan receipts with AI, and see who owes whom without spreadsheet chaos.',
  },
  {
    q: 'How does expense splitting work?',
    a: 'Whenever someone pays for an expense (like dinner, an Airbnb, or train tickets), you log the amount and select how to divide it: equally (1/N), by custom shares (for couples or families), by exact percentages, or item-by-item.',
  },
  {
    q: 'Can I invite friends to my trip?',
    a: 'Yes! You can invite friends via a single trip invite link, dynamic QR code, or join code. Once they join, expenses and balances synchronize live across all devices.',
  },
  {
    q: 'How do settlements work?',
    a: 'TripSplit calculates net balances and solves a minimum-cost network flow graph. Instead of 10 circular transfers between multiple friends, our debt simplification collapses everything into 2 to 3 direct transfers, settled via UPI, PayPal, or bank transfer.',
  },
  {
    q: 'Can I track personal expenses outside of trips?',
    a: 'Absolutely. TripSplit includes an integrated personal finance suite where you can track monthly spending, categorize living costs, set category budget limits, and monitor your personal financial runway between journeys.',
  },
  {
    q: 'What devices are supported?',
    a: 'TripSplit is available as a modern Progressive Web App (PWA) accessible on any desktop or mobile browser, and as a native Android APK build. iOS web installation is also fully supported.',
  },
  {
    q: 'Is TripSplit free?',
    a: 'Yes, TripSplit is 100% free to use for unlimited trips, friends, expense tracking, and debt simplification. Optional Pro memberships unlock automated AI receipt OCR scanning, interactive Trip Wrapped recaps, and PDF/CSV reporting exports.',
  },
  {
    q: 'How does membership work?',
    a: 'Memberships can be billed monthly or annually. Upgrading to Pro instantly unlocks all premium features with zero ads and expanded capacities across all your trips.',
  },
];

export function FaqSection() {
  const { isDesktop, isTablet } = useResponsive();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <View style={styles.sectionOuter} id="faq">
      <View style={styles.sectionInner}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.eyebrowPill}>
            <Text style={styles.eyebrow}>FREQUENTLY ASKED QUESTIONS</Text>
          </View>
          <Text
            style={[
              styles.headline,
              isDesktop ? styles.headlineDesktop : styles.headlineMobile,
            ]}
          >
            Everything you need to know.
          </Text>
          <Text style={styles.subheadline}>
            Clear, honest answers about how TripSplit keeps your group trips
            organized and financially transparent.
          </Text>
        </View>

        {/* Accordion FAQ Items */}
        <View style={styles.faqList}>
          {FAQS.map((faq, index) => {
            const isOpen = openIdx === index;
            return (
              <Pressable
                key={index}
                onPress={() => toggle(index)}
                style={[styles.faqItem, isOpen && styles.faqItemOpen]}
              >
                <View style={styles.faqQuestionRow}>
                  <Text
                    style={[
                      styles.faqQuestion,
                      isOpen && styles.faqQuestionActive,
                    ]}
                  >
                    {faq.q}
                  </Text>
                  <View
                    style={[
                      styles.arrowCircle,
                      isOpen && styles.arrowCircleOpen,
                    ]}
                  >
                    <AppIcon
                      name={isOpen ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color={isOpen ? '#2563EB' : '#64748B'}
                    />
                  </View>
                </View>

                {isOpen && (
                  <View style={styles.answerWrap}>
                    <Text style={styles.faqAnswer}>{faq.a}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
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
    maxWidth: 960,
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
  faqList: {
    width: '100%',
    gap: 12,
  },
  faqItem: {
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  faqItemOpen: {
    backgroundColor: '#FFFFFF',
    borderColor: '#2563EB',
    ...shadow.soft,
  },
  faqQuestionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    flex: 1,
  },
  faqQuestionActive: {
    color: '#2563EB',
  },
  arrowCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  arrowCircleOpen: {
    backgroundColor: '#EFF6FF',
    borderColor: '#2563EB',
  },
  answerWrap: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  faqAnswer: {
    fontSize: 14.5,
    lineHeight: 24,
    color: '#475569',
  },
});
