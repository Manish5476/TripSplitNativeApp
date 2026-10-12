import React from 'react';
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
import {
  buildBreadcrumbSchema,
  buildSoftwareApplicationSchema,
} from '../utils/seo/schemas';
import { LandingNavBar } from '../components/wareku-onboarding/components/LandingNavBar';
import { LandingFooter } from '../components/wareku-onboarding/components/LandingFooter';
import { AppStoreBadges } from '../components/wareku-onboarding/components/AppStoreBadges';
import { radius } from '../components/wareku-onboarding/theme/tokens';
import { useResponsive } from '../components/wareku-onboarding/theme/useResponsive';
import { useAppRelease } from '../hooks/useAppRelease';

const FEATURES_LIST = [
  'Split expenses equally, by %, shares, or by item — you choose',
  'AI receipt scanner — snap any receipt, split every line',
  '150+ currencies with live interbank FX rates',
  'Offline mode — works on flights and remote areas',
  'Automatic debt simplification — minimum payments',
  'Settle via UPI, PayPal, or bank transfer',
  'Trip Wrapped — beautiful trip summary at the end',
  '100% free — no credit card required',
];

export default function DownloadPage() {
  const insets = useSafeAreaInsets();
  const { isDesktop, isWide } = useResponsive();
  const seo = PUBLIC_ROUTES_SEO.download;
  const { downloadUrl, version, displayLabel } = useAppRelease('android');

  const schemas = [
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Download', path: '/download' },
    ]),
    buildSoftwareApplicationSchema(),
  ];

  const openPlayStore = () => {
    if (downloadUrl) {
      handleDownloadApk();
    } else {
      Linking.openURL(
        'https://play.google.com/store/apps/details?id=com.wakeru.tripsplit',
      );
    }
  };

  const openAppStore = () => {
    Linking.openURL('https://apps.apple.com/app/wakeru/id0000000000');
  };

  const handleDownloadApk = () => {
    if (downloadUrl) {
      if (Platform.OS === 'web') {
        window.open(downloadUrl, '_blank');
      } else {
        Linking.openURL(downloadUrl).catch(() => {});
      }
    }
  };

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
        onGetApp={() => openPlayStore()}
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
              <Text style={styles.badgeText}>Free Download</Text>
            </View>
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 1 } as any)}
              style={[
                styles.heroHeading,
                isDesktop && styles.heroHeadingDesktop,
              ]}
            >
              Get TripSplit Free on{'\n'}
              <Text style={styles.heroHeadingAccent}>Android & Web</Text>
            </Text>
            <Text style={styles.heroSubheading}>
              Download the official TripSplit travel expense splitting app.
              Split group costs, track multi-currency expenses across 150+
              foreign currencies, scan receipts with AI, and settle debts
              without the math stress — completely free.
            </Text>

            <View style={styles.badgesWrap}>
              <Pressable
                onPress={handleDownloadApk}
                style={({ pressed }) => [
                  {
                    backgroundColor: '#2563EB',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10,
                    paddingHorizontal: 28,
                    paddingVertical: 14,
                    borderRadius: radius.pill,
                  },
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text
                  style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '700' }}
                >
                  {displayLabel || `Download TripSplit APK (v${version})`}
                </Text>
              </Pressable>
            </View>

            <Text style={styles.webNote}>
              Also available on the web as a PWA at{' '}
              <Text style={styles.webLink} onPress={() => router.push('/')}>
                tripsplit.app
              </Text>
            </Text>
          </View>
        </View>

        {/* Features */}
        <View style={styles.featuresSection}>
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
              Everything You Get, Free
            </Text>
            <View style={styles.featuresList}>
              {FEATURES_LIST.map((feat, idx) => (
                <View key={idx} style={styles.featureItem}>
                  <Text style={styles.featureCheck}>✓</Text>
                  <Text style={styles.featureText}>{feat}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Platform cards */}
        <View style={styles.platformSection}>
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
              Available On Every Platform
            </Text>
            <View
              style={[
                styles.platformGrid,
                isDesktop && styles.platformGridDesktop,
              ]}
            >
              <Pressable
                onPress={openPlayStore}
                style={({ pressed }) => [
                  styles.platformCard,
                  pressed && styles.cardPressed,
                ]}
              >
                <Text style={styles.platformIcon}>🤖</Text>
                <Text style={styles.platformName}>Android</Text>
                <Text style={styles.platformStore}>Google Play Store</Text>
                <Text style={styles.platformPackage}>com.wakeru.tripsplit</Text>
              </Pressable>
              <Pressable
                onPress={openAppStore}
                style={({ pressed }) => [
                  styles.platformCard,
                  pressed && styles.cardPressed,
                ]}
              >
                <Text style={styles.platformIcon}>🍎</Text>
                <Text style={styles.platformName}>iOS</Text>
                <Text style={styles.platformStore}>Apple App Store</Text>
                <Text style={styles.platformPackage}>iPhone & iPad</Text>
              </Pressable>
              <View style={styles.platformCard}>
                <Text style={styles.platformIcon}>🌐</Text>
                <Text style={styles.platformName}>Web</Text>
                <Text style={styles.platformStore}>Any Browser</Text>
                <Text style={styles.platformPackage}>www.wakeru.net</Text>
              </View>
            </View>
          </View>
        </View>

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
    paddingVertical: 80,
    paddingHorizontal: 24,
  },
  heroInner: { maxWidth: 720, alignSelf: 'center', alignItems: 'center' },
  heroInnerDesktop: { alignItems: 'center' },
  badge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginBottom: 20,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669',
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
  heroHeadingDesktop: { fontSize: 52, lineHeight: 60 },
  heroHeadingAccent: { color: '#2563EB' },
  heroSubheading: {
    fontSize: 17,
    color: '#64748B',
    lineHeight: 27,
    textAlign: 'center',
    maxWidth: 560,
    marginBottom: 32,
  },
  badgesWrap: { marginBottom: 20 },
  webNote: { fontSize: 13, color: '#94A3B8', textAlign: 'center' },
  webLink: { color: '#2563EB', fontWeight: '600' },
  featuresSection: { paddingVertical: 64, paddingHorizontal: 24 },
  platformSection: {
    backgroundColor: '#F8FAFC',
    paddingVertical: 64,
    paddingHorizontal: 24,
  },
  sectionInner: { maxWidth: 800, alignSelf: 'center', width: '100%' },
  sectionInnerWide: { maxWidth: 1040 },
  sectionHeading: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 28,
  },
  sectionHeadingDesktop: { fontSize: 36 },
  featuresList: { gap: 12 },
  featureItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  featureCheck: {
    fontSize: 16,
    color: '#10B981',
    fontWeight: '700',
    marginTop: 2,
  },
  featureText: { fontSize: 16, color: '#334155', lineHeight: 24, flex: 1 },
  platformGrid: { flexDirection: 'column', gap: 16 },
  platformGridDesktop: { flexDirection: 'row' },
  platformCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardPressed: { opacity: 0.85 },
  platformIcon: { fontSize: 36, marginBottom: 12 },
  platformName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  platformStore: { fontSize: 14, color: '#64748B', marginBottom: 4 },
  platformPackage: { fontSize: 12, color: '#94A3B8', fontFamily: 'monospace' },
});
