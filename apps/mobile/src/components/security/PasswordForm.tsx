import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Pressable,
  Switch,
} from 'react-native';
import auth from '@react-native-firebase/auth';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AppIcon from '../common/AppIcon';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { GlobalBackground } from '../ui/GlobalBackground';
import { Typography } from '../ui/Typography';
import { useTheme } from '../../providers/ThemeProvider';
import { useAuthStore } from '../../stores/auth.store';
import { biometricAuth } from '../../services/biometrics/biometricAuth';
import { normalizeApiError } from '../../utils/error';
import { haptics } from '../../utils/haptics';
import { showToast } from '../../utils/toast';
import {
  evaluatePasswordStrength,
  MIN_PASSWORD_LENGTH,
  validatePasswordForm,
} from '../../utils/passwordStrength';
import type { Theme } from '../../theme';

export interface PasswordFormProps {
  mode: 'set' | 'change';
  onSuccess: () => void;
  onBack?: () => void;
  onSkip?: () => void;
  subtitle?: string;
}

interface PasswordFieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  onBlur: () => void;
  showValue: boolean;
  onToggleShow: () => void;
  error?: string;
  isValidMatch?: boolean;
  theme: Theme;
  testID: string;
  toggleTestID: string;
  textContentType?: 'password' | 'newPassword';
  autoComplete?: 'current-password' | 'new-password' | 'off';
  returnKeyType?: 'next' | 'done';
  onSubmitEditing?: () => void;
}

function PasswordInputField({
  label,
  placeholder,
  value,
  onChangeText,
  onBlur,
  showValue,
  onToggleShow,
  error,
  isValidMatch,
  theme,
  testID,
  toggleTestID,
  textContentType = 'newPassword',
  autoComplete = 'new-password',
  returnKeyType = 'next',
  onSubmitEditing,
}: PasswordFieldProps) {
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? theme.colors.negative
    : focused
      ? theme.colors.accent
      : theme.colors.border;

  return (
    <View style={fieldStyles.wrapper}>
      <Typography
        variant="caption"
        weight="semibold"
        color="textSecondary"
        style={fieldStyles.label}
      >
        {label}
      </Typography>
      <View
        style={[
          fieldStyles.container,
          {
            backgroundColor: theme.colors.surfaceElevated,
            borderColor,
          },
        ]}
      >
        <AppIcon
          name="lock"
          size={17}
          color={focused ? theme.colors.accent : theme.colors.textTertiary}
          style={fieldStyles.icon}
        />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur();
          }}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textTertiary}
          secureTextEntry={!showValue}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          textContentType={textContentType}
          autoComplete={autoComplete}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          testID={testID}
          accessibilityLabel={label}
          style={[
            fieldStyles.input,
            { color: theme.colors.textPrimary },
            Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : null,
          ]}
        />
        {isValidMatch ? (
          <AppIcon
            name="check"
            size={16}
            color={theme.colors.success}
            style={fieldStyles.matchIcon}
          />
        ) : null}
        <Pressable
          onPress={() => {
            haptics.light();
            onToggleShow();
          }}
          style={fieldStyles.eyeBtn}
          accessibilityRole="button"
          accessibilityLabel={showValue ? `Hide ${label}` : `Show ${label}`}
          hitSlop={8}
          testID={toggleTestID}
        >
          <AppIcon
            name={showValue ? 'eye-off' : 'eye'}
            size={18}
            color={theme.colors.textSecondary}
          />
        </Pressable>
      </View>
      {error ? (
        <Typography
          variant="caption"
          color="danger"
          style={fieldStyles.errorText}
          testID={`${testID}-error`}
        >
          {error}
        </Typography>
      ) : null}
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    paddingLeft: 12,
    paddingRight: 4,
    minHeight: 50,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 12,
  },
  matchIcon: {
    marginRight: 4,
  },
  eyeBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    marginTop: 6,
  },
});

export function PasswordForm({
  mode,
  onSuccess,
  onBack,
  onSkip,
  subtitle,
}: PasswordFormProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const { user, setPassword, changePassword, clearError } = useAuthStore();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [touchedCurrent, setTouchedCurrent] = useState(false);
  const [touchedNew, setTouchedNew] = useState(false);
  const [touchedConfirm, setTouchedConfirm] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const [signOutOtherDevices, setSignOutOtherDevices] = useState(true);
  const [hasRecentSessionAuth, setHasRecentSessionAuth] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isChangeMode = mode === 'change';
  const biometricEnabled = biometricAuth.isEnabled();

  useEffect(() => {
    let active = true;
    const checkRecentAuth = async () => {
      if (isChangeMode) return;
      try {
        const currentUser = auth().currentUser;
        if (!currentUser) {
          if (active) setHasRecentSessionAuth(false);
          return;
        }
        const tokenRes = await currentUser.getIdTokenResult();
        const authTimeMs = tokenRes?.authTime
          ? Date.parse(tokenRes.authTime)
          : 0;
        const recent =
          Number.isFinite(authTimeMs) &&
          Date.now() - authTimeMs <= 4 * 60 * 1000;
        if (active) setHasRecentSessionAuth(recent);
      } catch {
        if (active) setHasRecentSessionAuth(false);
      }
    };
    void checkRecentAuth();
    return () => {
      active = false;
    };
  }, [isChangeMode]);

  const strength = useMemo(
    () => evaluatePasswordStrength(newPassword),
    [newPassword],
  );

  const validation = useMemo(
    () =>
      validatePasswordForm({
        mode,
        currentPassword,
        newPassword,
        confirmPassword,
      }),
    [mode, currentPassword, newPassword, confirmPassword],
  );

  const strengthColor = useMemo(() => {
    switch (strength.level) {
      case 'weak':
        return theme.colors.negative;
      case 'fair':
        return theme.colors.warning;
      case 'good':
        return theme.colors.accent;
      case 'strong':
        return theme.colors.success;
      default:
        return theme.colors.border;
    }
  }, [strength.level, theme]);

  const strengthTextColor = useMemo(() => {
    switch (strength.level) {
      case 'weak':
        return 'danger' as const;
      case 'fair':
        return 'warning' as const;
      case 'good':
        return 'accent' as const;
      case 'strong':
        return 'success' as const;
      default:
        return 'textTertiary' as const;
    }
  }, [strength.level]);

  const handleSubmit = async () => {
    setSubmitAttempted(true);
    setSubmitError(null);
    clearError();

    if (!validation.valid) {
      return;
    }

    haptics.medium();
    setIsSubmitting(true);
    try {
      if (isChangeMode) {
        await changePassword(currentPassword, newPassword, {
          signOutOtherDevices,
        });
        showToast.success(
          'Password Changed',
          signOutOtherDevices
            ? 'Your password was updated and other devices were signed out.'
            : 'Your password was updated successfully.',
        );
      } else {
        await setPassword(newPassword, { signOutOtherDevices });
        showToast.success(
          'Password Set',
          'You can now sign in with your email and password.',
        );
      }
      onSuccess();
    } catch (err: unknown) {
      const normalized = normalizeApiError(err);
      setSubmitError(normalized.message);
      showToast.error(
        isChangeMode ? 'Could Not Change Password' : 'Could Not Set Password',
        normalized.message,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const title = isChangeMode ? 'Change Password' : 'Set Password';
  const defaultSubtitle = isChangeMode
    ? 'Confirm your current password and choose a strong new password.'
    : `Create a password for ${user?.email || 'your account'} so you can sign in anytime.`;

  return (
    <GlobalBackground>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 16}
      >
        {/* Fixed Header */}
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
          {onBack ? (
            <Pressable
              onPress={() => {
                haptics.light();
                onBack();
              }}
              style={({ pressed }) => [
                styles.backBtn,
                pressed && { opacity: 0.7 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              hitSlop={8}
              testID="password-back-btn"
            >
              <AppIcon
                name="arrow-left"
                size={20}
                color={theme.colors.textPrimary}
              />
            </Pressable>
          ) : (
            <View style={styles.backPlaceholder} />
          )}

          <Typography variant="subtitle" weight="bold" color="textPrimary">
            {title}
          </Typography>

          <View style={styles.backPlaceholder} />
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 16) + 32 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formColumn}>
            <Typography
              variant="bodySm"
              color="textSecondary"
              style={styles.subtitle}
            >
              {subtitle || defaultSubtitle}
            </Typography>

            {/* Re-authentication / Security Notice */}
            <Card variant="outlined" padding={14} style={styles.noticeCard}>
              <View style={styles.noticeRow}>
                <View
                  style={[
                    styles.noticeIcon,
                    { backgroundColor: theme.colors.surfaceElevated },
                  ]}
                >
                  <AppIcon
                    name={
                      isChangeMode || hasRecentSessionAuth
                        ? 'shield-check'
                        : 'shield'
                    }
                    size={18}
                    color={
                      isChangeMode || hasRecentSessionAuth
                        ? theme.colors.success
                        : theme.colors.accent
                    }
                  />
                </View>
                <View style={styles.noticeBody}>
                  <Typography
                    variant="caption"
                    weight="bold"
                    color="textPrimary"
                  >
                    {isChangeMode
                      ? 'Re-authentication required'
                      : hasRecentSessionAuth
                        ? 'Recent sign-in verified'
                        : 'Identity verification'}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {isChangeMode
                      ? 'Your current password verifies your identity before updating.'
                      : hasRecentSessionAuth
                        ? 'Your recent Google login satisfies security verification.'
                        : 'Google verification will confirm your identity when saving.'}
                  </Typography>
                </View>
              </View>
            </Card>

            {submitError ? (
              <Card
                variant="outlined"
                padding={12}
                style={[
                  styles.errorBanner,
                  { borderColor: theme.colors.negative },
                ]}
              >
                <View style={styles.noticeRow}>
                  <AppIcon
                    name="alert-triangle"
                    size={16}
                    color={theme.colors.negative}
                  />
                  <Typography
                    variant="caption"
                    color="danger"
                    style={styles.errorBannerText}
                    testID="password-submit-error"
                  >
                    {submitError}
                  </Typography>
                </View>
              </Card>
            ) : null}

            <Card variant="outlined" padding={18} style={styles.formCard}>
              {isChangeMode ? (
                <PasswordInputField
                  label="Current Password"
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChangeText={t => {
                    setCurrentPassword(t);
                    setSubmitError(null);
                  }}
                  onBlur={() => setTouchedCurrent(true)}
                  showValue={showCurrent}
                  onToggleShow={() => setShowCurrent(v => !v)}
                  error={
                    touchedCurrent || submitAttempted
                      ? validation.errors.currentPassword
                      : undefined
                  }
                  theme={theme}
                  testID="password-current-input"
                  toggleTestID="password-current-toggle"
                  textContentType="password"
                  autoComplete="current-password"
                />
              ) : null}

              <PasswordInputField
                label="New Password"
                placeholder={`Minimum ${MIN_PASSWORD_LENGTH} characters`}
                value={newPassword}
                onChangeText={t => {
                  setNewPassword(t);
                  setSubmitError(null);
                }}
                onBlur={() => setTouchedNew(true)}
                showValue={showNew}
                onToggleShow={() => setShowNew(v => !v)}
                error={
                  touchedNew || submitAttempted || newPassword.length > 0
                    ? validation.errors.newPassword
                    : undefined
                }
                theme={theme}
                testID="password-new-input"
                toggleTestID="password-new-toggle"
                textContentType="newPassword"
                autoComplete="new-password"
              />

              {/* Strength Meter */}
              <View
                style={styles.strengthSection}
                testID="password-strength-meter"
              >
                <View style={styles.strengthHeader}>
                  <Typography variant="caption" color="textTertiary">
                    Password Strength
                  </Typography>
                  <Typography
                    variant="caption"
                    weight="bold"
                    color={strengthTextColor}
                    testID="password-strength-label"
                  >
                    {strength.label}
                  </Typography>
                </View>
                <View style={styles.strengthBarsRow}>
                  {[1, 2, 3, 4].map(step => (
                    <View
                      key={step}
                      style={[
                        styles.strengthBar,
                        {
                          backgroundColor:
                            strength.score >= step
                              ? strengthColor
                              : theme.colors.surfaceElevated,
                        },
                      ]}
                    />
                  ))}
                </View>
                <View style={styles.requirementsWrap}>
                  {[
                    {
                      met: strength.checks.minLength,
                      text: `At least ${MIN_PASSWORD_LENGTH} characters`,
                    },
                    {
                      met: strength.checks.hasUpperAndLower,
                      text: 'Upper & lowercase letters',
                    },
                    {
                      met: strength.checks.hasNumber,
                      text: 'Includes a number',
                    },
                    {
                      met: strength.checks.hasSpecial,
                      text: 'Includes a symbol',
                    },
                  ].map(req => (
                    <View key={req.text} style={styles.requirementItem}>
                      <AppIcon
                        name="check"
                        size={12}
                        color={
                          req.met
                            ? theme.colors.success
                            : theme.colors.textTertiary
                        }
                      />
                      <Typography
                        variant="caption"
                        color={req.met ? 'textPrimary' : 'textTertiary'}
                      >
                        {req.text}
                      </Typography>
                    </View>
                  ))}
                </View>
              </View>

              <PasswordInputField
                label="Confirm Password"
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChangeText={t => {
                  setConfirmPassword(t);
                  setSubmitError(null);
                }}
                onBlur={() => setTouchedConfirm(true)}
                showValue={showConfirm}
                onToggleShow={() => setShowConfirm(v => !v)}
                error={
                  touchedConfirm ||
                  submitAttempted ||
                  confirmPassword.length > 0
                    ? validation.errors.confirmPassword
                    : undefined
                }
                isValidMatch={
                  confirmPassword.length >= MIN_PASSWORD_LENGTH &&
                  newPassword === confirmPassword &&
                  !validation.errors.newPassword
                }
                theme={theme}
                testID="password-confirm-input"
                toggleTestID="password-confirm-toggle"
                textContentType="newPassword"
                autoComplete="new-password"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
              />

              {/* Sign out other devices */}
              <View style={styles.sessionToggleRow}>
                <View style={styles.sessionToggleCopy}>
                  <Typography
                    variant="bodySm"
                    weight="semibold"
                    color="textPrimary"
                  >
                    Sign out other devices
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    Revokes active sessions on your other phones and browsers.
                  </Typography>
                </View>
                <Switch
                  value={signOutOtherDevices}
                  onValueChange={val => {
                    haptics.light();
                    setSignOutOtherDevices(val);
                  }}
                  trackColor={{
                    false: theme.colors.borderStrong,
                    true: theme.colors.accent,
                  }}
                  thumbColor="#FFFFFF"
                  testID="password-signout-others-switch"
                />
              </View>

              {biometricEnabled ? (
                <Typography
                  variant="caption"
                  color="textTertiary"
                  style={styles.biometricNote}
                >
                  Biometric unlock will be disabled after saving for security
                  and can be re-enabled in Privacy & Security.
                </Typography>
              ) : null}
            </Card>

            <View style={styles.actionsWrap}>
              <Button
                title={isChangeMode ? 'Update Password' : 'Save Password'}
                onPress={handleSubmit}
                disabled={!validation.valid || isSubmitting}
                loading={isSubmitting}
                fullWidth
                size="lg"
                testID="password-submit-btn"
              />

              {onSkip ? (
                <Button
                  title="Skip for now"
                  variant="ghost"
                  onPress={() => {
                    haptics.light();
                    onSkip();
                  }}
                  disabled={isSubmitting}
                  fullWidth
                  size="md"
                  testID="password-skip-btn"
                />
              ) : null}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </GlobalBackground>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    flex: { flex: 1 },
    headerBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingBottom: 12,
      borderBottomWidth: 1,
    },
    backBtn: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: theme.colors.surfaceElevated,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    backPlaceholder: {
      width: 44,
      height: 44,
    },
    scrollContent: {
      padding: 16,
      alignItems: 'center',
    },
    formColumn: {
      width: '100%',
      maxWidth: 480,
      gap: 14,
    },
    subtitle: {
      marginTop: 4,
    },
    noticeCard: {
      borderColor: theme.colors.border,
    },
    noticeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    noticeIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    noticeBody: {
      flex: 1,
      gap: 2,
    },
    errorBanner: {
      backgroundColor: theme.colors.surface,
    },
    errorBannerText: {
      flex: 1,
    },
    formCard: {
      borderColor: theme.colors.border,
    },
    strengthSection: {
      marginBottom: 18,
      marginTop: -4,
    },
    strengthHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    strengthBarsRow: {
      flexDirection: 'row',
      gap: 6,
      marginBottom: 10,
    },
    strengthBar: {
      flex: 1,
      height: 5,
      borderRadius: 3,
    },
    requirementsWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    requirementItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      width: '48%',
    },
    sessionToggleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      gap: 12,
    },
    sessionToggleCopy: {
      flex: 1,
      gap: 2,
    },
    biometricNote: {
      marginTop: 10,
    },
    actionsWrap: {
      marginTop: 4,
      gap: 8,
    },
  });
}

export default PasswordForm;
