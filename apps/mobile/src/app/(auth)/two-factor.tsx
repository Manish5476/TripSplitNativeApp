import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AppIcon from '../../components/common/AppIcon';
import { TwoFactorCodeInput } from '../../components/security/TwoFactorCodeInput';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { GlobalBackground } from '../../components/ui/GlobalBackground';
import { Typography } from '../../components/ui/Typography';
import { useTheme } from '../../providers/ThemeProvider';
import { useAuthStore } from '../../stores/auth.store';
import type { Theme } from '../../theme';
import { normalizeApiError } from '../../utils/error';
import { haptics } from '../../utils/haptics';
import { showToast } from '../../utils/toast';

export default function TwoFactorChallengeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const {
    pending2fa,
    verifyTwoFactorLogin,
    cancelPendingTwoFactor,
    clearError,
  } = useAuthStore();

  const [code, setCode] = useState('');
  const [backupCode, setBackupCode] = useState('');
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const handleBackToLogin = () => {
    haptics.light();
    cancelPendingTwoFactor();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/login' as any);
    }
  };

  const submitVerification = async (
    submittedValue?: string,
    backupOverride?: boolean,
  ) => {
    if (isSubmitting) return;
    const usingBackup =
      typeof backupOverride === 'boolean' ? backupOverride : useBackupCode;
    const rawCode =
      typeof submittedValue === 'string'
        ? submittedValue
        : usingBackup
          ? backupCode
          : code;
    const trimmed = rawCode.trim();

    if (!usingBackup && trimmed.replace(/\D/g, '').length !== 6) {
      setErrorMessage('Enter the 6-digit code from your authenticator app.');
      return;
    }

    if (usingBackup && trimmed.replace(/[\s-]/g, '').length < 6) {
      setErrorMessage('Enter one of your 8-character recovery codes.');
      return;
    }

    setErrorMessage(null);
    setErrorCode(null);
    clearError();
    setIsSubmitting(true);
    haptics.medium();

    try {
      const result = await verifyTwoFactorLogin(trimmed, {
        isBackupCode: usingBackup,
      });

      if (
        result?.usedBackupCode &&
        typeof result.backupCodesRemaining === 'number' &&
        result.backupCodesRemaining <= 2
      ) {
        showToast.info(
          'Low Recovery Codes',
          `Only ${result.backupCodesRemaining} recovery code${result.backupCodesRemaining === 1 ? '' : 's'} left. Regenerate codes in Privacy & Security.`,
        );
      }

      if (result?.user && !result.user.hasPassword) {
        router.replace('/(auth)/set-password' as any);
      } else {
        router.replace('/(app)/(tabs)/dashboard' as any);
      }
    } catch (err: unknown) {
      const normalized = normalizeApiError(err);
      setErrorMessage(normalized.message);
      setErrorCode(normalized.code || null);
      haptics.error();
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!pending2fa) {
    return (
      <GlobalBackground>
        <View style={[styles.emptyContainer, { paddingTop: insets.top + 24 }]}>
          <Card variant="outlined" style={styles.card}>
            <Typography variant="title" weight="bold" color="textPrimary">
              Verification Session Required
            </Typography>
            <Typography
              variant="body"
              color="textSecondary"
              style={styles.emptyBody}
            >
              Sign in with your email or Google account to start a two-factor
              verification session.
            </Typography>
            <Button
              title="Go to Sign In"
              onPress={() => router.replace('/(auth)/login' as any)}
              fullWidth
            />
          </Card>
        </View>
      </GlobalBackground>
    );
  }

  const isSessionExpired = errorCode === 'PENDING_2FA_EXPIRED';
  const isLocked =
    errorCode === 'TWO_FA_LOCKED' || errorCode === 'TWO_FA_RATE_LIMITED';
  const showClockDriftHelp =
    errorCode === 'CLOCK_DRIFT_DETECTED' ||
    errorCode === 'INVALID_2FA_CODE' ||
    errorCode === 'CODE_REPLAYED';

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
            onPress={handleBackToLogin}
            style={({ pressed }) => [
              styles.backBtn,
              pressed && { opacity: 0.7 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Cancel two-factor sign in"
            hitSlop={8}
            testID="two-factor-back-btn"
          >
            <AppIcon
              name="arrow-left"
              size={20}
              color={theme.colors.textPrimary}
            />
          </Pressable>
          <Typography variant="subtitle" weight="bold" color="textPrimary">
            Two-Factor Verification
          </Typography>
          <View style={styles.backPlaceholder} />
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 24) + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Card variant="outlined" style={styles.card}>
            <View
              style={[
                styles.iconBadge,
                {
                  backgroundColor: `${theme.colors.accent}1A`,
                  borderColor: `${theme.colors.accent}40`,
                },
              ]}
            >
              <AppIcon name="shield" size={28} color={theme.colors.accent} />
            </View>

            <Typography
              variant="title"
              weight="bold"
              color="textPrimary"
              style={styles.title}
            >
              {useBackupCode
                ? 'Enter a Recovery Code'
                : 'Enter Authenticator Code'}
            </Typography>

            <Typography
              variant="body"
              color="textSecondary"
              style={styles.subtitle}
            >
              {useBackupCode
                ? `Use one of your saved 8-character backup codes${pending2fa.email ? ` for ${pending2fa.email}` : ''}.`
                : `Enter the 6-digit code shown in your authenticator app${pending2fa.email ? ` for ${pending2fa.email}` : ''}.`}
            </Typography>

            {errorMessage ? (
              <View
                style={[
                  styles.alertBox,
                  {
                    backgroundColor: `${theme.colors.negative}18`,
                    borderColor: `${theme.colors.negative}55`,
                  },
                ]}
                testID="two-factor-challenge-error"
              >
                <AppIcon
                  name="alert-circle"
                  size={18}
                  color={theme.colors.negative}
                />
                <Typography
                  variant="caption"
                  color="danger"
                  style={styles.alertText}
                >
                  {errorMessage}
                </Typography>
              </View>
            ) : null}

            {showClockDriftHelp && !useBackupCode ? (
              <View
                style={[
                  styles.tipBox,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <AppIcon
                  name="clock"
                  size={16}
                  color={theme.colors.textSecondary}
                />
                <Typography
                  variant="caption"
                  color="textSecondary"
                  style={styles.tipText}
                >
                  Codes change every 30 seconds. Make sure your phone time is
                  set to automatic in system settings before entering the next
                  code.
                </Typography>
              </View>
            ) : null}

            {useBackupCode ? (
              <View style={styles.backupWrapper}>
                <TextInput
                  value={backupCode}
                  onChangeText={text => {
                    setBackupCode(text.toUpperCase());
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="XXXX-XXXX"
                  placeholderTextColor={theme.colors.textTertiary}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  spellCheck={false}
                  autoFocus
                  autoComplete="off"
                  textContentType="none"
                  importantForAutofill="no"
                  editable={!isSubmitting && !isSessionExpired && !isLocked}
                  style={[
                    styles.backupInput,
                    {
                      backgroundColor: theme.colors.surfaceElevated,
                      borderColor: errorMessage
                        ? theme.colors.negative
                        : theme.colors.border,
                      color: theme.colors.textPrimary,
                    },
                  ]}
                  returnKeyType="done"
                  onSubmitEditing={() =>
                    void submitVerification(backupCode, true)
                  }
                  testID="two-factor-backup-input"
                />
              </View>
            ) : (
              <View style={styles.otpContainer}>
                <TwoFactorCodeInput
                  value={code}
                  onChange={next => {
                    setCode(next);
                    if (errorMessage) {
                      setErrorMessage(null);
                      setErrorCode(null);
                    }
                  }}
                  onComplete={completed => {
                    if (!isSessionExpired && !isLocked) {
                      void submitVerification(completed, false);
                    }
                  }}
                  disabled={isSubmitting || isSessionExpired || isLocked}
                  autoFocus
                  testID="two-factor-challenge-otp"
                />
              </View>
            )}

            {isSessionExpired ? (
              <Button
                title="Back to Sign In"
                onPress={handleBackToLogin}
                fullWidth
                style={styles.submitBtn}
                testID="two-factor-expired-login-btn"
              />
            ) : (
              <Button
                title={
                  useBackupCode ? 'Verify Recovery Code' : 'Verify & Sign In'
                }
                onPress={() => void submitVerification()}
                loading={isSubmitting}
                disabled={
                  isSubmitting ||
                  isLocked ||
                  (useBackupCode
                    ? backupCode.replace(/[\s-]/g, '').length < 6
                    : code.replace(/\D/g, '').length !== 6)
                }
                fullWidth
                style={styles.submitBtn}
                testID="two-factor-submit-btn"
              />
            )}

            <Pressable
              onPress={() => {
                haptics.selection();
                setErrorMessage(null);
                setErrorCode(null);
                setUseBackupCode(prev => !prev);
              }}
              style={({ pressed }) => [
                styles.toggleLink,
                pressed && { opacity: 0.7 },
              ]}
              testID="two-factor-toggle-backup-btn"
            >
              <Typography variant="caption" weight="semibold" color="accent">
                {useBackupCode
                  ? 'Use 6-digit authenticator code instead'
                  : 'Use a backup code'}
              </Typography>
            </Pressable>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </GlobalBackground>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    flex: { flex: 1 },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      padding: 20,
    },
    emptyBody: {
      marginTop: 8,
      marginBottom: 20,
    },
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
    card: {
      marginTop: 12,
      padding: 22,
      borderRadius: 18,
    },
    iconBadge: {
      width: 56,
      height: 56,
      borderRadius: 16,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
      marginBottom: 16,
    },
    title: {
      textAlign: 'center',
      marginBottom: 8,
    },
    subtitle: {
      textAlign: 'center',
      marginBottom: 20,
      lineHeight: 20,
    },
    alertBox: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      borderWidth: 1,
      borderRadius: 12,
      padding: 12,
      marginBottom: 16,
    },
    alertText: {
      flex: 1,
      lineHeight: 18,
    },
    tipBox: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
      borderWidth: 1,
      borderRadius: 10,
      padding: 10,
      marginBottom: 16,
    },
    tipText: {
      flex: 1,
      lineHeight: 17,
    },
    otpContainer: {
      marginBottom: 20,
    },
    backupWrapper: {
      marginBottom: 20,
    },
    backupInput: {
      height: 52,
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 16,
      fontSize: 18,
      fontWeight: '700',
      letterSpacing: 3,
      textAlign: 'center',
    },
    submitBtn: {
      marginTop: 4,
    },
    toggleLink: {
      alignSelf: 'center',
      paddingVertical: 14,
      paddingHorizontal: 12,
      minHeight: 44,
      justifyContent: 'center',
    },
  });
