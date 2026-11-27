import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import QRCode from 'react-native-qrcode-svg';

import AppIcon from '../../../components/common/AppIcon';
import { TwoFactorCodeInput } from '../../../components/security/TwoFactorCodeInput';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { GlobalBackground } from '../../../components/ui/GlobalBackground';
import { Typography } from '../../../components/ui/Typography';
import { useTheme } from '../../../providers/ThemeProvider';
import {
  authApi,
  type TwoFactorSetupResult,
} from '../../../services/api/auth.api';
import { biometricAuth } from '../../../services/biometrics/biometricAuth';
import { useAuthStore } from '../../../stores/auth.store';
import type { Theme } from '../../../theme';
import { normalizeApiError } from '../../../utils/error';
import { haptics } from '../../../utils/haptics';
import { showToast } from '../../../utils/toast';

type ScreenMode =
  'overview' | 'setup' | 'backup_codes' | 'regenerate' | 'disable';

function formatManualKey(key: string): string {
  return key.replace(/(.{4})/g, '$1 ').trim();
}

function formatEnabledDate(dateValue?: string | null): string {
  if (!dateValue) return 'Active';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return 'Active';
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function TwoFactorSettingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const { user, setUser, reauthenticateForSensitiveAction } = useAuthStore();

  const [mode, setMode] = useState<ScreenMode>('overview');
  const [isEnabled, setIsEnabled] = useState<boolean>(
    Boolean(user?.twoFactorEnabled),
  );
  const [enabledAt, setEnabledAt] = useState<string | null>(
    user?.twoFactorEnabledAt || null,
  );
  const [backupCodesRemaining, setBackupCodesRemaining] = useState<number>(
    user?.twoFactorBackupCodesRemaining ?? 0,
  );

  const [setupData, setSetupData] = useState<TwoFactorSetupResult | null>(null);
  const [setupCode, setSetupCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [actionPassword, setActionPassword] = useState('');
  const [actionCode, setActionCode] = useState('');
  const [disableUsingBackup, setDisableUsingBackup] = useState(false);

  const [loadingStatus, setLoadingStatus] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const refreshStatus = useCallback(async () => {
    setLoadingStatus(true);
    try {
      const res = await authApi.get2FAStatus();
      if (res.success && res.data) {
        setIsEnabled(Boolean(res.data.enabled));
        setEnabledAt(res.data.enabledAt || null);
        setBackupCodesRemaining(res.data.backupCodesRemaining ?? 0);
        if (user) {
          setUser({
            ...user,
            twoFactorEnabled: Boolean(res.data.enabled),
            twoFactorEnabledAt: res.data.enabledAt || null,
            twoFactorBackupCodesRemaining: res.data.backupCodesRemaining ?? 0,
          });
        }
      }
    } catch {
      // Fall back to hydrated store state
    } finally {
      setLoadingStatus(false);
    }
  }, [setUser, user]);

  useEffect(() => {
    void refreshStatus();
  }, []);

  const handleBack = () => {
    haptics.light();
    if (mode !== 'overview') {
      setMode('overview');
      setErrorText(null);
      setActionPassword('');
      setActionCode('');
      setSetupCode('');
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(app)/privacy' as any);
    }
  };

  const handleStartSetup = async () => {
    setIsBusy(true);
    setErrorText(null);
    try {
      const res = await authApi.setup2FA();
      if (!res.success || !res.data) {
        throw new Error(res.message || 'Could not start 2FA setup.');
      }
      setSetupData(res.data);
      setSetupCode('');
      setMode('setup');
      haptics.light();
    } catch (err: unknown) {
      const normalized = normalizeApiError(err);
      setErrorText(normalized.message);
      showToast.error('Setup Failed', normalized.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleConfirmSetup = async (codeOverride?: string) => {
    if (isBusy) return;
    const candidate = (codeOverride ?? setupCode).replace(/\D/g, '');
    if (candidate.length !== 6) {
      setErrorText('Enter the 6-digit code shown in your authenticator app.');
      return;
    }

    setIsBusy(true);
    setErrorText(null);
    try {
      const res = await authApi.confirm2FA({ code: candidate });
      if (!res.success || !res.data) {
        throw new Error(res.message || 'Verification failed.');
      }

      if (res.data.user) {
        setUser(res.data.user);
      }
      setIsEnabled(true);
      setEnabledAt(
        res.data.user?.twoFactorEnabledAt || new Date().toISOString(),
      );
      setBackupCodes(res.data.backupCodes || []);
      setBackupCodesRemaining(res.data.backupCodes?.length ?? 0);
      setSetupData(null);
      setSetupCode('');

      await biometricAuth.disableForSecurityChange('two_factor_changed');
      haptics.success();
      showToast.success(
        'Two-Factor Enabled',
        'Save your recovery codes below. Biometrics will need re-enabling next time.',
      );
      setMode('backup_codes');
    } catch (err: unknown) {
      const normalized = normalizeApiError(err);
      setErrorText(normalized.message);
      haptics.error();
    } finally {
      setIsBusy(false);
    }
  };

  const handleCopyManualKey = () => {
    if (!setupData?.manualKey) return;
    Clipboard.setString(setupData.manualKey);
    haptics.selection();
    showToast.success('Copied', 'Manual setup key copied to clipboard.');
  };

  const handleCopyBackupCodes = () => {
    if (!backupCodes.length) return;
    Clipboard.setString(backupCodes.join('\n'));
    haptics.selection();
    showToast.success('Recovery Codes Copied', 'Store them in a safe place.');
  };

  const handleShareBackupCodes = async () => {
    if (!backupCodes.length) return;
    try {
      await Share.share({
        title: 'TripSplit Two-Factor Recovery Codes',
        message: [
          'TripSplit Two-Factor Authentication Recovery Codes',
          `Account: ${user?.email || ''}`,
          'Each code can only be used once:',
          '',
          ...backupCodes,
        ].join('\n'),
      });
    } catch {
      // User dismissed native share sheet
    }
  };

  const handleSensitiveAction = async (target: 'regenerate' | 'disable') => {
    if (isBusy) return;
    const cleanCode = actionCode.trim();
    const needsPassword = Boolean(user?.hasPassword);

    if (needsPassword && !actionPassword.trim()) {
      setErrorText('Enter your account password to confirm your identity.');
      return;
    }

    if (target === 'regenerate' || !disableUsingBackup) {
      if (cleanCode.replace(/\D/g, '').length !== 6) {
        setErrorText(
          'Enter the current 6-digit code from your authenticator app.',
        );
        return;
      }
    } else if (cleanCode.replace(/[\s-]/g, '').length < 6) {
      setErrorText('Enter one of your 8-character recovery codes.');
      return;
    }

    setIsBusy(true);
    setErrorText(null);
    try {
      const idToken = await reauthenticateForSensitiveAction(
        needsPassword ? actionPassword : undefined,
      );

      if (target === 'regenerate') {
        const res = await authApi.regenerate2FABackupCodes({
          idToken,
          code: cleanCode.replace(/\D/g, ''),
        });
        if (!res.success || !res.data) {
          throw new Error(
            res.message || 'Could not regenerate recovery codes.',
          );
        }
        if (res.data.user) {
          setUser(res.data.user);
        }
        setBackupCodes(res.data.backupCodes || []);
        setBackupCodesRemaining(res.data.backupCodes?.length ?? 0);
        setActionPassword('');
        setActionCode('');
        haptics.success();
        showToast.success(
          'Recovery Codes Updated',
          'Previous recovery codes are now invalid.',
        );
        setMode('backup_codes');
        return;
      }

      const res = await authApi.disable2FA({
        idToken,
        code: cleanCode,
        isBackupCode: disableUsingBackup,
      });
      if (!res.success || !res.data) {
        throw new Error(
          res.message || 'Could not disable two-factor authentication.',
        );
      }

      if (res.data.user) {
        setUser(res.data.user);
      }
      setIsEnabled(false);
      setEnabledAt(null);
      setBackupCodes([]);
      setBackupCodesRemaining(0);
      setActionPassword('');
      setActionCode('');
      await biometricAuth.disableForSecurityChange('two_factor_changed');
      haptics.success();
      showToast.success(
        'Two-Factor Disabled',
        'Authenticator app verification has been turned off.',
      );
      setMode('overview');
    } catch (err: unknown) {
      const normalized = normalizeApiError(err);
      setErrorText(normalized.message);
      haptics.error();
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <GlobalBackground>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 16}
      >
        <View
          style={[
            styles.headerBar,
            {
              paddingTop:
                Platform.OS === 'web' ? 16 : Math.max(insets.top, 12) + 8,
              borderBottomColor: theme.colors.border,
              backgroundColor: theme.colors.surface,
            },
          ]}
        >
          <Pressable
            onPress={handleBack}
            style={({ pressed }) => [
              styles.backBtn,
              pressed && { opacity: 0.7 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={8}
            testID="two-factor-settings-back-btn"
          >
            <AppIcon
              name="arrow-left"
              size={20}
              color={theme.colors.textPrimary}
            />
          </Pressable>

          <Typography variant="subtitle" weight="bold" color="textPrimary">
            Two-Factor Authentication
          </Typography>

          <View style={styles.backPlaceholder} />
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 24) + 32 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {errorText ? (
            <View
              style={[
                styles.errorBanner,
                {
                  backgroundColor: `${theme.colors.negative}18`,
                  borderColor: `${theme.colors.negative}55`,
                },
              ]}
              testID="two-factor-settings-error"
            >
              <AppIcon
                name="alert-circle"
                size={18}
                color={theme.colors.negative}
              />
              <Typography
                variant="caption"
                color="danger"
                style={styles.bannerText}
              >
                {errorText}
              </Typography>
            </View>
          ) : null}

          {mode === 'overview' ? (
            <>
              <Card variant="outlined" style={styles.card}>
                <View style={styles.statusHeader}>
                  <View style={styles.statusLeft}>
                    <AppIcon
                      name="smartphone"
                      size={22}
                      color={
                        isEnabled
                          ? theme.colors.positive
                          : theme.colors.textSecondary
                      }
                    />
                    <View>
                      <Typography
                        variant="subtitle"
                        weight="bold"
                        color="textPrimary"
                      >
                        Authenticator App
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {isEnabled
                          ? `Enabled ${formatEnabledDate(enabledAt)}`
                          : 'Not configured'}
                      </Typography>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.statusPill,
                      {
                        backgroundColor: isEnabled
                          ? `${theme.colors.positive}20`
                          : theme.colors.surfaceElevated,
                        borderColor: isEnabled
                          ? `${theme.colors.positive}50`
                          : theme.colors.border,
                      },
                    ]}
                    testID="two-factor-status-badge"
                  >
                    <Typography
                      variant="caption"
                      weight="bold"
                      color={isEnabled ? 'success' : 'textSecondary'}
                    >
                      {isEnabled ? 'On' : 'Off'}
                    </Typography>
                  </View>
                </View>

                <Typography
                  variant="body"
                  color="textSecondary"
                  style={styles.cardBody}
                >
                  {isEnabled
                    ? 'A 6-digit verification code from your authenticator app is required each time you sign in with your password or Google account.'
                    : 'Protect your TripSplit account by requiring a 6-digit code from an authenticator app like Google Authenticator, Authy, or 1Password when signing in.'}
                </Typography>

                {isEnabled ? (
                  <View
                    style={[
                      styles.metaRow,
                      {
                        backgroundColor: theme.colors.surfaceElevated,
                        borderColor: theme.colors.border,
                      },
                    ]}
                    testID="two-factor-backup-remaining"
                  >
                    <Typography variant="body" color="textSecondary">
                      Recovery codes remaining
                    </Typography>
                    <Typography
                      variant="body"
                      weight="bold"
                      color={
                        backupCodesRemaining <= 2 ? 'warning' : 'textPrimary'
                      }
                    >
                      {loadingStatus ? '...' : `${backupCodesRemaining} of 10`}
                    </Typography>
                  </View>
                ) : null}

                {!isEnabled ? (
                  <Button
                    title="Enable Authenticator App"
                    onPress={() => void handleStartSetup()}
                    loading={isBusy}
                    disabled={isBusy}
                    fullWidth
                    testID="two-factor-start-setup-btn"
                  />
                ) : (
                  <View style={styles.actionsColumn}>
                    <Button
                      variant="secondary"
                      title="Regenerate Recovery Codes"
                      onPress={() => {
                        setErrorText(null);
                        setActionPassword('');
                        setActionCode('');
                        setMode('regenerate');
                      }}
                      fullWidth
                      testID="two-factor-open-regenerate-btn"
                    />
                    <Button
                      variant="destructive"
                      title="Disable Two-Factor Auth"
                      onPress={() => {
                        setErrorText(null);
                        setActionPassword('');
                        setActionCode('');
                        setDisableUsingBackup(false);
                        setMode('disable');
                      }}
                      fullWidth
                      testID="two-factor-open-disable-btn"
                    />
                  </View>
                )}
              </Card>
            </>
          ) : null}

          {mode === 'setup' && setupData ? (
            <Card variant="outlined" style={styles.card}>
              <Typography variant="title" weight="bold" color="textPrimary">
                Scan QR Code
              </Typography>
              <Typography
                variant="caption"
                color="textSecondary"
                style={styles.stepSubtitle}
              >
                Scan this code in Google Authenticator, Authy, 1Password, or
                another TOTP app, or copy the setup key below.
              </Typography>

              <View style={styles.qrWrapper} testID="two-factor-qr-wrapper">
                <QRCode
                  value={setupData.otpauthUri}
                  size={188}
                  color="#000000"
                  backgroundColor="#FFFFFF"
                />
              </View>

              <View
                style={[
                  styles.manualKeyBox,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <View style={styles.manualKeyTextCol}>
                  <Typography variant="caption" color="textTertiary">
                    Manual setup key ({setupData.issuer})
                  </Typography>
                  <Typography
                    variant="body"
                    weight="semibold"
                    color="textPrimary"
                    style={styles.monospaceKey}
                    testID="two-factor-manual-key"
                  >
                    {formatManualKey(setupData.manualKey)}
                  </Typography>
                </View>

                <Pressable
                  onPress={handleCopyManualKey}
                  style={({ pressed }) => [
                    styles.copyBtn,
                    {
                      borderColor: theme.colors.border,
                      backgroundColor: theme.colors.surface,
                    },
                    pressed && { opacity: 0.7 },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Copy setup key"
                  testID="two-factor-copy-key-btn"
                >
                  <AppIcon name="copy" size={16} color={theme.colors.accent} />
                  <Typography
                    variant="caption"
                    weight="semibold"
                    color="accent"
                  >
                    Copy
                  </Typography>
                </Pressable>
              </View>

              <Typography
                variant="caption"
                weight="semibold"
                color="textSecondary"
                style={styles.confirmLabel}
              >
                Enter the 6-digit code from your app to confirm setup
              </Typography>

              <View style={styles.otpSpacer}>
                <TwoFactorCodeInput
                  value={setupCode}
                  onChange={next => {
                    setSetupCode(next);
                    if (errorText) setErrorText(null);
                  }}
                  onComplete={completed => void handleConfirmSetup(completed)}
                  disabled={isBusy}
                  testID="two-factor-setup-otp"
                />
              </View>

              <Button
                title="Verify & Enable 2FA"
                onPress={() => void handleConfirmSetup()}
                loading={isBusy}
                disabled={isBusy || setupCode.replace(/\D/g, '').length !== 6}
                fullWidth
                testID="two-factor-confirm-setup-btn"
              />
            </Card>
          ) : null}

          {mode === 'backup_codes' ? (
            <Card variant="outlined" style={styles.card}>
              <View style={styles.warningHeader}>
                <AppIcon
                  name="alert-triangle"
                  size={20}
                  color={theme.colors.warning}
                />
                <Typography
                  variant="subtitle"
                  weight="bold"
                  color="textPrimary"
                >
                  Save Your Recovery Codes
                </Typography>
              </View>

              <Typography
                variant="caption"
                color="textSecondary"
                style={styles.stepSubtitle}
              >
                These 10 recovery codes are shown only once. Use a code to sign
                in if you ever lose access to your authenticator app.
              </Typography>

              <View style={styles.codesGrid} testID="two-factor-backup-grid">
                {backupCodes.map(entry => (
                  <View
                    key={entry}
                    style={[
                      styles.codeChip,
                      {
                        backgroundColor: theme.colors.surfaceElevated,
                        borderColor: theme.colors.border,
                      },
                    ]}
                  >
                    <Typography
                      variant="body"
                      weight="semibold"
                      color="textPrimary"
                      style={styles.codeText}
                    >
                      {entry}
                    </Typography>
                  </View>
                ))}
              </View>

              <View style={styles.shareRow}>
                <Button
                  variant="outline"
                  title="Copy All"
                  onPress={handleCopyBackupCodes}
                  style={styles.halfBtn}
                  testID="two-factor-copy-backup-btn"
                />
                <Button
                  variant="secondary"
                  title="Save / Share"
                  onPress={() => void handleShareBackupCodes()}
                  style={styles.halfBtn}
                  testID="two-factor-share-backup-btn"
                />
              </View>

              <Button
                title="I've Saved My Recovery Codes"
                onPress={() => {
                  setBackupCodes([]);
                  setMode('overview');
                }}
                fullWidth
                testID="two-factor-done-backup-btn"
              />
            </Card>
          ) : null}

          {mode === 'regenerate' || mode === 'disable' ? (
            <Card variant="outlined" style={styles.card}>
              <Typography variant="title" weight="bold" color="textPrimary">
                {mode === 'disable'
                  ? 'Disable Two-Factor Authentication'
                  : 'Regenerate Recovery Codes'}
              </Typography>
              <Typography
                variant="caption"
                color="textSecondary"
                style={styles.stepSubtitle}
              >
                {mode === 'disable'
                  ? 'Re-verify your identity and enter an authenticator or backup code to disable 2FA.'
                  : 'Re-verify your identity and enter your current 6-digit authenticator code. Old recovery codes will stop working.'}
              </Typography>

              {user?.hasPassword ? (
                <View style={styles.fieldGroup}>
                  <Typography
                    variant="caption"
                    weight="semibold"
                    color="textSecondary"
                    style={styles.fieldLabel}
                  >
                    Current Password
                  </Typography>
                  <TextInput
                    value={actionPassword}
                    onChangeText={text => {
                      setActionPassword(text);
                      if (errorText) setErrorText(null);
                    }}
                    placeholder="Enter your password"
                    placeholderTextColor={theme.colors.textTertiary}
                    secureTextEntry
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={[
                      styles.textInput,
                      {
                        backgroundColor: theme.colors.surfaceElevated,
                        borderColor: theme.colors.border,
                        color: theme.colors.textPrimary,
                      },
                    ]}
                    testID="two-factor-reauth-password-input"
                  />
                </View>
              ) : (
                <View
                  style={[
                    styles.reauthNote,
                    {
                      backgroundColor: theme.colors.surfaceElevated,
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <Typography variant="caption" color="textSecondary">
                    Continuing will prompt you to confirm your Google account.
                  </Typography>
                </View>
              )}

              <Typography
                variant="caption"
                weight="semibold"
                color="textSecondary"
                style={styles.fieldLabel}
              >
                {mode === 'disable' && disableUsingBackup
                  ? 'Recovery Code'
                  : 'Authenticator Code (6 digits)'}
              </Typography>

              {mode === 'disable' && disableUsingBackup ? (
                <TextInput
                  value={actionCode}
                  onChangeText={text => {
                    setActionCode(text.toUpperCase());
                    if (errorText) setErrorText(null);
                  }}
                  placeholder="XXXX-XXXX"
                  placeholderTextColor={theme.colors.textTertiary}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  autoComplete="off"
                  textContentType="none"
                  importantForAutofill="no"
                  style={[
                    styles.textInput,
                    styles.backupField,
                    {
                      backgroundColor: theme.colors.surfaceElevated,
                      borderColor: theme.colors.border,
                      color: theme.colors.textPrimary,
                    },
                  ]}
                  testID="two-factor-disable-backup-input"
                />
              ) : (
                <View style={styles.otpSpacer}>
                  <TwoFactorCodeInput
                    value={actionCode}
                    onChange={next => {
                      setActionCode(next);
                      if (errorText) setErrorText(null);
                    }}
                    disabled={isBusy}
                    autoFocus={!user?.hasPassword}
                    testID="two-factor-sensitive-otp"
                  />
                </View>
              )}

              {mode === 'disable' ? (
                <Pressable
                  onPress={() => {
                    setActionCode('');
                    setErrorText(null);
                    setDisableUsingBackup(prev => !prev);
                  }}
                  style={styles.switchLink}
                >
                  <Typography
                    variant="caption"
                    weight="semibold"
                    color="accent"
                  >
                    {disableUsingBackup
                      ? 'Use 6-digit authenticator code instead'
                      : 'Use a recovery code instead'}
                  </Typography>
                </Pressable>
              ) : null}

              <Button
                variant={mode === 'disable' ? 'destructive' : 'primary'}
                title={
                  mode === 'disable'
                    ? 'Disable Two-Factor Auth'
                    : 'Generate New Recovery Codes'
                }
                onPress={() => void handleSensitiveAction(mode)}
                loading={isBusy}
                disabled={isBusy}
                fullWidth
                testID="two-factor-sensitive-submit-btn"
              />
            </Card>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </GlobalBackground>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    flex: { flex: 1 },
    headerBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingBottom: 14,
      borderBottomWidth: 1,
    },
    backBtn: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 22,
    },
    backPlaceholder: {
      width: 44,
      height: 44,
    },
    scrollContent: {
      padding: 20,
    },
    errorBanner: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      borderWidth: 1,
      borderRadius: 12,
      padding: 12,
      marginBottom: 16,
    },
    bannerText: {
      flex: 1,
      lineHeight: 18,
    },
    card: {
      padding: 20,
      borderRadius: 18,
    },
    statusHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 14,
    },
    statusLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    statusPill: {
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 999,
      borderWidth: 1,
    },
    cardBody: {
      lineHeight: 21,
      marginBottom: 18,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      marginBottom: 18,
    },
    actionsColumn: {
      gap: 12,
    },
    stepSubtitle: {
      marginTop: 6,
      marginBottom: 18,
      lineHeight: 19,
    },
    qrWrapper: {
      alignSelf: 'center',
      backgroundColor: '#FFFFFF',
      padding: 16,
      borderRadius: 16,
      marginBottom: 18,
    },
    manualKeyBox: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderWidth: 1,
      borderRadius: 12,
      padding: 12,
      marginBottom: 20,
      gap: 10,
    },
    manualKeyTextCol: {
      flex: 1,
    },
    monospaceKey: {
      marginTop: 4,
      fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
      fontSize: 13,
      letterSpacing: 1,
    },
    copyBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      borderWidth: 1,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
      minHeight: 40,
    },
    confirmLabel: {
      marginBottom: 10,
    },
    otpSpacer: {
      marginBottom: 20,
    },
    warningHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    codesGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
      marginBottom: 18,
    },
    codeChip: {
      width: '48%',
      borderWidth: 1,
      borderRadius: 10,
      paddingVertical: 10,
      alignItems: 'center',
    },
    codeText: {
      fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
      letterSpacing: 1.5,
      fontSize: 14,
    },
    shareRow: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: 12,
    },
    halfBtn: {
      flex: 1,
    },
    fieldGroup: {
      marginBottom: 16,
    },
    fieldLabel: {
      marginBottom: 8,
    },
    textInput: {
      height: 48,
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 14,
      fontSize: 15,
    },
    backupField: {
      marginBottom: 16,
      textAlign: 'center',
      letterSpacing: 2,
      fontWeight: '700',
    },
    reauthNote: {
      borderWidth: 1,
      borderRadius: 12,
      padding: 12,
      marginBottom: 16,
    },
    switchLink: {
      alignSelf: 'center',
      paddingVertical: 10,
      marginBottom: 8,
      minHeight: 44,
      justifyContent: 'center',
    },
  });
