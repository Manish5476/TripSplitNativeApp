// src/components/trips/planner/WizardForms.tsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useTheme } from '../../../providers/ThemeProvider';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { format, isValid } from 'date-fns';
import AppIcon from '../../common/AppIcon';
import GlobalLoader from '../../common/GlobalLoader';
import { haptics } from '../../../utils/haptics';
import type { Theme } from '../../../theme';

export interface FieldConfig {
  key: string;
  label: string;
  icon: string;
  placeholder: string;
  type?: 'text' | 'date' | 'time' | 'select' | 'number';
  options?: string[];
  halfWidth?: boolean;
  multiline?: boolean;
}

export interface WizardProps {
  visible: boolean;
  title: string;
  icon: string;
  iconColor: string;
  fields: FieldConfig[];
  onClose: () => void;
  onSave: (values: Record<string, string>) => void;
  isLoading?: boolean;
  initialValues?: Record<string, string>;
}

const REQUIRED_FIELDS = [
  'item',
  'name',
  'airline',
  'hotelName',
  'destination',
  'total',
];

export function PremiumWizardForm({
  visible,
  title,
  icon,
  iconColor,
  fields,
  onClose,
  onSave,
  isLoading,
  initialValues,
}: WizardProps) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  const [values, setValues] = useState<Record<string, string>>({});
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState<{
    key: string;
    mode: 'date' | 'time';
  } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!visible) return;
    const next: Record<string, string> = initialValues
      ? { ...initialValues }
      : {};
    fields.forEach(f => {
      if (f.type === 'select' && f.options?.length && !next[f.key]) {
        next[f.key] = f.options[0];
      }
    });
    setValues(next);
    setErrors({});
    setFocusedField(null);
    setShowPicker(null);
  }, [visible, initialValues, fields]);

  const validateField = (key: string, value: string): string | null => {
    const field = fields.find(f => f.key === key);
    if (!field) return null;

    if (REQUIRED_FIELDS.includes(key) && !value.trim()) {
      return `${field.label} is required`;
    }
    if (field.type === 'number' && value && isNaN(parseFloat(value))) {
      return 'Please enter a valid number';
    }
    return null;
  };

  const validateAll = (): boolean => {
    const newErrors: Record<string, string> = {};
    let hasError = false;

    fields.forEach(field => {
      const value = values[field.key] || '';
      const error = validateField(field.key, value);
      if (error) {
        newErrors[field.key] = error;
        hasError = true;
      }
    });

    setErrors(newErrors);
    return !hasError;
  };

  const handleSave = () => {
    if (!validateAll()) {
      haptics.warning();
      return;
    }
    haptics.success();
    onSave(values);
  };

  const setFieldValue = (key: string, val: string) => {
    setValues(prev => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const onPickerChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === 'android') setShowPicker(null);
    if (event.type === 'dismissed' || !selectedDate || !showPicker) return;

    if (showPicker.mode === 'date') {
      setFieldValue(showPicker.key, selectedDate.toISOString());
    } else {
      const timeStr = `${String(selectedDate.getHours()).padStart(2, '0')}:${String(
        selectedDate.getMinutes(),
      ).padStart(2, '0')}`;
      setFieldValue(showPicker.key, timeStr);
    }
    if (Platform.OS === 'ios') setShowPicker(null);
  };

  const styles = useMemo(
    () => createStyles(theme, isDesktop),
    [theme, isDesktop],
  );

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalOverlay}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <Animated.View
          entering={isDesktop ? ZoomIn.duration(160) : FadeIn.duration(160)}
          style={styles.modalContainer}
        >
          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={styles.headerLeft}>
              <View
                style={[styles.iconAura, { backgroundColor: `${iconColor}14` }]}
              >
                <AppIcon name={icon as any} size={15} color={iconColor} />
              </View>
              <Text style={styles.modalTitle} numberOfLines={1}>
                {title}
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              style={({ pressed }) => [
                styles.closeBtn,
                pressed && styles.pressedState,
              ]}
              hitSlop={10}
            >
              <AppIcon name="x" size={14} color={theme.colors.textSecondary} />
            </Pressable>
          </View>

          {/* Fields List */}
          <ScrollView
            style={styles.modalBody}
            contentContainerStyle={styles.modalBodyContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.fieldsGrid}>
              {fields.map(field => {
                const val = values[field.key] || '';
                const error = errors[field.key];
                const isFocused = focusedField === field.key;

                if (field.type === 'select') {
                  return (
                    <View
                      key={field.key}
                      style={[
                        styles.fieldWrapper,
                        field.halfWidth && styles.fieldHalf,
                      ]}
                    >
                      <Text style={styles.fieldLabel}>{field.label}</Text>
                      <View style={styles.selectOptionsRow}>
                        {field.options?.map(opt => {
                          const isSelected = val === opt;
                          return (
                            <Pressable
                              key={opt}
                              onPress={() => setFieldValue(field.key, opt)}
                              style={[
                                styles.selectPill,
                                isSelected && styles.selectPillActive,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.selectPillText,
                                  isSelected && styles.selectPillTextActive,
                                ]}
                              >
                                {opt}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>
                  );
                }

                if (field.type === 'date' || field.type === 'time') {
                  let displayVal = val;
                  if (field.type === 'date' && val) {
                    const d = new Date(val);
                    if (isValid(d)) displayVal = format(d, 'EEE, MMM d, yyyy');
                  }

                  return (
                    <View
                      key={field.key}
                      style={[
                        styles.fieldWrapper,
                        field.halfWidth && styles.fieldHalf,
                      ]}
                    >
                      <Text style={styles.fieldLabel}>{field.label}</Text>
                      <Pressable
                        onPress={() =>
                          setShowPicker({
                            key: field.key,
                            mode: field.type as 'date' | 'time',
                          })
                        }
                        style={[
                          styles.inputContainer,
                          error && styles.inputError,
                        ]}
                      >
                        <AppIcon
                          name={field.icon as any}
                          size={13}
                          color={theme.colors.textTertiary}
                        />
                        <Text
                          style={[
                            styles.inputText,
                            !displayVal && { color: theme.colors.textTertiary },
                          ]}
                        >
                          {displayVal || field.placeholder}
                        </Text>
                      </Pressable>
                      {error ? (
                        <Text style={styles.errorText}>{error}</Text>
                      ) : null}
                    </View>
                  );
                }

                return (
                  <View
                    key={field.key}
                    style={[
                      styles.fieldWrapper,
                      field.halfWidth && styles.fieldHalf,
                    ]}
                  >
                    <Text style={styles.fieldLabel}>{field.label}</Text>
                    <View
                      style={[
                        styles.inputContainer,
                        isFocused && styles.inputFocused,
                        error && styles.inputError,
                        field.multiline && styles.inputMultiline,
                      ]}
                    >
                      <AppIcon
                        name={field.icon as any}
                        size={13}
                        color={
                          isFocused
                            ? theme.colors.primary
                            : theme.colors.textTertiary
                        }
                      />
                      <TextInput
                        style={[
                          styles.textInputField,
                          field.multiline && {
                            height: 60,
                            textAlignVertical: 'top',
                          },
                        ]}
                        placeholder={field.placeholder}
                        placeholderTextColor={theme.colors.textTertiary}
                        value={val}
                        onChangeText={t => setFieldValue(field.key, t)}
                        onFocus={() => setFocusedField(field.key)}
                        onBlur={() => setFocusedField(null)}
                        keyboardType={
                          field.type === 'number' ? 'numeric' : 'default'
                        }
                        multiline={field.multiline}
                      />
                    </View>
                    {error ? (
                      <Text style={styles.errorText}>{error}</Text>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </ScrollView>

          {/* Footer Actions */}
          <View style={styles.modalFooter}>
            <Pressable
              onPress={onClose}
              disabled={isLoading}
              style={({ pressed }) => [
                styles.footerCancelBtn,
                pressed && styles.pressedState,
              ]}
            >
              <Text style={styles.footerCancelText}>Cancel</Text>
            </Pressable>

            <Pressable
              onPress={handleSave}
              disabled={isLoading}
              style={({ pressed }) => [
                styles.footerSaveBtn,
                isLoading && { opacity: 0.7 },
                pressed && styles.pressedState,
              ]}
            >
              {isLoading ? (
                <GlobalLoader variant="inline" size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.footerSaveText}>Save</Text>
              )}
            </Pressable>
          </View>

          {/* Native Date Picker */}
          {showPicker && (
            <DateTimePicker
              value={
                values[showPicker.key] &&
                isValid(new Date(values[showPicker.key]))
                  ? new Date(values[showPicker.key])
                  : new Date()
              }
              mode={showPicker.mode}
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onPickerChange}
            />
          )}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const createStyles = (theme: Theme, isDesktop: boolean) =>
  StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.45)',
      justifyContent: isDesktop ? 'center' : 'flex-end',
      alignItems: 'center',
      padding: isDesktop ? 20 : 0,
    },
    modalContainer: {
      width: isDesktop ? 480 : '100%',
      maxHeight: isDesktop ? '85%' : '88%',
      backgroundColor: theme.colors.surface,
      borderRadius: isDesktop ? 16 : 0,
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
      borderWidth: isDesktop ? 1 : 0,
      borderColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.08)'
        : 'rgba(0, 0, 0, 0.06)',
      overflow: 'hidden',
      ...Platform.select({
        web: {
          boxShadow: '0 8px 32px rgba(0,0,0,0.24)',
        } as any,
        default: {},
      }),
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.06)'
        : 'rgba(0, 0, 0, 0.04)',
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flex: 1,
    },
    iconAura: {
      width: 28,
      height: 28,
      borderRadius: 7,
      alignItems: 'center',
      justifyContent: 'center',
    },
    modalTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.colors.textPrimary,
    },
    closeBtn: {
      width: 28,
      height: 28,
      borderRadius: 7,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.05)'
        : 'rgba(0, 0, 0, 0.03)',
    },
    pressedState: {
      opacity: 0.7,
      transform: [{ scale: 0.97 }],
    },

    // Body
    modalBody: {
      flexGrow: 0,
    },
    modalBodyContent: {
      padding: 16,
    },
    fieldsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    fieldWrapper: {
      width: '100%',
      gap: 4,
    },
    fieldHalf: {
      width: isDesktop ? '48%' : '100%',
    },
    fieldLabel: {
      fontSize: 11,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      height: 38,
      paddingHorizontal: 10,
      borderRadius: 8,
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.03)'
        : 'rgba(0, 0, 0, 0.02)',
      borderWidth: 1,
      borderColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.08)'
        : 'rgba(0, 0, 0, 0.08)',
    },
    inputMultiline: {
      height: 'auto',
      minHeight: 68,
      alignItems: 'flex-start',
      paddingVertical: 8,
    },
    inputFocused: {
      borderColor: theme.colors.primary,
      backgroundColor: `${theme.colors.primary}06`,
    },
    inputError: {
      borderColor: theme.colors.danger,
    },
    textInputField: {
      flex: 1,
      fontSize: 13,
      color: theme.colors.textPrimary,
      padding: 0,
    },
    inputText: {
      fontSize: 13,
      color: theme.colors.textPrimary,
    },
    errorText: {
      fontSize: 10,
      color: theme.colors.danger,
      marginTop: 2,
    },

    // Select Pills
    selectOptionsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      paddingTop: 2,
    },
    selectPill: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 6,
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.04)'
        : 'rgba(0, 0, 0, 0.04)',
      borderWidth: 1,
      borderColor: 'transparent',
    },
    selectPillActive: {
      backgroundColor: `${theme.colors.primary}12`,
      borderColor: theme.colors.primary,
    },
    selectPillText: {
      fontSize: 11,
      fontWeight: '500',
      color: theme.colors.textSecondary,
    },
    selectPillTextActive: {
      fontWeight: '600',
      color: theme.colors.primary,
    },

    // Footer
    modalFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 8,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderTopWidth: 1,
      borderTopColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.06)'
        : 'rgba(0, 0, 0, 0.04)',
    },
    footerCancelBtn: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 8,
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.05)'
        : 'rgba(0, 0, 0, 0.04)',
    },
    footerCancelText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    footerSaveBtn: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 8,
      backgroundColor: theme.colors.primary,
      minWidth: 64,
      alignItems: 'center',
    },
    footerSaveText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#FFFFFF',
    },
  });
