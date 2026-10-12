import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Platform,
  Pressable,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SEOHead } from '../components/seo/SEOHead';
import { PUBLIC_ROUTES_SEO } from '../utils/seo/seo.config';
import { buildBreadcrumbSchema } from '../utils/seo/schemas';
import { LandingNavBar } from '../components/wareku-onboarding/components/LandingNavBar';
import { LandingFooter } from '../components/wareku-onboarding/components/LandingFooter';
import { ExpenseSplittingShowcase } from '../components/wareku-onboarding/components/ExpenseSplittingShowcase';
import { MultiCurrencyShowcase } from '../components/wareku-onboarding/components/MultiCurrencyShowcase';
import { AiReceiptShowcase } from '../components/wareku-onboarding/components/AiReceiptShowcase';
import { SettlementShowcase } from '../components/wareku-onboarding/components/SettlementShowcase';
import { TripWrappedShowcase } from '../components/wareku-onboarding/components/TripWrappedShowcase';
import { FeatureDirectorySection } from '../components/wareku-onboarding/components/FeatureDirectorySection';
import { FeatureDetailModal } from '../components/wareku-onboarding/components/FeatureDetailModal';
import { FinalCtaBanner } from '../components/wareku-onboarding/components/FinalCtaBanner';
import {
  colors,
  radius,
  shadow,
} from '../components/wareku-onboarding/theme/tokens';
import { useResponsive } from '../components/wareku-onboarding/theme/useResponsive';

export default function FeaturesPage() {
  const scrollRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();
  const { isDesktop, isWide } = useResponsive();
  const [demoModalVisible, setDemoModalVisible] = useState(false);
  const seo = PUBLIC_ROUTES_SEO.features;

  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Features', path: '/features' },
  ]);

  return (
    <View style={styles.safeArea}>
      <SEOHead
        title={seo.title}
        description={seo.description}
        path={seo.path}
        keywords={seo.keywords}
        schema={breadcrumbs}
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
        {/* Page Hero Header */}
        <View style={styles.heroSection}>
          <View
            style={[
              styles.heroInner,
              (isDesktop || isWide) && styles.heroInnerDesktop,
            ]}
          >
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                All-in-One Travel Operating System
              </Text>
            </View>
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 1 } as any)}
              style={[
                styles.heroHeading,
                isDesktop && styles.heroHeadingDesktop,
              ]}
            >
              Powerful Features for{' '}
              <Text style={styles.heroHeadingAccent}>
                Stress-Free Group Travel
              </Text>
            </Text>
            <Text style={styles.heroSubheading}>
              From AI-powered receipt scanning to real-time multi-currency debt
              simplification, Wakeru delivers everything your group needs to
              plan, track, and split shared costs without the math anxiety.
            </Text>
            <View style={styles.heroCtaRow}>
              <Pressable
                onPress={() => router.push('/(auth)/login')}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  pressed && styles.btnPressed,
                ]}
              >
                <Text style={styles.primaryBtnText}>Start Splitting Free</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/how-it-works')}
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  pressed && styles.btnPressed,
                ]}
              >
                <Text style={styles.secondaryBtnText}>See How It Works →</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Feature 1: Smart Expense Splitting */}
        <ExpenseSplittingShowcase />

        {/* Feature 2: Multi-Currency & Live FX */}
        <MultiCurrencyShowcase />

        {/* Feature 3: AI Receipt Scanner */}
        <AiReceiptShowcase />

        {/* Feature 4: Algorithmic Debt Simplification */}
        <SettlementShowcase />

        {/* Feature 5: Trip Wrapped & Insights */}
        <TripWrappedShowcase />

        {/* Feature 6: Full Directory */}
        <FeatureDirectorySection onOpenDemo={() => setDemoModalVisible(true)} />

        {/* Call to Action */}
        <FinalCtaBanner onStartTrip={() => router.push('/(auth)/login')} />

        <LandingFooter />
      </ScrollView>

      <FeatureDetailModal
        visible={demoModalVisible}
        featureId="all"
        onClose={() => setDemoModalVisible(false)}
      />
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
    maxWidth: 900,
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
    letterSpacing: 0.2,
  },
  heroHeading: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 18,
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
    maxWidth: 720,
    marginBottom: 32,
  },
  heroCtaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 14,
  },
  primaryBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: radius.pill,
    ...shadow.soft,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 26,
    paddingVertical: 14,
    borderRadius: radius.pill,
  },
  secondaryBtnText: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: '700',
  },
  btnPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
