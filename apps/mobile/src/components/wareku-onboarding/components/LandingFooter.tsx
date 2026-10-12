import React from 'react';
import { View, Text, StyleSheet, Pressable, Linking } from 'react-native';
import { router } from 'expo-router';
import { colors, radius } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import { TripSplitLogo } from '../icons/LandingIcons';
import {
  COMPANY_NAME,
  APP_TAGLINE,
  SUPPORT_EMAIL,
} from '../../../config/branding';

interface LandingFooterProps {
  onNavigateSection?: (section: string) => void;
}

export function LandingFooter({ onNavigateSection }: LandingFooterProps) {
  const { isDesktop, isTablet, isWide } = useResponsive();
  const isRow = isDesktop || isTablet || isWide;

  return (
    <View style={styles.footerOuter}>
      <View style={styles.footerInner}>
        {/* Top Row: Logo & Links */}
        <View style={[styles.topRow, isRow && styles.topRowDesktop]}>
          <View style={styles.brandCol}>
            <TripSplitLogo size={34} showWordmark />
            <Text style={styles.brandSubtitle}>
              Intelligent group expense OS engineered for trips, friends, and
              expeditions worldwide.
            </Text>
          </View>

          <View style={styles.linksRow}>
            <Pressable
              accessibilityRole="link"
              {...({ href: '/about' } as any)}
              onPress={() => router.push('/about')}
              style={styles.linkItem}
            >
              <Text style={styles.linkText}>About</Text>
            </Pressable>
            <Pressable
              accessibilityRole="link"
              {...({ href: '/features' } as any)}
              onPress={() =>
                onNavigateSection
                  ? onNavigateSection('features')
                  : router.push('/features')
              }
              style={styles.linkItem}
            >
              <Text style={styles.linkText}>Features</Text>
            </Pressable>
            <Pressable
              accessibilityRole="link"
              {...({ href: '/how-it-works' } as any)}
              onPress={() =>
                onNavigateSection
                  ? onNavigateSection('how-it-works')
                  : router.push('/how-it-works')
              }
              style={styles.linkItem}
            >
              <Text style={styles.linkText}>How It Works</Text>
            </Pressable>
            <Pressable
              accessibilityRole="link"
              {...({ href: '/expense-splitting' } as any)}
              onPress={() =>
                onNavigateSection
                  ? onNavigateSection('groups')
                  : router.push('/expense-splitting')
              }
              style={styles.linkItem}
            >
              <Text style={styles.linkText}>Expense Splitting</Text>
            </Pressable>
            <Pressable
              accessibilityRole="link"
              {...({ href: '/trip-expenses' } as any)}
              onPress={() => router.push('/trip-expenses')}
              style={styles.linkItem}
            >
              <Text style={styles.linkText}>Trip Expenses</Text>
            </Pressable>
            <Pressable
              accessibilityRole="link"
              {...({ href: '/pricing' } as any)}
              onPress={() =>
                onNavigateSection
                  ? onNavigateSection('pricing')
                  : router.push('/pricing')
              }
              style={styles.linkItem}
            >
              <Text style={styles.linkText}>Pricing</Text>
            </Pressable>
            <Pressable
              accessibilityRole="link"
              {...({ href: '/faq' } as any)}
              onPress={() => router.push('/faq')}
              style={styles.linkItem}
            >
              <Text style={styles.linkText}>FAQ</Text>
            </Pressable>
            <Pressable
              accessibilityRole="link"
              {...({ href: '/download' } as any)}
              onPress={() => router.push('/download')}
              style={styles.linkItem}
            >
              <Text style={styles.linkText}>Download</Text>
            </Pressable>
            <Pressable
              accessibilityRole="link"
              {...({ href: '/privacy-policy' } as any)}
              onPress={() => router.push('/privacy-policy')}
              style={styles.linkItem}
            >
              <Text style={styles.linkText}>Privacy</Text>
            </Pressable>
            <Pressable
              accessibilityRole="link"
              {...({ href: '/terms' } as any)}
              onPress={() => router.push('/terms')}
              style={styles.linkItem}
            >
              <Text style={styles.linkText}>Terms</Text>
            </Pressable>
            <Pressable
              accessibilityRole="link"
              onPress={() => {
                Linking.openURL(
                  `mailto:${SUPPORT_EMAIL}?subject=TripSplit%20Support`,
                ).catch(() => {});
              }}
              style={styles.linkItem}
            >
              <Text
                style={[
                  styles.linkText,
                  { color: '#2563EB', fontWeight: '700' },
                ]}
              >
                Support
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Bottom Row: Copyright */}
        <View style={styles.bottomRow}>
          <Text style={styles.copyrightText}>
            © {new Date().getFullYear()} {COMPANY_NAME}. All rights reserved.
          </Text>
          <View style={styles.bottomRightWrap}>
            <Text style={styles.taglineText}>{APP_TAGLINE}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footerOuter: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingVertical: 48,
  },
  footerInner: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 24,
  },
  topRow: {
    flexDirection: 'column',
    gap: 28,
  },
  topRowDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  brandCol: {
    maxWidth: 340,
    gap: 12,
  },
  brandSubtitle: {
    fontSize: 13,
    lineHeight: 20,
    color: '#64748B',
    fontWeight: '500',
  },
  linksRow: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  linkItem: {
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 28,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  bottomRightWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  copyrightText: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
  },
  taglineText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
});
