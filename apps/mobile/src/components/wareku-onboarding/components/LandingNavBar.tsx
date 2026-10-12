import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import { TripSplitLogo } from '../icons/LandingIcons';
import AppIcon from '../../common/AppIcon';

interface LandingNavBarProps {
  onLogin: () => void;
  onGetApp: () => void;
  onNavigateSection?: (section: string) => void;
}

export function LandingNavBar({
  onLogin,
  onGetApp,
  onNavigateSection,
}: LandingNavBarProps) {
  const { isDesktop, isTablet, isWide } = useResponsive();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const topInset =
    Platform.OS === 'web'
      ? 0
      : Math.max(
          insets.top,
          Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 0,
        );

  const navLinks = [
    { label: 'Features', key: 'features', path: '/features' },
    { label: 'How it works', key: 'how-it-works', path: '/how-it-works' },
    { label: 'Expenses', key: 'expenses', path: '/expense-splitting' },
    { label: 'Settlements', key: 'settlements', path: '/settlements' },
    { label: 'Pricing', key: 'pricing', path: '/pricing' },
    { label: 'FAQ', key: 'faq', path: '/faq' },
  ];

  const handleLinkPress = (item: (typeof navLinks)[0]) => {
    setMobileMenuOpen(false);
    if (onNavigateSection) {
      onNavigateSection(item.key);
    } else {
      router.push(item.path as any);
    }
  };

  return (
    <View style={[styles.headerOuter, { paddingTop: topInset }]}>
      <View
        style={[
          styles.headerInner,
          (isDesktop || isWide) && styles.headerInnerWide,
        ]}
      >
        {/* Left: Logo */}
        <Pressable
          accessibilityRole="link"
          {...({ href: '/' } as any)}
          onPress={() =>
            onNavigateSection ? onNavigateSection('hero') : router.push('/')
          }
          style={styles.logoWrap}
        >
          <TripSplitLogo size={36} showWordmark />
        </Pressable>

        {/* Center: Desktop Navigation Links */}
        {(isDesktop || isTablet) && (
          <View style={styles.navLinks}>
            {navLinks.map(item => (
              <Pressable
                key={item.key}
                accessibilityRole="link"
                {...({ href: item.path } as any)}
                onPress={() => handleLinkPress(item)}
                style={styles.navLinkItem}
              >
                <Text style={styles.navLinkText}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
        )}

        {/* Right: Auth & CTA Actions */}
        <View style={styles.navActions}>
          <Pressable
            onPress={onLogin}
            style={({ pressed }) => [
              styles.loginBtn,
              pressed && styles.btnPressed,
            ]}
          >
            <Text style={styles.loginBtnText}>Log in</Text>
          </Pressable>

          <Pressable
            onPress={onGetApp}
            style={({ pressed }) => [
              styles.getAppBtn,
              pressed && styles.btnPressed,
            ]}
          >
            <Text style={styles.getAppBtnText}>Get the App</Text>
          </Pressable>

          {/* Mobile Hamburger Menu Toggle */}
          {!isDesktop && !isTablet && (
            <Pressable
              onPress={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={styles.menuToggleBtn}
              accessibilityLabel="Toggle Navigation Menu"
            >
              <AppIcon
                name={mobileMenuOpen ? 'x' : 'menu'}
                size={22}
                color="#0F172A"
              />
            </Pressable>
          )}
        </View>
      </View>

      {/* Mobile Drawer Menu */}
      {!isDesktop && !isTablet && mobileMenuOpen && (
        <View style={styles.mobileDrawer}>
          {navLinks.map(item => (
            <Pressable
              key={item.key}
              onPress={() => handleLinkPress(item)}
              style={styles.mobileNavItem}
            >
              <Text style={styles.mobileNavText}>{item.label}</Text>
              <AppIcon name="chevron-right" size={16} color="#94A3B8" />
            </Pressable>
          ))}
          <View style={styles.mobileActionBox}>
            <Pressable
              onPress={() => {
                setMobileMenuOpen(false);
                onGetApp();
              }}
              style={styles.mobileCtaBtn}
            >
              <Text style={styles.mobileCtaText}>Get TripSplit Free</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  headerOuter: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(15, 23, 42, 0.06)',
    zIndex: 50,
  },
  headerInner: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    height: 72,
  },
  headerInnerWide: {
    paddingHorizontal: 36,
  },
  logoWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  navLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 28,
  },
  navLinkItem: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  navLinkText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    letterSpacing: -0.2,
  },
  navActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  loginBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  loginBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  getAppBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: radius.pill,
    ...shadow.soft,
  },
  getAppBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  menuToggleBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    marginLeft: 4,
  },
  mobileDrawer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  mobileNavItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  mobileNavText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  mobileActionBox: {
    marginTop: 14,
    marginBottom: 8,
  },
  mobileCtaBtn: {
    backgroundColor: '#2563EB',
    paddingVertical: 13,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  mobileCtaText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  btnPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
