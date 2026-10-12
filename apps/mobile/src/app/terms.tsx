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

export default function TermsPage() {
  const scrollRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();
  const { isDesktop } = useResponsive();
  const seo = PUBLIC_ROUTES_SEO.terms;

  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Terms of Service', path: '/terms' },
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
              <Text style={styles.badgeText}>Legal Agreement</Text>
            </View>
            <Text
              accessibilityRole="header"
              {...({ 'aria-level': 1 } as any)}
              style={[styles.heading, isDesktop && styles.headingDesktop]}
            >
              Terms of Service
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
              Welcome to {APP_NAME}. These Terms of Service (&quot;Terms&quot;)
              govern your access to and use of the {APP_NAME} mobile
              applications, website ({SITE_URL}), and related services
              (collectively, the &quot;Service&quot;) provided by {COMPANY_NAME}
              . By accessing or using our Service, you agree to be bound by
              these Terms.
            </Text>

            <View style={styles.sectionBlock}>
              <Text
                accessibilityRole="header"
                {...({ 'aria-level': 2 } as any)}
                style={styles.subheading}
              >
                1. Account Registration & Security
              </Text>
              <Text style={styles.paragraph}>
                You must provide accurate and complete information when
                registering an account. You are solely responsible for
                maintaining the confidentiality of your login credentials and
                for all activities that occur under your account. You must
                notify {APP_NAME} immediately of any unauthorized use or
                security breach.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text
                accessibilityRole="header"
                {...({ 'aria-level': 2 } as any)}
                style={styles.subheading}
              >
                2. Financial Disclaimer & Nature of Service
              </Text>
              <Text style={styles.paragraph}>
                <Text style={styles.bold}>
                  {APP_NAME} is an expense tracking, accounting ledger, and debt
                  coordination tool.
                </Text>{' '}
                {APP_NAME} is not a bank, credit union, depository institution,
                or licensed money transmitter. We do not hold, escrow, custody,
                or transmit fiat funds. Any actual monetary transfers between
                users are executed via third-party payment processors or
                peer-to-peer rails chosen independently by group participants.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text
                accessibilityRole="header"
                {...({ 'aria-level': 2 } as any)}
                style={styles.subheading}
              >
                3. Currency Exchange Rates
              </Text>
              <Text style={styles.paragraph}>
                Foreign exchange rates displayed within the Service are sourced
                from reputable third-party financial data providers for
                informational and comparative budgeting purposes. Rates may
                differ from specific card-issuer or retail bank conversion
                surcharges. {APP_NAME} is not liable for minor foreign exchange
                discrepancies resulting from bank processing delays.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text
                accessibilityRole="header"
                {...({ 'aria-level': 2 } as any)}
                style={styles.subheading}
              >
                4. Acceptable Use
              </Text>
              <Text style={styles.paragraph}>
                You agree not to use the Service to:
              </Text>
              <Text style={styles.bullet}>
                • Violate any applicable federal, state, local, or international
                law or regulation.
              </Text>
              <Text style={styles.bullet}>
                • Submit fraudulent, misleading, or fabricated debt claims
                against group members.
              </Text>
              <Text style={styles.bullet}>
                • Reverse-engineer, decompile, or attempt to extract source code
                from the Service.
              </Text>
              <Text style={styles.bullet}>
                • Introduce viruses, trojans, worms, or other technologically
                malicious materials.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text
                accessibilityRole="header"
                {...({ 'aria-level': 2 } as any)}
                style={styles.subheading}
              >
                5. Pro Subscriptions & Cancellations
              </Text>
              <Text style={styles.paragraph}>
                {APP_NAME} Pro subscriptions are billed on a recurring monthly
                or annual basis via Apple App Store, Google Play Store, or web
                payment processors. You may cancel renewal at any time prior to
                the end of the current billing cycle. Cancellations take effect
                at the conclusion of the paid billing period.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text
                accessibilityRole="header"
                {...({ 'aria-level': 2 } as any)}
                style={styles.subheading}
              >
                6. Limitation of Liability
              </Text>
              <Text style={styles.paragraph}>
                To the maximum extent permitted by law, Wakeru and its
                directors, employees, and partners shall not be liable for any
                indirect, incidental, special, consequential, or punitive
                damages arising out of or relating to your use of the Service or
                disputes between trip participants.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text
                accessibilityRole="header"
                {...({ 'aria-level': 2 } as any)}
                style={styles.subheading}
              >
                7. Contact Information
              </Text>
              <Text style={styles.paragraph}>
                Questions regarding these Terms of Service should be directed to
                legal@tripsplit.app.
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
