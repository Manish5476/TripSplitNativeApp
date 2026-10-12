import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { SEOHead } from '../components/seo/SEOHead';
import { LandingNavBar } from '../components/wareku-onboarding/components/LandingNavBar';
import { LandingFooter } from '../components/wareku-onboarding/components/LandingFooter';
import { colors } from '../components/wareku-onboarding/theme/tokens';

export default function NotFoundScreen() {
  return (
    <>
      <SEOHead
        title="Page Not Found | Wakeru"
        description="The page you're looking for doesn't exist. Go back to Wakeru and start splitting expenses with your group."
        path="/404"
        noindex
        nofollow
      />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <LandingNavBar
          onLogin={() => router.push('/(auth)/login' as any)}
          onGetApp={() => router.push('/download')}
        />

        <View style={styles.hero}>
          <Text style={styles.code} aria-hidden>
            404
          </Text>
          <Text style={styles.title}>Page Not Found</Text>
          <Text style={styles.subtitle}>
            The page you&apos;re looking for doesn&apos;t exist or has been
            moved.
          </Text>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="link"
              {...({ href: '/' } as any)}
              onPress={() => router.replace('/')}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.primaryBtnPressed,
              ]}
            >
              <Text style={styles.primaryBtnText}>← Back to Home</Text>
            </Pressable>

            <Pressable
              accessibilityRole="link"
              {...({ href: '/features' } as any)}
              onPress={() => router.push('/features')}
              style={({ pressed }) => [
                styles.secondaryBtn,
                pressed && styles.secondaryBtnPressed,
              ]}
            >
              <Text style={styles.secondaryBtnText}>Explore Features</Text>
            </Pressable>
          </View>

          <View style={styles.linksGrid}>
            <Text style={styles.linksHeading}>Popular pages</Text>
            {(
              [
                { label: 'How Wakeru Works', href: '/how-it-works' },
                { label: 'Expense Splitting', href: '/expense-splitting' },
                { label: 'Group Expenses', href: '/group-expenses' },
                { label: 'Bill Splitting', href: '/bill-splitting' },
                { label: 'Multi-Currency', href: '/multi-currency' },
                { label: 'Settlements', href: '/settlements' },
                { label: 'Pricing', href: '/pricing' },
                { label: 'FAQ', href: '/faq' },
              ] as const
            ).map(({ label, href }) => (
              <Pressable
                key={href}
                accessibilityRole="link"
                {...({ href } as any)}
                onPress={() => router.push(href as any)}
                style={({ pressed }) => [
                  styles.linkItem,
                  pressed && styles.linkItemPressed,
                ]}
              >
                <Text style={styles.linkText}>{label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <LandingFooter />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 80,
    minHeight: 500,
  },
  code: {
    fontSize: 120,
    fontWeight: '900',
    color: colors.brand.primary,
    opacity: 0.12,
    lineHeight: 120,
    letterSpacing: -4,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: -16,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 17,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 440,
    lineHeight: 26,
    marginBottom: 36,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 56,
  },
  primaryBtn: {
    backgroundColor: colors.brand.primary,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
  },
  primaryBtnPressed: {
    opacity: 0.85,
  },
  primaryBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryBtn: {
    borderWidth: 1.5,
    borderColor: colors.brand.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  secondaryBtnPressed: {
    opacity: 0.7,
  },
  secondaryBtnText: {
    color: colors.brand.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  linksHeading: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
    textAlign: 'center',
    width: '100%',
  },
  linksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    maxWidth: 560,
  },
  linkItem: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  linkItemPressed: {
    opacity: 0.7,
  },
  linkText: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '500',
  },
});
