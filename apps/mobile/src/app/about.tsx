import React, { useState } from 'react';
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
import * as Clipboard from 'expo-clipboard';
import { SEOHead } from '../components/seo/SEOHead';
import { PUBLIC_ROUTES_SEO } from '../utils/seo/seo.config';
import {
  buildBreadcrumbSchema,
  buildOrganizationSchema,
} from '../utils/seo/schemas';
import { LandingNavBar } from '../components/wareku-onboarding/components/LandingNavBar';
import { LandingFooter } from '../components/wareku-onboarding/components/LandingFooter';
import { FinalCtaBanner } from '../components/wareku-onboarding/components/FinalCtaBanner';
import {
  colors,
  radius,
  shadow,
} from '../components/wareku-onboarding/theme/tokens';
import { useResponsive } from '../components/wareku-onboarding/theme/useResponsive';
import {
  APP_NAME,
  COMPANY_NAME,
  SUPPORT_EMAIL,
  APP_TAGLINE,
  SITE_URL,
} from '../config/branding';
import AppIcon from '../components/common/AppIcon';
import { haptics } from '../utils/haptics';

const CORE_VALUES = [
  {
    emoji: '✈️',
    title: 'Engineered for Group Travel',
    description: `Every single feature in ${APP_NAME} was designed specifically with group adventures in mind. From multi-currency expense conversions across 150+ countries to seamless offline logging on remote hikes and flights.`,
  },
  {
    emoji: '🤝',
    title: 'Fair & Flexible Splitting',
    description: `${APP_NAME} supports equal splits, percentage-based splits, exact rupee/dollar splits, and itemized receipt breakdown — because group travel costs are never just split down the middle.`,
  },
  {
    emoji: '🧠',
    title: 'Intelligent Debt Simplification',
    description:
      'Our graph-based debt simplification algorithm calculates the exact minimum number of payments required between group members, cutting out awkward circular debts and endless transactions.',
  },
  {
    emoji: '🗺️',
    title: 'Interactive Travel & Geo-Map',
    description:
      'View every expense, itinerary stop, and attraction mapped out geographically in real time. Pin stops, view route polylines, and explore contextual travel recommendations.',
  },
  {
    emoji: '🧾',
    title: 'Smart AI Receipt Scanner',
    description:
      'Snap a photo of any restaurant bill, grocery receipt, or taxi invoice. Our on-device OCR instantly extracts merchant details, items, amounts, and taxes in seconds.',
  },
  {
    emoji: '📴',
    title: 'Offline-First Resilience',
    description: `Log spending anywhere — on mountain summits, international flights, or islands with zero cell service. ${APP_NAME} saves everything locally via SQLite and syncs automatically when reconnected.`,
  },
];

const DETAILED_CAPABILITIES = [
  {
    icon: 'globe',
    title: '150+ Currencies & Live FX Rates',
    desc: 'Spend in Japanese Yen, Euros, Thai Baht, or USD while your trip stays neatly normalized in your home currency with live interbank rates.',
  },
  {
    icon: 'credit-card',
    title: 'Instant Settlements & Proof',
    desc: 'Settle outstanding group balances with 1 tap via UPI (GPay, PhonePe, Paytm), NetBanking, cards, or international transfer receipts.',
  },
  {
    icon: 'pie-chart',
    title: 'Budget Tracking & Visual Analytics',
    desc: 'Stay on budget with category breakdown charts, spend-by-member reports, and daily spending velocity indicators.',
  },
  {
    icon: 'shield-check',
    title: 'Privacy & Bank-Grade Security',
    desc: 'Your data is encrypted end-to-end with TLS 1.3. We never sell your travel patterns or financial records to third-party ad networks.',
  },
];

export default function AboutPage() {
  const insets = useSafeAreaInsets();
  const { isDesktop, isWide } = useResponsive();
  const seo = PUBLIC_ROUTES_SEO.about;
  const [copied, setCopied] = useState(false);

  const schemas = [
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
    ]),
    buildOrganizationSchema(),
  ];

  const handleCopyEmail = async () => {
    try {
      await Clipboard.setStringAsync(SUPPORT_EMAIL);
      haptics.success();
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleEmailSupport = () => {
    haptics.light();
    Linking.openURL(
      `mailto:${SUPPORT_EMAIL}?subject=TripSplit%20Support%20Request`,
    ).catch(err => {
      console.warn('Failed to open mail client:', err);
    });
  };

  return (
    <View style={styles.safeArea}>
      <SEOHead
        title={`${APP_NAME} — About Us & Travel Expense Operating System`}
        description={`Learn how ${APP_NAME} transforms group travel expenses with multi-currency tracking, debt simplification, offline sync, and AI receipt scanning.`}
        path={seo.path}
        keywords={[
          ...(seo.keywords || []),
          'contact support',
          'trip expense tracker support',
        ]}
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
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={styles.heroSection}>
          <View
            style={[
              styles.heroInner,
              (isDesktop || isWide) && styles.heroInnerDesktop,
            ]}
          >
            <View style={styles.badge}>
              <Text style={styles.badgeText}>About {APP_NAME}</Text>
            </View>
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 1 } as any)}
              style={[
                styles.heroHeading,
                isDesktop && styles.heroHeadingDesktop,
              ]}
            >
              Built for Group Expeditions.{'\n'}
              <Text style={styles.heroHeadingAccent}>
                Not Messy Spreadsheets.
              </Text>
            </Text>
            <Text style={styles.heroSubheading}>
              {APP_NAME} was built to solve the most painful part of traveling
              with friends: the awkward money talk. We engineered a modern,
              offline-first operating system so you remember the adventure — not
              who owes whom.
            </Text>
          </View>
        </View>

        {/* Mission & Detailed Description */}
        <View style={styles.missionSection}>
          <View
            style={[
              styles.sectionInner,
              (isDesktop || isWide) && styles.sectionInnerWide,
            ]}
          >
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 2 } as any)}
              style={[
                styles.sectionHeading,
                isDesktop && styles.sectionHeadingDesktop,
              ]}
            >
              Our Mission & What Makes {APP_NAME} Different
            </Text>
            <Text style={styles.missionText}>
              Group travel is one of life's richest experiences. But
              coordinating flights, Airbnb stays, dinners, activities, and local
              taxis across multiple currencies frequently leads to confusion,
              forgotten payments, and strained friendships.{'\n\n'}
              <Text style={{ fontWeight: '700', color: '#0F172A' }}>
                {APP_NAME} is an all-in-one group expense operating system
              </Text>{' '}
              crafted specifically for backpackers, weekend road-trippers,
              roommates, and globetrotters. Unlike generic expense apps,{' '}
              {APP_NAME} understands the realities of real-world travel: spotty
              cell service, foreign currencies, shared taxi rides, uneven
              restaurant splits, and the need for quick, verified settlements.
            </Text>

            {/* Capability Highlights */}
            <View style={styles.capabilitiesGrid}>
              {DETAILED_CAPABILITIES.map((cap, i) => (
                <View key={i} style={styles.capabilityCard}>
                  <View style={styles.capabilityIconWrap}>
                    <AppIcon name={cap.icon as any} size={20} color="#2563EB" />
                  </View>
                  <Text style={styles.capabilityTitle}>{cap.title}</Text>
                  <Text style={styles.capabilityDesc}>{cap.desc}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Core Principles */}
        <View style={styles.valuesSection}>
          <View
            style={[
              styles.sectionInner,
              (isDesktop || isWide) && styles.sectionInnerWide,
            ]}
          >
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 2 } as any)}
              style={[
                styles.sectionHeading,
                isDesktop && styles.sectionHeadingDesktop,
              ]}
            >
              Core Architecture & Principles
            </Text>
            <View
              style={[styles.valuesGrid, isDesktop && styles.valuesGridDesktop]}
            >
              {CORE_VALUES.map((val, idx) => (
                <View key={idx} style={styles.valueCard}>
                  <Text style={styles.valueEmoji}>{val.emoji}</Text>
                  <Text style={styles.valueTitle}>{val.title}</Text>
                  <Text style={styles.valueDesc}>{val.description}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Support & Contact Section */}
        <View style={styles.supportSection}>
          <View
            style={[
              styles.sectionInner,
              (isDesktop || isWide) && styles.sectionInnerWide,
            ]}
          >
            <View style={styles.supportBox}>
              <View style={styles.supportHeader}>
                <View style={styles.supportIconBadge}>
                  <AppIcon name="life-buoy" size={24} color="#2563EB" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.supportHeading}>Support & Contact</Text>
                  <Text style={styles.supportSubheading}>
                    Have a question, feedback, or need assistance with your
                    group expenses? We are here to help.
                  </Text>
                </View>
              </View>

              <View style={styles.supportEmailRow}>
                <View style={styles.emailPill}>
                  <AppIcon name="mail" size={16} color="#4F46E5" />
                  <Text style={styles.emailAddressText} selectable>
                    {SUPPORT_EMAIL}
                  </Text>
                </View>

                <View style={styles.supportBtnGroup}>
                  <Pressable
                    onPress={handleEmailSupport}
                    style={({ pressed }) => [
                      styles.emailActionBtn,
                      pressed && styles.btnPressed,
                    ]}
                    accessibilityLabel="Send email to support"
                  >
                    <AppIcon name="send" size={14} color="#FFFFFF" />
                    <Text style={styles.emailActionBtnText}>Email Support</Text>
                  </Pressable>

                  <Pressable
                    onPress={handleCopyEmail}
                    style={({ pressed }) => [
                      styles.copyEmailBtn,
                      pressed && styles.btnPressed,
                    ]}
                    accessibilityLabel="Copy support email address"
                  >
                    <AppIcon
                      name={copied ? 'check' : 'copy'}
                      size={14}
                      color={copied ? '#10B981' : '#0F172A'}
                    />
                    <Text
                      style={[
                        styles.copyEmailBtnText,
                        copied && { color: '#10B981' },
                      ]}
                    >
                      {copied ? 'Copied!' : 'Copy Email'}
                    </Text>
                  </Pressable>
                </View>
              </View>

              <View style={styles.supportGuarantees}>
                <View style={styles.guaranteeItem}>
                  <AppIcon name="clock" size={14} color="#64748B" />
                  <Text style={styles.guaranteeText}>
                    Response within 24 hours
                  </Text>
                </View>
                <View style={styles.guaranteeItem}>
                  <AppIcon name="shield" size={14} color="#64748B" />
                  <Text style={styles.guaranteeText}>
                    Direct human engineering support
                  </Text>
                </View>
                <View style={styles.guaranteeItem}>
                  <AppIcon name="check-circle" size={14} color="#64748B" />
                  <Text style={styles.guaranteeText}>
                    Free account & data migration help
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Product & App Download */}
        <View style={styles.productSection}>
          <View
            style={[
              styles.sectionInner,
              (isDesktop || isWide) && styles.sectionInnerWide,
            ]}
          >
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 2 } as any)}
              style={[
                styles.sectionHeading,
                isDesktop && styles.sectionHeadingDesktop,
              ]}
            >
              Get Started with {APP_NAME}
            </Text>
            <Text style={styles.missionText}>
              {APP_NAME} is accessible across all platforms — download the
              Android APK or install the progressive web application (PWA)
              directly from {SITE_URL}. No ads on premium plans. Zero tracking.
              Settle debts seamlessly and make group travel unforgettable.
            </Text>
            <View style={styles.ctaRow}>
              <Pressable
                onPress={() => router.push('/(auth)/login')}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  pressed && styles.btnPressed,
                ]}
              >
                <Text style={styles.primaryBtnText}>Start a Trip Free</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/faq')}
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  pressed && styles.btnPressed,
                ]}
              >
                <Text style={styles.secondaryBtnText}>Read FAQ</Text>
              </Pressable>
            </View>
          </View>
        </View>

        <FinalCtaBanner onStartTrip={() => router.push('/(auth)/login')} />
        <LandingFooter />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  scroll: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  heroSection: {
    backgroundColor: '#FAFBFF',
    paddingVertical: 72,
    paddingHorizontal: 24,
  },
  heroInner: { maxWidth: 760, alignSelf: 'center', alignItems: 'center' },
  heroInnerDesktop: { alignItems: 'center' },
  badge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginBottom: 20,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4F46E5',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  heroHeading: {
    fontSize: 36,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    lineHeight: 44,
    marginBottom: 16,
  },
  heroHeadingDesktop: { fontSize: 50, lineHeight: 58 },
  heroHeadingAccent: { color: '#2563EB' },
  heroSubheading: {
    fontSize: 17,
    color: '#64748B',
    lineHeight: 27,
    textAlign: 'center',
    maxWidth: 640,
  },

  missionSection: { paddingVertical: 64, paddingHorizontal: 24 },
  capabilitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 32,
  },
  capabilityCard: {
    flex: 1,
    minWidth: 260,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  capabilityIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  capabilityTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  capabilityDesc: { fontSize: 13, color: '#64748B', lineHeight: 20 },

  valuesSection: {
    backgroundColor: '#F8FAFC',
    paddingVertical: 64,
    paddingHorizontal: 24,
  },
  sectionInner: { maxWidth: 880, alignSelf: 'center', width: '100%' },
  sectionInnerWide: { maxWidth: 1040 },
  sectionHeading: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 20,
  },
  sectionHeadingDesktop: { fontSize: 34 },
  missionText: { fontSize: 16, color: '#475569', lineHeight: 26 },
  valuesGrid: { flexDirection: 'column', gap: 16 },
  valuesGridDesktop: { flexDirection: 'row', flexWrap: 'wrap' },
  valueCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    flex: 1,
    minWidth: 280,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  valueEmoji: { fontSize: 28, marginBottom: 10 },
  valueTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  valueDesc: { fontSize: 14, color: '#64748B', lineHeight: 22 },

  // Support Section
  supportSection: {
    paddingVertical: 48,
    paddingHorizontal: 24,
    backgroundColor: '#FFFFFF',
  },
  supportBox: {
    backgroundColor: '#FAFBFF',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#E0E7FF',
    padding: 32,
    ...Platform.select({
      web: { boxShadow: '0 8px 30px rgba(79, 70, 229, 0.06)' } as any,
      default: {
        shadowColor: '#4F46E5',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
      },
    }),
  },
  supportHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    marginBottom: 24,
  },
  supportIconBadge: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  supportHeading: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
  supportSubheading: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
    lineHeight: 22,
  },
  supportEmailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 16,
    paddingTop: 16,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
  },
  emailPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  emailAddressText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: 0.2,
  },
  supportBtnGroup: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  emailActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: radius.pill,
  },
  emailActionBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  copyEmailBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: radius.pill,
  },
  copyEmailBtnText: { color: '#0F172A', fontSize: 14, fontWeight: '700' },
  supportGuarantees: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
    marginTop: 20,
  },
  guaranteeItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  guaranteeText: { fontSize: 13, color: '#64748B', fontWeight: '500' },

  productSection: {
    paddingVertical: 64,
    paddingHorizontal: 24,
    backgroundColor: '#F8FAFC',
  },
  ctaRow: { flexDirection: 'row', gap: 12, marginTop: 32, flexWrap: 'wrap' },
  primaryBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: radius.pill,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  secondaryBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: radius.pill,
  },
  secondaryBtnText: { color: '#0F172A', fontSize: 15, fontWeight: '700' },
  btnPressed: { opacity: 0.85 },
});
