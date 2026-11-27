import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Typography } from '../ui/Typography';
import { useTheme } from '../../providers/ThemeProvider';
import type { Theme } from '../../theme';

export interface TwoFactorCodeInputProps {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (code: string) => void;
  error?: string | null;
  disabled?: boolean;
  autoFocus?: boolean;
  testID?: string;
}

const CODE_LENGTH = 6;

/**
 * 6-digit authenticator code input with paste support, auto-focus, auto-submit
 * on the 6th digit, and explicit SMS one-time-code autofill suppression.
 */
export function TwoFactorCodeInput({
  value,
  onChange,
  onComplete,
  error,
  disabled = false,
  autoFocus = true,
  testID = 'totp-code-input',
}: TwoFactorCodeInputProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const inputRef = useRef<TextInput>(null);
  const [focused, setFocused] = useState(false);
  const lastCompletedRef = useRef<string | null>(null);

  const digits = useMemo(
    () => value.replace(/\D/g, '').slice(0, CODE_LENGTH),
    [value],
  );

  useEffect(() => {
    if (digits.length < CODE_LENGTH) {
      lastCompletedRef.current = null;
    }
  }, [digits]);

  useEffect(() => {
    if (!autoFocus || disabled) return;
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 120);
    return () => clearTimeout(timer);
  }, [autoFocus, disabled]);

  const handleChangeText = (raw: string) => {
    const cleaned = raw.replace(/\D/g, '').slice(0, CODE_LENGTH);
    onChange(cleaned);
    if (
      cleaned.length === CODE_LENGTH &&
      onComplete &&
      lastCompletedRef.current !== cleaned
    ) {
      lastCompletedRef.current = cleaned;
      onComplete(cleaned);
    }
  };

  return (
    <View style={styles.wrapper}>
      <Pressable
        onPress={() => {
          if (!disabled) {
            inputRef.current?.focus();
          }
        }}
        accessible={false}
        style={styles.container}
      >
        <View style={styles.boxesRow} pointerEvents="none">
          {Array.from({ length: CODE_LENGTH }).map((_, index) => {
            const char = digits[index] || '';
            const isActiveCell =
              focused &&
              !disabled &&
              (index === digits.length ||
                (digits.length === CODE_LENGTH && index === CODE_LENGTH - 1));
            const borderColor = error
              ? theme.colors.negative
              : isActiveCell
                ? theme.colors.accent
                : char
                  ? theme.colors.textTertiary
                  : theme.colors.border;

            return (
              <View
                key={index}
                style={[
                  styles.cell,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderColor,
                    borderWidth: isActiveCell || error ? 1.5 : 1,
                  },
                ]}
              >
                <Typography
                  variant="title"
                  weight="bold"
                  color={char ? 'textPrimary' : 'textTertiary'}
                  style={styles.digitText}
                >
                  {char || '•'}
                </Typography>
              </View>
            );
          })}
        </View>

        <TextInput
          ref={inputRef}
          value={digits}
          onChangeText={handleChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          editable={!disabled}
          keyboardType="number-pad"
          returnKeyType="done"
          maxLength={CODE_LENGTH}
          autoFocus={autoFocus}
          autoCorrect={false}
          spellCheck={false}
          // Explicitly disable SMS OTP autofill for TOTP authenticator codes
          autoComplete="off"
          textContentType="none"
          importantForAutofill="no"
          caretHidden
          contextMenuHidden={false}
          style={styles.hiddenInput}
          accessibilityLabel="6-digit authenticator verification code"
          testID={testID}
        />
      </Pressable>

      {error ? (
        <Typography
          variant="caption"
          color="danger"
          style={styles.errorText}
          testID={`${testID}-error`}
        >
          {error}
        </Typography>
      ) : null}
    </View>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    wrapper: {
      width: '100%',
    },
    container: {
      position: 'relative',
      width: '100%',
    },
    boxesRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 8,
    },
    cell: {
      flex: 1,
      height: 56,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    digitText: {
      fontSize: 22,
      textAlign: 'center',
    },
    hiddenInput: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      opacity: 0.02,
      color: theme.colors.textPrimary,
      fontSize: 20,
    },
    errorText: {
      marginTop: 8,
      textAlign: 'center',
    },
  });

export default TwoFactorCodeInput;
