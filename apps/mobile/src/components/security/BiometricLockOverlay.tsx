import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AppIcon from '../common/AppIcon';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Typography } from '../ui/Typography';
import { useTheme } from '../../providers/ThemeProvider';
import type { Theme } from '../../theme';
import type { BiometricAuthStatus } from '../../services/biometrics/biometricAuth';
import { haptics } from '../../utils/haptics';

export interface BiometricLockOverlayProps {
  visible: boolean;
  isChecking: boolean;
  status: BiometricAuthStatus | 'idle';
  statusMessage: string | null;
  biometryLabel: string;
  userEmail?: string;
  canUsePasswordFallback: boolean;
  onUnlockBiometric: () => Promise<boolean>;
  onUnlockPassword: (password: string) => Promise<boolean>;
  onSignOut: () => Promise<void>;
}

/**
 * Full-screen security gate covering the active navigation stack while locked.
 * Blocks Android hardware back, auto-prompts biometrics once per lock cycle,
 * handles lockout/BIOMETRY_CURRENT_SET invalidation, and supports password fallback.
 */
export function BiometricLockOverlay({
  visible,
  isChecking,
  status,
  statusMessage,
  biometryLabel,
  userEmail,
  canUsePasswordFallback,
  onUnlockBiometric,
  onUnlockPassword,
  onSignOut,
}: BiometricLockOverlayProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [password, setPassword] = useState('');
  const [showPasswordText, setShowPasswordText] = useState(false);
  const hasAutoPromptedRef = useRef(false);

  const isInvalidated = status === 'biometrics_changed';
  const isLockout = status === 'lockout';

  useEffect(() => {
    if (!visible) {
      hasAutoPromptedRef.current = false;
      setShowPasswordForm(false);
      setPassword('');
      setShowPasswordText(false);
      return;
    }

    if (
      !hasAutoPromptedRef.current &&
      status !== 'biometrics_changed' &&
      status !== 'lockout' &&
      status !== 'not_enrolled'
    ) {
      hasAutoPromptedRef.current = true;
      void onUnlockBiometric();
    }
  }, [visible, status, onUnlockBiometric]);

  useEffect(() => {
    if (!visible || Platform.OS !== 'android') {
      return;
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [visible]);

  if (!visible) {
    return null;
  }

  const handlePasswordSubmit = async () => {
    if (!password) return;
    haptics.medium();
    const ok = await onUnlockPassword(password);
    if (ok) {
      setPassword('');
      setShowPasswordForm(false);
    }
  };

  const bannerTone =
    isInvalidated || isLockout || status === 'failed'
      ? 'danger'
      : ('textSecondary' as const);

  return (
    <View
      style={[
        styles.overlay,
        {
          backgroundColor: theme.colors.background,
          paddingTop: insets.top + 24,
          paddingBottom: insets.bottom + 24,
        },
      ]}
      accessibilityViewIsModal
      testID="biometric-lock-overlay"
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Card variant="outlined" padding={24} style={styles.card}>
            <View
              style={[
                styles.iconBadge,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: isInvalidated
                    ? theme.colors.negative
                    : theme.colors.border,
                },
              ]}
            >
              <AppIcon
                name={isInvalidated ? 'alert-triangle' : 'lock'}
                size={28}
                color={
                  isInvalidated ? theme.colors.negative : theme.colors.accent
                }
              />
            </View>

            <Typography
              variant="h2"
              weight="bold"
              color="textPrimary"
              align="center"
              style={styles.title}
            >
              {isInvalidated ? 'Biometrics Changed' : 'TripSplit is Locked'}
            </Typography>

            {userEmail ? (
              <Typography
                variant="caption"
                color="textTertiary"
                align="center"
                style={styles.email}
              >
                {userEmail}
              </Typography>
            ) : null}

            <Typography
              variant="bodySm"
              color={bannerTone}
              align="center"
              style={styles.message}
              testID="biometric-lock-message"
            >
              {statusMessage ||
                `Verify with ${biometryLabel} to resume accessing your trips and balances.`}
            </Typography>

            {showPasswordForm && canUsePasswordFallback ? (
              <View style={styles.passwordSection}>
                <View
                  style={[
                    styles.inputBox,
                    {
                      backgroundColor: theme.colors.surfaceElevated,
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <AppIcon
                    name="lock"
                    size={16}
                    color={theme.colors.textTertiary}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Enter account password"
                    placeholderTextColor={theme.colors.textTertiary}
                    secureTextEntry={!showPasswordText}
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="done"
                    onSubmitEditing={() => void handlePasswordSubmit()}
                    style={[styles.input, { color: theme.colors.textPrimary }]}
                    testID="biometric-fallback-password-input"
                  />
                  <Pressable
                    onPress={() => setShowPasswordText(v => !v)}
                    style={styles.eyeBtn}
                    accessibilityRole="button"
                    accessibilityLabel={
                      showPasswordText ? 'Hide password' : 'Show password'
                    }
                    hitSlop={8}
                  >
                    <AppIcon
                      name={showPasswordText ? 'eye-off' : 'eye'}
                      size={18}
                      color={theme.colors.textSecondary}
                    />
                  </Pressable>
                </View>

                <Button
                  title="Unlock with Password"
                  onPress={() => void handlePasswordSubmit()}
                  disabled={!password || isChecking}
                  loading={isChecking}
                  fullWidth
                  size="md"
                  testID="biometric-fallback-submit-btn"
                />
              </View>
            ) : null}

            <View style={styles.actions}>
              {!isInvalidated ? (
                <Button
                  title={`Unlock with ${biometryLabel}`}
                  onPress={() => {
                    haptics.medium();
                    void onUnlockBiometric();
                  }}
                  loading={isChecking && !showPasswordForm}
                  disabled={isChecking}
                  fullWidth
                  size="lg"
                  testID="biometric-unlock-btn"
                />
              ) : null}

              {canUsePasswordFallback && !showPasswordForm ? (
                <Button
                  title="Use Password"
                  variant={isInvalidated ? 'primary' : 'secondary'}
                  onPress={() => {
                    haptics.light();
                    setShowPasswordForm(true);
                  }}
                  disabled={isChecking}
                  fullWidth
                  size="md"
                  testID="biometric-use-password-btn"
                />
              ) : null}

              <Button
                title={
                  isInvalidated && !canUsePasswordFallback
                    ? 'Sign In Again'
                    : 'Sign Out'
                }
                variant={
                  isInvalidated && !canUsePasswordFallback ? 'primary' : 'ghost'
                }
                onPress={() => {
                  haptics.light();
                  void onSignOut();
                }}
                disabled={isChecking}
                fullWidth
                size="md"
                testID="biometric-signout-btn"
              />
            </View>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    flex: { flex: 1 },
    overlay: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      zIndex: 9999,
      elevation: 9999,
      paddingHorizontal: 20,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    card: {
      width: '100%',
      maxWidth: 420,
      alignItems: 'center',
      borderColor: theme.colors.border,
    },
    iconBadge: {
      width: 64,
      height: 64,
      borderRadius: 32,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 16,
    },
    title: {
      marginBottom: 6,
    },
    email: {
      marginBottom: 10,
    },
    message: {
      marginBottom: 20,
    },
    passwordSection: {
      width: '100%',
      gap: 12,
      marginBottom: 14,
    },
    inputBox: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderRadius: 14,
      paddingLeft: 12,
      paddingRight: 4,
      minHeight: 48,
    },
    inputIcon: {
      marginRight: 8,
    },
    input: {
      flex: 1,
      fontSize: 15,
      paddingVertical: 10,
    },
    eyeBtn: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actions: {
      width: '100%',
      gap: 10,
    },
  });
}

export default BiometricLockOverlay;
