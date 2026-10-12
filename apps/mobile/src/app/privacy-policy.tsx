import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SEOHead } from '../components/seo/SEOHead';
import { PUBLIC_ROUTES_SEO } from '../utils/seo/seo.config';
import { buildBreadcrumbSchema } from '../utils/seo/schemas';
import { LandingNavBar } from '../components/wareku-onboarding/components/LandingNavBar';
import { LandingFooter } from '../components/wareku-onboarding/components/LandingFooter';
import { radius } from '../components/wareku-onboarding/theme/tokens';
import { useResponsive } from '../components/wareku-onboarding/theme/useResponsive';
import {
  APP_NAME,
  COMPANY_NAME,
  SUPPORT_EMAIL,
  SITE_URL,
} from '../config/branding';

export default function PrivacyPolicyPage() {
  const scrollRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();
  const { isDesktop } = useResponsive();
  const seo = PUBLIC_ROUTES_SEO.privacyPolicy;

  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Privacy Policy', path: '/privacy-policy' },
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
        {/* Header */}
        <View style={styles.headerSection}>
          <View style={styles.headerInner}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Legal & Trust</Text>
            </View>
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 1 } as any)}
              style={[styles.heading, isDesktop && styles.headingDesktop]}
            >
              Privacy Policy
            </Text>
            <Text style={styles.lastUpdated}>
              Effective Date: September 17, 2026
            </Text>
          </View>
        </View>

        {/* Content Body */}
        <View style={styles.bodySection}>
          <View style={styles.bodyInner}>
            <Text style={styles.introParagraph}>
              At {APP_NAME} (&quot;{APP_NAME}&quot;, &quot;we&quot;,
              &quot;us&quot;, or &quot;our&quot;), operated by {COMPANY_NAME},
              we respect your privacy and are committed to protecting the
              personal and financial data you share with us. This Privacy Policy
              outlines how we collect, use, disclose, and safeguard your
              information across our mobile applications (iOS and Android) and
              website ({SITE_URL}).
            </Text>

            <View style={styles.sectionBlock}>
              <Text
                accessibilityRole="header"
                {...({ 'aria-level': 2 } as any)}
                style={styles.subheading}
              >
                1. Information We Collect
              </Text>
              <Text style={styles.paragraph}>
                We collect information necessary to provide seamless group
                travel expense tracking, AI receipt itemization, and debt
                simplification:
              </Text>
              <Text style={styles.bullet}>
                • <Text style={styles.bold}>Account Information:</Text> Your
                name, email address, profile avatar, and authentication
                identifiers when registering via email or Google Sign-In.
              </Text>
              <Text style={styles.bullet}>
                • <Text style={styles.bold}>Trip & Expense Data:</Text> Trip
                titles, dates, destinations, expense descriptions, currencies,
                amounts, payer assignments, and split ratios.
              </Text>
              <Text style={styles.bullet}>
                • <Text style={styles.bold}>Receipt Images:</Text> Photographs
                of receipts you explicitly capture or upload to utilize our
                on-device / optical character recognition (OCR) itemizer.
              </Text>
              <Text style={styles.bullet}>
                • <Text style={styles.bold}>Device & Usage Telemetry:</Text>{' '}
                Operating system version, app version, IP address, and crash
                diagnostics to maintain system reliability.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text
                accessibilityRole="header"
                {...({ 'aria-level': 2 } as any)}
                style={styles.subheading}
              >
                2. How We Use Your Information
              </Text>
              <Text style={styles.bullet}>
                • To calculate net group balances and optimize debt transfers
                using our graph-reduction simplification algorithm.
              </Text>
              <Text style={styles.bullet}>
                • To convert foreign currencies in real time using current
                foreign exchange market rates.
              </Text>
              <Text style={styles.bullet}>
                • To synchronize pending offline expenses whenever network
                connectivity is restored.
              </Text>
              <Text style={styles.bullet}>
                • To generate end-of-trip summary analytics (&quot;Trip
                Wrapped&quot;) exclusively for members of that trip.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text
                accessibilityRole="header"
                {...({ 'aria-level': 2 } as any)}
                style={styles.subheading}
              >
                3. Device Permissions & Biometrics
              </Text>
              <Text style={styles.paragraph}>
                {APP_NAME} requests optional device permissions strictly to
                enable user-requested features:
              </Text>
              <Text style={styles.bullet}>
                • <Text style={styles.bold}>Camera & Photos:</Text> To
                photograph and attach receipts to expenses. Photos are processed
                exclusively for expense itemization.
              </Text>
              <Text style={styles.bullet}>
                • <Text style={styles.bold}>Biometric Authentication:</Text> If
                enabled, Face ID or Fingerprint data is handled entirely by your
                operating system’s secure enclave. {APP_NAME} never has access
                to or stores your biometric template.
              </Text>
              <Text style={styles.bullet}>
                • <Text style={styles.bold}>Notifications:</Text> To alert you
                when a companion logs an expense, requests to join your trip, or
                confirms a debt payment.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text
                accessibilityRole="header"
                {...({ 'aria-level': 2 } as any)}
                style={styles.subheading}
              >
                4. Third-Party Services & Advertising (Google AdMob)
              </Text>
              <Text style={styles.paragraph}>
                To keep our core bill-splitting features completely free,{' '}
                {APP_NAME} displays advertisements powered by Google AdMob.
                Google AdMob may collect and process device identifiers (such as
                Android Advertising ID or IDFA), IP address, and general
                location to serve relevant, contextual, or personalized ads.
                Users can manage or reset their advertising identifiers directly
                in device settings or opt out of personalized tracking via
                consent controls.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text
                accessibilityRole="header"
                {...({ 'aria-level': 2 } as any)}
                style={styles.subheading}
              >
                5. Travel Booking & Affiliate Disclosure (Travelpayouts)
              </Text>
              <Text style={styles.paragraph}>
                {APP_NAME} may display links to partner travel services, flight
                aggregators, and hotel booking providers (via Travelpayouts
                affiliate network). When you click an affiliate link and make a
                reservation, we may earn an affiliate commission at no extra
                cost to you. These third-party services operate under their own
                independent privacy terms and cookie policies.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text
                accessibilityRole="header"
                {...({ 'aria-level': 2 } as any)}
                style={styles.subheading}
              >
                6. Data Security & Storage
              </Text>
              <Text style={styles.paragraph}>
                All communication between your device and our servers is
                encrypted using Transport Layer Security (TLS 1.3). Database
                storage utilizes encryption at rest (AES-256), and sensitive
                auth tokens are stored using device-level SecureStore /
                Keychain.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text
                accessibilityRole="header"
                {...({ 'aria-level': 2 } as any)}
                style={styles.subheading}
              >
                7. Data Retention & Account Deletion (Google Play Compliance)
              </Text>
              <Text style={styles.paragraph}>
                You retain complete ownership over your data. You may export
                your trip records to CSV or Excel at any time.
              </Text>
              <Text style={styles.paragraph}>
                To request permanent deletion of your account and all associated
                personal data:
              </Text>
              <Text style={styles.bullet}>
                • <Text style={styles.bold}>In-App:</Text> Navigate to Profile
                &gt; Settings &gt; Security &gt; Delete Account.
              </Text>
              <Text style={styles.bullet}>
                • <Text style={styles.bold}>Online Request:</Text> Submit an
                account deletion request via email to{' '}
                <Text style={styles.bold}>{SUPPORT_EMAIL}</Text> with the
                subject &quot;Account Deletion Request&quot;.
              </Text>
              <Text style={styles.paragraph}>
                Upon verification, all personal identifiers, trip participant
                associations, and uploaded receipts are permanently purged
                within 30 days.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text
                accessibilityRole="header"
                {...({ 'aria-level': 2 } as any)}
                style={styles.subheading}
              >
                8. Contact Us
              </Text>
              <Text style={styles.paragraph}>
                If you have questions regarding this Privacy Policy or data
                protection practices, please contact our privacy compliance team
                at <Text style={styles.bold}>{SUPPORT_EMAIL}</Text>.
              </Text>
            </View>
          </View>
        </View>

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
  headerSection: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 56,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  headerInner: {
    maxWidth: 800,
    width: '100%',
    alignItems: 'center',
    textAlign: 'center',
  },
  badge: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: radius.pill,
    marginBottom: 16,
  },
  badgeText: {
    color: '#2563EB',
    fontSize: 12,
    fontWeight: '700',
  },
  heading: {
    fontSize: 32,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
  },
  headingDesktop: {
    fontSize: 44,
  },
  lastUpdated: {
    fontSize: 14,
    color: '#64748B',
  },
  bodySection: {
    width: '100%',
    paddingVertical: 48,
    paddingHorizontal: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  bodyInner: {
    maxWidth: 800,
    width: '100%',
  },
  introParagraph: {
    fontSize: 16,
    lineHeight: 26,
    color: '#334155',
    marginBottom: 32,
  },
  sectionBlock: {
    marginBottom: 32,
  },
  subheading: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 24,
    color: '#475569',
    marginBottom: 12,
  },
  bullet: {
    fontSize: 15,
    lineHeight: 24,
    color: '#475569',
    marginBottom: 8,
    paddingLeft: 8,
  },
  bold: {
    fontWeight: '700',
    color: '#0F172A',
  },
});
