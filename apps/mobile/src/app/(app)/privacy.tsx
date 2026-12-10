// app/(app)/settings/privacy.tsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  useWindowDimensions,
  Pressable,
  Switch,
} from 'react-native';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme } from '../../providers/ThemeProvider';
import { useAuthStore } from '../../stores/auth.store';
import { usersApi, type IUserConsentState } from '../../services/api/users.api';
import { Share } from 'react-native';
import {
  biometricAuth,
  BIOMETRIC_TIMEOUT_OPTIONS,
  type BiometricCapabilities,
  type BiometricSecurityReason,
} from '../../services/biometrics/biometricAuth';
import { SecureStorage } from '../../core/storage';
import { Button } from '../../components/ui/Button';
import { appAlert } from '../../utils/dialog';
import { showToast } from '../../utils/toast';
import { GlobalBackground } from '../../components/ui/GlobalBackground';
import { GlassCard } from '../../components/ui/GlassCard';
import { Avatar } from '../../components/ui/Avatar';
import AppIcon from '../../components/common/AppIcon';
import GlobalLoader from '../../components/common/GlobalLoader';
import { haptics } from '../../utils/haptics';
import type { Theme } from '../../theme';

// ─── Setting Toggle Row ──────────────────────────────────────
function SettingToggle({
  icon,
  title,
  description,
  value,
  onToggle,
  disabled,
}: {
  icon: string;
  title: string;
  description: string;
  value: boolean;
  onToggle: (value: boolean) => void;
  disabled?: boolean;
}) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={[styles.settingRow, disabled && { opacity: 0.5 }]}>
      <View style={styles.settingLeft}>
        <View
          style={[
            styles.settingIconAura,
            { backgroundColor: `${theme.colors.primary}12` },
          ]}
        >
          <AppIcon name={icon as any} size={16} color={theme.colors.primary} />
        </View>
        <View style={styles.settingInfo}>
          <Text
            style={[styles.settingTitle, { color: theme.colors.textPrimary }]}
          >
            {title}
          </Text>
          <Text
            style={[styles.settingDesc, { color: theme.colors.textSecondary }]}
          >
            {description}
          </Text>
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        disabled={disabled}
        trackColor={{
          false: theme.colors.borderStrong,
          true: theme.colors.accent,
        }}
        thumbColor="#FFFFFF"
        ios_backgroundColor={theme.colors.borderStrong}
      />
    </View>
  );
}

// ─── Setting Button Row ──────────────────────────────────────
function SettingButton({
  icon,
  title,
  description,
  onPress,
  rightText,
  danger,
  disabled,
}: {
  icon: string;
  title: string;
  description?: string;
  onPress: () => void;
  rightText?: string;
  danger?: boolean;
  disabled?: boolean;
}) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <Pressable
      onPress={() => {
        if (!disabled) {
          haptics.light();
          onPress();
        }
      }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.settingRow,
        disabled && { opacity: 0.6 },
        pressed &&
          !disabled && {
            opacity: 0.75,
            backgroundColor: theme.colors.background,
          },
      ]}
    >
      <View style={styles.settingLeft}>
        <View
          style={[
            styles.settingIconAura,
            {
              backgroundColor: danger
                ? 'rgba(239,68,68,0.12)'
                : `${theme.colors.primary}12`,
            },
          ]}
        >
          <AppIcon
            name={icon as any}
            size={16}
            color={danger ? '#EF4444' : theme.colors.primary}
          />
        </View>
        <View style={styles.settingInfo}>
          <Text
            style={[
              styles.settingTitle,
              { color: danger ? '#EF4444' : theme.colors.textPrimary },
            ]}
          >
            {title}
          </Text>
          {description && (
            <Text
              style={[
                styles.settingDesc,
                { color: theme.colors.textSecondary },
              ]}
            >
              {description}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.settingRight}>
        {rightText && (
          <Text
            style={[styles.rightText, { color: theme.colors.textTertiary }]}
          >
            {rightText}
          </Text>
        )}
        {!disabled && (
          <AppIcon
            name="chevron-right"
            size={15}
            color={theme.colors.textTertiary}
          />
        )}
      </View>
    </Pressable>
  );
}

// ─── Main Screen Component ───────────────────────────────────
export default function PrivacyScreen() {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { user, refreshProfile } = useAuthStore();

  const isDesktop = width >= 860;
  const hasPassword = Boolean(user?.hasPassword);

  const [biometricEnabled, setBiometricEnabled] = useState(
    biometricAuth.isEnabled(),
  );
  const [capabilities, setCapabilities] = useState<BiometricCapabilities>({
    available: false,
    biometryType: null,
    label: 'Biometrics',
    supportedTypes: [],
    passcodeAvailable: false,
    canCheckAuthentication: false,
  });
  const [lockTimeoutMs, setLockTimeoutMs] = useState(
    biometricAuth.getLockTimeoutMs(),
  );
  const [consent, setConsent] = useState<IUserConsentState>({
    essential: true,
    location: false,
    camera: false,
    contacts: false,
    marketing: false,
    analytics: false,
    hasRecordedDecision: false,
    source: 'default',
    updatedAt: null,
  });
  const [consentSaving, setConsentSaving] = useState(false);
  const [exportingData, setExportingData] = useState(false);
  const [reaskReason, setReaskReason] = useState<
    BiometricSecurityReason | undefined
  >(biometricAuth.getReaskReason());
  const [biometricMessage, setBiometricMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const syncBiometricState = useCallback(async () => {
    const caps = await biometricAuth.getCapabilities();
    setCapabilities(caps);
    setBiometricEnabled(biometricAuth.isEnabled());
    setLockTimeoutMs(biometricAuth.getLockTimeoutMs());
    setReaskReason(biometricAuth.getReaskReason());
  }, []);

  useFocusEffect(
    useCallback(() => {
      void syncBiometricState();
      void refreshProfile();
      usersApi
        .getConsent()
        .then(res => {
          if (res?.data?.consent) setConsent(res.data.consent);
        })
        .catch(() => {});
    }, [refreshProfile, syncBiometricState]),
  );

  const handleToggleConsent = async (
    key: 'location' | 'camera' | 'contacts' | 'marketing' | 'analytics',
    val: boolean,
  ) => {
    const prev = consent;
    setConsent(c => ({ ...c, [key]: val }));
    setConsentSaving(true);
    try {
      const res = await usersApi.updateConsent({
        [key]: val,
        source: 'settings',
      });
      if (res?.data?.consent) setConsent(res.data.consent);
      showToast.success('Privacy preference saved');
    } catch {
      setConsent(prev);
      appAlert('Save Failed', 'Could not update consent preference.');
    } finally {
      setConsentSaving(false);
    }
  };

  const handleExportMyData = async () => {
    setExportingData(true);
    try {
      const res = await usersApi.exportMyData();
      const jsonStr = JSON.stringify(
        res?.data?.archive || res?.data || {},
        null,
        2,
      );
      await Share.share({
        title: 'My Wakeru Personal Data Export',
        message: jsonStr.slice(0, 8000),
      });
    } catch {
      appAlert(
        'Export Failed',
        'Unable to prepare your personal data export right now.',
      );
    } finally {
      setExportingData(false);
    }
  };

  useEffect(() => {
    void syncBiometricState();
  }, [syncBiometricState]);

  const handleBiometricToggle = async (value: boolean) => {
    setBiometricMessage(null);
    if (value) {
      setIsLoading(true);
      try {
        const tokens = await SecureStorage.getTokens();
        const result = await biometricAuth.enableWithSession(
          tokens?.accessToken
            ? {
                accessToken: tokens.accessToken,
                refreshToken: tokens.refreshToken,
                userId: user?._id || user?.firebaseUid,
              }
            : undefined,
        );
        if (result.success) {
          setBiometricEnabled(true);
          setReaskReason(undefined);
          showToast.success(
            `${capabilities.label} Enabled`,
            'TripSplit will lock automatically when you leave the app.',
          );
        } else {
          setBiometricEnabled(false);
          setBiometricMessage(result.message || 'Could not enable biometrics.');
          showToast.warning(
            'Biometric Setup Incomplete',
            result.message || 'Please try again.',
          );
        }
      } finally {
        setIsLoading(false);
      }
    } else {
      await biometricAuth.disableForSecurityChange('logout');
      setBiometricEnabled(false);
      showToast.info(
        `${capabilities.label} Disabled`,
        'Biometric app lock has been turned off.',
      );
    }
  };

  const handleSelectTimeout = (timeoutMs: number) => {
    haptics.light();
    biometricAuth.setLockTimeoutMs(timeoutMs);
    setLockTimeoutMs(timeoutMs);
  };

  const handleClearCache = useCallback(async () => {
    haptics.medium();
    try {
      const { storage } = await import('../../utils/storage');
      const { queryClient } = await import('../../providers/QueryProvider');
      await storage.clearCachedData();
      queryClient.clear();
      appAlert(
        'Local Cache Cleared',
        'Your local cache has been reset. Fresh telemetry and trip data will load as you use the app.',
      );
    } catch {
      appAlert('Notice', 'Could not clear cache. Please try again.');
    }
  }, []);

  return (
    <View style={styles.root}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <GlobalBackground />
      </View>

      {/* Sticky Top Header */}
      <View
        style={[
          styles.headerBar,
          { paddingTop: Platform.OS === 'web' ? 20 : insets.top + 10 },
        ]}
      >
        <View
          style={[styles.headerInner, isDesktop && styles.desktopHeaderInner]}
        >
          <View style={styles.headerLeft}>
            <Pressable
              onPress={() => {
                haptics.light();
                router.back();
              }}
              style={({ pressed }) => [
                styles.headerBtn,
                { backgroundColor: theme.colors.surface },
                pressed && { opacity: 0.7 },
              ]}
              hitSlop={8}
            >
              <AppIcon
                name="arrow-left"
                size={18}
                color={theme.colors.textPrimary}
              />
            </Pressable>

            <View>
              <Text
                style={[
                  styles.headerTitle,
                  { color: theme.colors.textPrimary },
                ]}
              >
                Privacy & Security
              </Text>
              <Text
                style={[styles.headerSub, { color: theme.colors.textTertiary }]}
              >
                Biometric authorization & account protection
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Main Content Body */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          isDesktop && styles.desktopScrollContent,
          { paddingBottom: insets.bottom + 80 },
        ]}
      >
        <View style={styles.mainWrapper}>
          {/* Top Account Identity Hero Card */}
          <GlassCard
            intensity={theme.isDark ? 24 : 36}
            style={styles.heroAccountCard}
          >
            <LinearGradient
              colors={
                theme.isDark
                  ? [
                      'rgba(15, 23, 42, 0.40)',
                      'rgba(30, 27, 75, 0.35)',
                      'rgba(30, 41, 59, 0.40)',
                    ]
                  : [
                      'rgba(255, 255, 255, 0.75)',
                      'rgba(241, 245, 249, 0.65)',
                      'rgba(255, 255, 255, 0.80)',
                    ]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.heroTopRow}>
              <Avatar
                url={user?.photoURL}
                fallback={user?.displayName?.charAt(0)?.toUpperCase() || 'U'}
                size="lg"
                ringColor="#38BDF8"
              />

              <View style={styles.heroInfo}>
                <View style={styles.heroNameRow}>
                  <Text
                    style={[
                      styles.heroNameText,
                      {
                        color: theme.isDark
                          ? '#FFFFFF'
                          : theme.colors.textPrimary,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {user?.displayName || 'Traveler'}
                  </Text>
                  <View style={styles.activeBadge}>
                    <View style={styles.activeDot} />
                    <Text style={styles.activeBadgeText}>ACTIVE SESSION</Text>
                  </View>
                </View>
                <Text
                  style={[
                    styles.heroEmailText,
                    {
                      color: theme.isDark
                        ? 'rgba(255,255,255,0.7)'
                        : theme.colors.textSecondary,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {user?.email || 'No email registered'}
                </Text>
              </View>
            </View>
          </GlassCard>

          {/* ── 2-COLUMN BENTO SETTINGS GRID ── */}
          <View style={[styles.bentoGrid, !isDesktop && styles.stackLayout]}>
            {/* ── LEFT COLUMN: AUTHENTICATION & SECURITY ── */}
            <View style={styles.bentoColumn}>
              <Text
                style={[
                  styles.sectionHeading,
                  { color: theme.colors.textTertiary },
                ]}
              >
                AUTHENTICATION & ACCESS
              </Text>

              <GlassCard
                style={styles.bentoCardPanel}
                intensity={theme.isDark ? 18 : 30}
              >
                {reaskReason && capabilities.available && !biometricEnabled ? (
                  <View
                    style={[
                      styles.biometricNoticeBox,
                      {
                        backgroundColor: theme.colors.surfaceElevated,
                        borderColor: theme.colors.accent,
                      },
                    ]}
                    testID="privacy-biometric-reask-banner"
                  >
                    <View style={styles.biometricNoticeTextWrap}>
                      <Text
                        style={[
                          styles.biometricNoticeTitle,
                          { color: theme.colors.textPrimary },
                        ]}
                      >
                        Re-enable {capabilities.label}?
                      </Text>
                      <Text
                        style={[
                          styles.biometricNoticeDesc,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        {reaskReason === 'password_changed'
                          ? 'Biometric unlock was turned off because your password changed.'
                          : reaskReason === 'two_factor_changed'
                            ? 'Biometric unlock was turned off because 2FA settings changed.'
                            : 'Biometrics changed on this device. Re-verify to turn unlock back on.'}
                      </Text>
                    </View>
                    <Button
                      title="Re-enable"
                      size="sm"
                      onPress={() => void handleBiometricToggle(true)}
                      disabled={isLoading}
                      testID="privacy-biometric-reenable-btn"
                    />
                  </View>
                ) : null}

                {capabilities.available ? (
                  <>
                    <SettingToggle
                      icon="shield-check"
                      title={`${capabilities.label} App Lock`}
                      description={`Protect app launch and resume using ${capabilities.label}`}
                      value={biometricEnabled}
                      onToggle={val => void handleBiometricToggle(val)}
                      disabled={isLoading}
                    />
                    {biometricMessage ? (
                      <View style={styles.biometricInlineMessage}>
                        <Text
                          style={[
                            styles.biometricInlineText,
                            { color: theme.colors.negative },
                          ]}
                          testID="privacy-biometric-error"
                        >
                          {biometricMessage}
                        </Text>
                      </View>
                    ) : null}
                    {biometricEnabled ? (
                      <View
                        style={[
                          styles.timeoutSection,
                          { borderBottomColor: theme.colors.border },
                        ]}
                        testID="privacy-biometric-timeout-section"
                      >
                        <Text
                          style={[
                            styles.timeoutLabel,
                            { color: theme.colors.textSecondary },
                          ]}
                        >
                          Auto-lock when leaving app
                        </Text>
                        <View style={styles.timeoutChipsRow}>
                          {BIOMETRIC_TIMEOUT_OPTIONS.map(opt => {
                            const selected = lockTimeoutMs === opt.valueMs;
                            return (
                              <Pressable
                                key={opt.id}
                                onPress={() => handleSelectTimeout(opt.valueMs)}
                                style={[
                                  styles.timeoutChip,
                                  {
                                    backgroundColor: selected
                                      ? theme.colors.accent
                                      : theme.colors.surfaceElevated,
                                    borderColor: selected
                                      ? theme.colors.accent
                                      : theme.colors.border,
                                  },
                                ]}
                                testID={`privacy-timeout-${opt.id}`}
                              >
                                <Text
                                  style={[
                                    styles.timeoutChipText,
                                    {
                                      color: selected
                                        ? theme.colors.accentOn
                                        : theme.colors.textPrimary,
                                    },
                                  ]}
                                >
                                  {opt.label}
                                </Text>
                              </Pressable>
                            );
                          })}
                        </View>
                      </View>
                    ) : null}
                  </>
                ) : (
                  <View
                    style={[
                      styles.settingRow,
                      { borderBottomColor: theme.colors.border },
                    ]}
                    testID="privacy-biometric-not-enrolled"
                  >
                    <View style={styles.settingLeft}>
                      <View
                        style={[
                          styles.settingIconAura,
                          { backgroundColor: theme.colors.surfaceElevated },
                        ]}
                      >
                        <AppIcon
                          name="shield"
                          size={16}
                          color={theme.colors.textTertiary}
                        />
                      </View>
                      <View style={styles.settingInfo}>
                        <Text
                          style={[
                            styles.settingTitle,
                            { color: theme.colors.textPrimary },
                          ]}
                        >
                          Biometric App Lock
                        </Text>
                        <Text
                          style={[
                            styles.settingDesc,
                            { color: theme.colors.textSecondary },
                          ]}
                        >
                          No Face ID or fingerprint is enrolled on this device.
                        </Text>
                      </View>
                    </View>
                    <Button
                      title="Settings"
                      variant="secondary"
                      size="sm"
                      onPress={() =>
                        void biometricAuth.openDeviceSecuritySettings()
                      }
                      testID="privacy-biometric-settings-btn"
                    />
                  </View>
                )}

                <SettingButton
                  icon="key"
                  title={hasPassword ? 'Change Password' : 'Set Password'}
                  description={
                    hasPassword
                      ? 'Update your master login credentials'
                      : 'Create a password for direct login'
                  }
                  onPress={() =>
                    router.push(
                      hasPassword
                        ? '/(app)/profile/change-password'
                        : '/(auth)/set-password',
                    )
                  }
                />

                <SettingButton
                  icon="smartphone"
                  title="Two-Factor Authentication (2FA)"
                  description={
                    user?.twoFactorEnabled
                      ? `Authenticator app active (${user.twoFactorBackupCodesRemaining ?? 0} recovery codes left)`
                      : 'Protect your account with an authenticator app'
                  }
                  rightText={user?.twoFactorEnabled ? 'On' : 'Off'}
                  onPress={() => {
                    router.push('/(app)/profile/two-factor' as any);
                  }}
                />
              </GlassCard>
            </View>

            {/* ── RIGHT COLUMN: DATA, CACHE & DANGER ZONE ── */}
            <View style={styles.bentoColumn}>
              <Text
                style={[
                  styles.sectionHeading,
                  { color: theme.colors.textTertiary },
                ]}
              >
                DPDP CONSENT & DATA PRIVACY
              </Text>

              <GlassCard
                style={styles.bentoCardPanel}
                intensity={theme.isDark ? 18 : 30}
              >
                <SettingToggle
                  icon="shield"
                  title="Essential Account & Security"
                  description="Required for authentication, ledger sync & fraud prevention"
                  value={true}
                  onToggle={() => {}}
                  disabled
                />
                <SettingToggle
                  icon="map-pin"
                  title="Location Access"
                  description="Show nearby verified stays, transport & experiences"
                  value={consent.location}
                  onToggle={val => void handleToggleConsent('location', val)}
                  disabled={consentSaving}
                />
                <SettingToggle
                  icon="camera"
                  title="Camera & Receipt OCR"
                  description="Scan bills & KYC verification uploads"
                  value={consent.camera}
                  onToggle={val => void handleToggleConsent('camera', val)}
                  disabled={consentSaving}
                />
                <SettingToggle
                  icon="users"
                  title="Contacts Discovery"
                  description="Match trip companions & friend invitations"
                  value={consent.contacts}
                  onToggle={val => void handleToggleConsent('contacts', val)}
                  disabled={consentSaving}
                />
                <SettingToggle
                  icon="bar-chart-2"
                  title="Anonymized Analytics"
                  description="Help improve app reliability and performance"
                  value={consent.analytics}
                  onToggle={val => void handleToggleConsent('analytics', val)}
                  disabled={consentSaving}
                />
                <SettingButton
                  icon="download"
                  title={
                    exportingData ? 'Preparing Export...' : 'Request My Data'
                  }
                  description="Export your Wakeru account & expense archive (DPDP Right to Access)"
                  onPress={() => void handleExportMyData()}
                  disabled={exportingData}
                />
                <SettingButton
                  icon="file-text"
                  title="Privacy Policy"
                  description="View DPDP Act 2023 disclosures & retention schedule"
                  onPress={() => router.push('/privacy-policy' as any)}
                />
                <SettingButton
                  icon="trash-2"
                  title="Clear Local Cache"
                  description="Remove cached trip logs and temporary media files"
                  danger
                  onPress={handleClearCache}
                />
              </GlassCard>

              <Text
                style={[
                  styles.sectionHeading,
                  { color: '#EF4444', marginTop: 12 },
                ]}
              >
                DANGER ZONE
              </Text>

              <GlassCard
                style={[
                  styles.bentoCardPanel,
                  { borderColor: 'rgba(239,68,68,0.3)' },
                ]}
                intensity={theme.isDark ? 18 : 30}
              >
                <SettingButton
                  icon="alert-triangle"
                  title="Delete Account"
                  description="Permanently delete profile and personal balance histories"
                  rightText="Protected"
                  danger
                  onPress={() => {}}
                  disabled
                />
              </GlassCard>
            </View>
          </View>

          {/* Footer Telemetry */}
          <Text
            style={[styles.footerText, { color: theme.colors.textTertiary }]}
          >
            Wakeru v1.0.0 • Secured with 256-bit Encrypted Token Architecture
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

// ─── STYLES ──────────────────────────────────────────────────
function createStyles(theme: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: 'transparent' },
    scrollView: { flex: 1 },

    // Header Bar
    headerBar: {
      paddingHorizontal: 16,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.isDark
        ? 'rgba(255,255,255,0.06)'
        : 'rgba(15,23,42,0.05)',
      zIndex: 10,
    },
    headerInner: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
    },
    desktopHeaderInner: {
      maxWidth: 1200,
      alignSelf: 'center',
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    headerBtn: {
      width: 36,
      height: 36,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.isDark
        ? 'rgba(255,255,255,0.06)'
        : 'rgba(15,23,42,0.05)',
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '900',
      letterSpacing: -0.4,
    },
    headerSub: {
      fontSize: 12,
      fontWeight: '500',
      marginTop: 1,
    },

    // Content Body
    scrollContent: {
      paddingTop: 16,
      paddingHorizontal: 16,
    },
    desktopScrollContent: {
      maxWidth: 1200,
      alignSelf: 'center',
      width: '100%',
      paddingHorizontal: 20,
    },
    mainWrapper: {
      gap: 16,
    },

    // Hero Account Card
    heroAccountCard: {
      borderRadius: 22,
      overflow: 'hidden',
      padding: 18,

      ...Platform.select({
        web: {
          boxShadow: '0 8px 30px rgba(15, 23, 42, 0.15)',
        } as any,

        default: {
          shadowColor: '#000',

          shadowOffset: {
            width: 0,
            height: 4,
          },

          shadowOpacity: 0.1,
          shadowRadius: 10,
          elevation: 4,
        },
      }),
    },
    heroTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    heroInfo: {
      flex: 1,
      gap: 2,
    },
    heroNameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    heroNameText: {
      fontSize: 17,
      fontWeight: '900',
      color: '#FFFFFF',
      letterSpacing: -0.3,
    },
    heroEmailText: {
      fontSize: 12,
      color: 'rgba(255,255,255,0.7)',
      fontWeight: '500',
    },
    activeBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: 'rgba(16,185,129,0.2)',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: 'rgba(16,185,129,0.3)',
    },
    activeDot: {
      width: 5,
      height: 5,
      borderRadius: 2.5,
      backgroundColor: '#10B981',
    },
    activeBadgeText: {
      fontSize: 9,
      fontWeight: '800',
      color: '#34D399',
    },

    // Bento Grid Layout
    bentoGrid: {
      flexDirection: 'row',
      gap: 16,
      alignItems: 'flex-start',
    },
    stackLayout: {
      flexDirection: 'column',
    },
    bentoColumn: {
      flex: 1,
      gap: 10,
      width: '100%',
    },
    sectionHeading: {
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 0.8,
      paddingLeft: 4,
    },
    bentoCardPanel: {
      borderRadius: 20,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.isDark
        ? 'rgba(255,255,255,0.06)'
        : 'rgba(15,23,42,0.05)',

      ...Platform.select({
        web: {
          boxShadow: '0 4px 16px rgba(0,0,0,0.02)',
        } as any,

        default: {
          shadowColor: '#000',

          shadowOffset: {
            width: 0,
            height: 4,
          },

          shadowOpacity: 0.1,
          shadowRadius: 10,
          elevation: 4,
        },
      }),
    },

    // Row Styles
    settingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.isDark
        ? 'rgba(255,255,255,0.04)'
        : 'rgba(0,0,0,0.03)',
      gap: 12,
    },
    settingLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      flex: 1,
    },
    settingIconAura: {
      width: 36,
      height: 36,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    settingInfo: {
      flex: 1,
      gap: 2,
    },
    settingTitle: {
      fontSize: 13.5,
      fontWeight: '800',
      letterSpacing: -0.2,
    },
    settingDesc: {
      fontSize: 11.5,
      lineHeight: 16,
      fontWeight: '500',
    },
    settingRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    rightText: {
      fontSize: 11,
      fontWeight: '600',
    },
    biometricNoticeBox: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 14,
      margin: 12,
      borderRadius: 14,
      borderWidth: 1,
      gap: 12,
    },
    biometricNoticeTextWrap: {
      flex: 1,
      gap: 2,
    },
    biometricNoticeTitle: {
      fontSize: 13,
      fontWeight: '700',
    },
    biometricNoticeDesc: {
      fontSize: 12,
      lineHeight: 16,
    },
    biometricInlineMessage: {
      paddingHorizontal: 16,
      paddingBottom: 10,
    },
    biometricInlineText: {
      fontSize: 12,
      fontWeight: '600',
    },
    timeoutSection: {
      paddingHorizontal: 16,
      paddingTop: 10,
      paddingBottom: 14,
      borderBottomWidth: 1,
      gap: 10,
    },
    timeoutLabel: {
      fontSize: 12,
      fontWeight: '600',
    },
    timeoutChipsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    timeoutChip: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 999,
      borderWidth: 1,
    },
    timeoutChipText: {
      fontSize: 12,
      fontWeight: '600',
    },

    // Footer
    footerText: {
      textAlign: 'center',
      fontSize: 11,
      fontWeight: '600',
      paddingVertical: 16,
    },
  });
}
