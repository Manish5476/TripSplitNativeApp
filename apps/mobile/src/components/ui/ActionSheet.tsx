import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '../../providers/ThemeProvider';
import AppIcon from '../common/AppIcon';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { Typography } from './Typography';
import type { Theme } from '../../theme';

export interface ActionSheetOption {
  label: string;
  subtitle?: string;
  icon?: string;
  destructive?: boolean;
  disabled?: boolean;
  onPress: () => void;
}

export interface ActionSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  options: ActionSheetOption[];
  cancelLabel?: string;
  testID?: string;
}

/**
 * Shared solid ActionSheet built on BottomSheet.
 * Minimum 48px touch rows, negative color for destructive options,
 * explicit bottom Cancel action, swipe/backdrop/back-button dismiss.
 */
export function ActionSheet({
  visible,
  onClose,
  title,
  message,
  options,
  cancelLabel = 'Cancel',
  testID = 'action-sheet',
}: ActionSheetProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={title}
      subtitle={message}
      snapPoints={['55%', '85%']}
      scrollable
      testID={testID}
    >
      <View
        style={[
          styles.optionsGroup,
          {
            backgroundColor: theme.colors.surfaceElevated,
            borderColor: theme.colors.border,
          },
        ]}
      >
        {options.map((opt, index) => (
          <React.Fragment key={`${opt.label}-${index}`}>
            {index > 0 ? (
              <View
                style={[
                  styles.divider,
                  { backgroundColor: theme.colors.border },
                ]}
              />
            ) : null}
            <Pressable
              onPress={() => {
                onClose();
                opt.onPress();
              }}
              disabled={opt.disabled}
              style={({ pressed }) => [
                styles.optionRow,
                pressed && { opacity: 0.72 },
                opt.disabled && { opacity: 0.45 },
              ]}
              accessibilityRole="button"
              accessibilityLabel={opt.label}
              testID={`${testID}-option-${index}`}
            >
              {opt.icon ? (
                <AppIcon
                  name={opt.icon as any}
                  size={19}
                  color={
                    opt.destructive
                      ? theme.colors.negative
                      : theme.colors.textPrimary
                  }
                />
              ) : null}
              <View style={styles.optionTextWrap}>
                <Typography
                  variant="body"
                  weight="semibold"
                  color={opt.destructive ? 'danger' : 'textPrimary'}
                >
                  {opt.label}
                </Typography>
                {opt.subtitle ? (
                  <Typography variant="caption" color="textSecondary">
                    {opt.subtitle}
                  </Typography>
                ) : null}
              </View>
            </Pressable>
          </React.Fragment>
        ))}
      </View>

      <Button
        title={cancelLabel}
        variant="secondary"
        onPress={onClose}
        fullWidth
        style={styles.cancelBtn}
        testID={`${testID}-cancel-btn`}
      />
    </BottomSheet>
  );
}

const createStyles = (_theme: Theme) =>
  StyleSheet.create({
    optionsGroup: {
      borderRadius: 16,
      borderWidth: 1,
      overflow: 'hidden',
      marginBottom: 12,
    },
    optionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      minHeight: 50,
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    optionTextWrap: {
      flex: 1,
      minWidth: 0,
    },
    divider: {
      height: 1,
      width: '100%',
    },
    cancelBtn: {
      marginBottom: 4,
    },
  });

export default ActionSheet;
