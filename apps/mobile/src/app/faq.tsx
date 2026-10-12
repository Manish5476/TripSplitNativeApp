import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Platform,
  Pressable,
  Linking,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SEOHead } from '../components/seo/SEOHead';
import { PUBLIC_ROUTES_SEO } from '../utils/seo/seo.config';
import { buildBreadcrumbSchema, buildFAQSchema } from '../utils/seo/schemas';
import { LandingNavBar } from '../components/wareku-onboarding/components/LandingNavBar';
import { LandingFooter } from '../components/wareku-onboarding/components/LandingFooter';
import { FinalCtaBanner } from '../components/wareku-onboarding/components/FinalCtaBanner';
import { radius, shadow } from '../components/wareku-onboarding/theme/tokens';
import { useResponsive } from '../components/wareku-onboarding/theme/useResponsive';
import AppIcon from '../components/common/AppIcon';
import { APP_NAME, SUPPORT_EMAIL } from '../config/branding';

const FAQ_ITEMS = [
  {
    question: "How does Wakeru's debt simplification algorithm work?",
    answer:
      "Wakeru's debt simplification algorithm models your group's transactions as a directed graph and computes the minimum number of cash transfers needed to settle all net balances. For example, if Alex owes Beth $20 and Beth owes Charlie $20, Wakeru tells Alex to pay Charlie $20 directly, eliminating unnecessary middle transactions.",
    category: 'Debts & Splits',
  },
  {
    question: 'Can I split expenses in multiple international currencies?',
    answer:
      "Yes! Wakeru supports over 150 currencies with live interbank foreign exchange rates. You can log lunch in Japanese Yen, a taxi in Euros, and a boat tour in US Dollars. Wakeru normalizes each cost against your trip's default currency in real time.",
    category: 'Currencies',
  },
  {
    question: 'Does Wakeru work offline without an internet connection?',
    answer:
      'Yes, Wakeru is built with an offline-first architecture. You can create expenses, add receipts, and check balances on flights, subways, or remote wilderness areas. All pending changes automatically sync to the cloud once you regain internet.',
    category: 'App & Features',
  },
  {
    question: 'How does the AI receipt scanner work?',
    answer:
      "Simply snap a photo of any printed or digital receipt. Wakeru's optical recognition engine parses vendor names, date, line items, taxes, and tips in seconds. You can assign specific menu items to individual group members with a single tap.",
    category: 'App & Features',
  },
  {
    question: 'Does everyone in my group need to download the app?',
    answer:
      'No. While friends can download the iOS or Android app for real-time notifications, anyone can view trip summaries, balances, and breakdown reports directly on the web with a private invite link.',
    category: 'General',
  },
  {
    question: 'Does Wakeru hold or process my money directly?',
    answer:
      'Wakeru never holds your funds. We are an expense accounting and debt coordination tool. When settling up, Wakeru provides direct links to your favorite local payment providers (such as UPI, PayPal, or bank transfer) so funds move securely from person to person.',
    category: 'Security & Money',
  },
  {
    question: 'Is my personal and group financial data safe?',
    answer:
      'Absolutely. All traffic is encrypted using industry-standard TLS 1.3. We enforce biometric locking (Face ID / fingerprint) on mobile devices and never sell your personal data or transaction history to third parties or advertising brokers.',
    category: 'Security & Money',
  },
  {
    question: 'How is Wakeru different from Splitwise?',
    answer:
      'Wakeru was designed from the ground up specifically for group travel, combining expense splitting with collaborative itineraries, offline synchronization, live multi-currency conversions without paywalls, and AI-powered itemized receipt splitting in one streamlined platform.',
    category: 'General',
  },
  {
    question: 'Is Wakeru free to use?',
    answer:
      'Yes. Wakeru is free for unlimited groups and trips. A Wakeru Pro plan is available with advanced features like AI receipt scanning, priority support, and premium exports. You can start free and upgrade anytime.',
    category: 'General',
  },
  {
    question: 'What platforms is Wakeru available on?',
    answer:
      'Wakeru is available as a free download on iOS (App Store) and Android (Google Play Store). The full web application is also accessible at www.wakeru.net from any browser, including on desktop and tablet.',
    category: 'App & Features',
  },
];

export default function FAQPage() {
  const scrollRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();
  const { isDesktop, isWide } = useResponsive();
  const [openIndexes, setOpenIndexes] = useState<number[]>([0, 1]); // first two open by default
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const seo = PUBLIC_ROUTES_SEO.faq;

  const categories = [
    'All',
    'Debts & Splits',
    'Currencies',
    'App & Features',
    'Security & Money',
    'General',
  ];

  const filteredFaqs =
    activeCategory === 'All'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter(item => item.category === activeCategory);

  const toggleIndex = (index: number) => {
    setOpenIndexes(prev =>
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index],
    );
  };

  const schemas = [
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'FAQ', path: '/faq' },
    ]),
    buildFAQSchema(FAQ_ITEMS),
  ];

  return (
    <View style={styles.safeArea}>
      <SEOHead
        title={seo.title}
        description={seo.description}
        path={seo.path}
        keywords={seo.keywords}
        schema={schemas}
      />
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#FFFFFF"
        translucent={Platform.OS === 'android'}
      />

      <LandingNavBar
        onLogin={() => router.push('/(auth)/login')}
        onGetApp={() => router.push('/(auth)/login')}
        onNavigateSection={section => {
          if (section === 'hero') router.push('/');
        }}
      />

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Header */}
        <View style={styles.heroSection}>
          <View
            style={[
              styles.heroInner,
              (isDesktop || isWide) && styles.heroInnerDesktop,
            ]}
          >
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Help & Resources</Text>
            </View>
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 1 } as any)}
              style={[
                styles.heroHeading,
                isDesktop && styles.heroHeadingDesktop,
              ]}
            >
              Frequently Asked{' '}
              <Text style={styles.heroHeadingAccent}>Questions</Text>
            </Text>
            <Text style={styles.heroSubheading}>
              Everything you need to know about {APP_NAME}, debt simplification,
              multi-currency conversions, and safe group settlements.
            </Text>

            {/* Category Filter Pills */}
            <View style={styles.categoryRow}>
              {categories.map(cat => {
                const isActive = activeCategory === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setActiveCategory(cat)}
                    style={[styles.catPill, isActive && styles.catPillActive]}
                  >
                    <Text
                      style={[
                        styles.catPillText,
                        isActive && styles.catPillTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* FAQ Accordion List */}
        <View style={styles.faqListSection}>
          <View style={styles.faqListInner}>
            {filteredFaqs.map((faq, idx) => {
              const isOpen = openIndexes.includes(idx);
              return (
                <View key={idx} style={styles.faqCard}>
                  <Pressable
                    onPress={() => toggleIndex(idx)}
                    style={styles.faqQuestionRow}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: isOpen }}
                  >
                    <Text
                      accessibilityRole="header"
                      {...({ 'aria-level': 2 } as any)}
                      style={styles.questionText}
                    >
                      {faq.question}
                    </Text>
                    <View style={styles.arrowWrap}>
                      <AppIcon
                        name={isOpen ? 'chevron-up' : 'chevron-down'}
                        size={20}
                        color="#2563EB"
                      />
                    </View>
                  </Pressable>
                  {isOpen && (
                    <View style={styles.answerWrap}>
                      <Text style={styles.answerText}>{faq.answer}</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {/* Still Have Questions Banner */}
        <View style={styles.contactSupportSection}>
          <View style={styles.contactSupportInner}>
            <View style={styles.supportIconWrap}>
              <AppIcon name="message-square" size={28} color="#2563EB" />
            </View>
            <Text style={styles.supportTitle}>Still have a question?</Text>
            <Text style={styles.supportSubtitle}>
              Our engineering & support team is always available to help you
              organize your trips and answer any technical questions.
            </Text>
            <Pressable
              onPress={() => {
                Linking.openURL(
                  `mailto:${SUPPORT_EMAIL}?subject=TripSplit%20Support%20Inquiry`,
                ).catch(err => {
                  console.warn('Failed to open mail client:', err);
                });
              }}
              style={({ pressed }) => [
                styles.supportBtn,
                pressed && styles.btnPressed,
              ]}
              accessibilityLabel={`Contact support at ${SUPPORT_EMAIL}`}
            >
              <Text style={styles.supportBtnText}>
                Contact Support ({SUPPORT_EMAIL})
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Call to Action */}
        <FinalCtaBanner onStartTrip={() => router.push('/(auth)/login')} />

        <LandingFooter />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  heroSection: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 64,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  heroInner: {
    maxWidth: 860,
    width: '100%',
    alignItems: 'center',
    textAlign: 'center',
  },
  heroInnerDesktop: {
    paddingVertical: 32,
  },
  badge: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginBottom: 20,
  },
  badgeText: {
    color: '#2563EB',
    fontSize: 13,
    fontWeight: '700',
  },
  heroHeading: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: -0.8,
  },
  heroHeadingDesktop: {
    fontSize: 50,
    lineHeight: 58,
    letterSpacing: -1.6,
  },
  heroHeadingAccent: {
    color: '#2563EB',
  },
  heroSubheading: {
    fontSize: 17,
    lineHeight: 26,
    color: '#475569',
    textAlign: 'center',
    maxWidth: 680,
    marginBottom: 28,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  catPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  catPillActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  catPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  catPillTextActive: {
    color: '#FFFFFF',
  },
  faqListSection: {
    width: '100%',
    paddingVertical: 56,
    paddingHorizontal: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  faqListInner: {
    maxWidth: 860,
    width: '100%',
    gap: 16,
  },
  faqCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  faqQuestionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 22,
    gap: 16,
  },
  questionText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    flex: 1,
    lineHeight: 24,
  },
  arrowWrap: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  answerWrap: {
    paddingHorizontal: 22,
    paddingBottom: 22,
    paddingTop: 4,
  },
  answerText: {
    fontSize: 15,
    lineHeight: 24,
    color: '#475569',
  },
  contactSupportSection: {
    width: '100%',
    paddingVertical: 56,
    paddingHorizontal: 24,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  contactSupportInner: {
    maxWidth: 600,
    width: '100%',
    alignItems: 'center',
    textAlign: 'center',
  },
  supportIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  supportTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
  },
  supportSubtitle: {
    fontSize: 15,
    lineHeight: 23,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 24,
  },
  supportBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: radius.pill,
    ...shadow.soft,
  },
  supportBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  btnPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
