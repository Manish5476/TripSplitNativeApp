import React from 'react';
import {
  View,
  TextInput,
  Switch,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from '../ui/Typography';
import type {
  BlueprintFieldDef,
  BlueprintFormSchema,
} from '../../types/local.types';

export interface DynamicSchemaFormProps {
  schema?: BlueprintFormSchema | null;
  values: Record<string, any>;
  onChange: (nextValues: Record<string, any>) => void;
  title?: string;
  errors?: Record<string, string>;
  disabled?: boolean;
}

/**
 * Validates values against a ServiceBlueprint form schema and returns a map of
 * field keys to user-friendly validation errors.
 */
export function validateSchemaForm(
  schema: BlueprintFormSchema | null | undefined,
  values: Record<string, any>,
): Record<string, string> {
  const errs: Record<string, string> = {};
  const fields = schema?.fields ?? [];

  for (const field of fields) {
    const raw = values[field.key];
    const isEmpty =
      raw === undefined ||
      raw === null ||
      (typeof raw === 'string' && raw.trim() === '');

    if (field.required && isEmpty && field.type !== 'boolean') {
      errs[field.key] = `${field.label} is required`;
      continue;
    }

    if (isEmpty) continue;

    if (field.type === 'number') {
      const num = Number(raw);
      if (Number.isNaN(num)) {
        errs[field.key] = `${field.label} must be a valid number`;
      } else {
        if (field.min !== undefined && num < field.min) {
          errs[field.key] = `Minimum value is ${field.min}`;
        } else if (field.max !== undefined && num > field.max) {
          errs[field.key] = `Maximum value is ${field.max}`;
        }
      }
    } else if (
      field.type === 'date' &&
      typeof raw === 'string' &&
      !/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())
    ) {
      errs[field.key] = 'Use YYYY-MM-DD format';
    }
  }

  return errs;
}

export function DynamicSchemaForm({
  schema,
  values,
  onChange,
  title,
  errors,
  disabled = false,
}: DynamicSchemaFormProps) {
  const theme = useTheme();
  const fields = schema?.fields ?? [];

  if (fields.length === 0) {
    return null;
  }

  const updateField = (key: string, val: any) => {
    onChange({
      ...values,
      [key]: val,
    });
  };

  const renderField = (field: BlueprintFieldDef) => {
    const value = values[field.key];
    const explicitError = errors?.[field.key];

    let rangeHint: string | undefined;
    if (
      field.type === 'number' &&
      (field.min !== undefined || field.max !== undefined)
    ) {
      if (field.min !== undefined && field.max !== undefined) {
        rangeHint = `Range: ${field.min} – ${field.max}${field.unit ? ` ${field.unit}` : ''}`;
      } else if (field.min !== undefined) {
        rangeHint = `Min: ${field.min}${field.unit ? ` ${field.unit}` : ''}`;
      } else if (field.max !== undefined) {
        rangeHint = `Max: ${field.max}${field.unit ? ` ${field.unit}` : ''}`;
      }
    }

    if (field.type === 'boolean') {
      return (
        <View
          key={field.key}
          style={[
            styles.booleanRow,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View style={styles.booleanLabelCol}>
            <Typography variant="bodySm" weight="semibold" color="textPrimary">
              {field.label}
              {field.required ? ' *' : ''}
            </Typography>
            {field.unit ? (
              <Typography variant="caption" color="textTertiary">
                {field.unit}
              </Typography>
            ) : null}
          </View>
          <Switch
            value={Boolean(value)}
            onValueChange={next => updateField(field.key, next)}
            disabled={disabled}
            trackColor={{
              false: theme.colors.border,
              true: theme.colors.primary,
            }}
          />
        </View>
      );
    }

    if (field.type === 'enum') {
      const options = field.options ?? [];
      return (
        <View key={field.key} style={styles.fieldGroup}>
          <Typography
            variant="caption"
            weight="semibold"
            color="textSecondary"
            style={styles.label}
          >
            {field.label}
            {field.required ? ' *' : ''}
          </Typography>
          <View style={styles.enumRow}>
            {options.map(opt => {
              const selected = value === opt;
              return (
                <TouchableOpacity
                  key={opt}
                  disabled={disabled}
                  onPress={() =>
                    updateField(field.key, selected ? undefined : opt)
                  }
                  activeOpacity={0.75}
                  style={[
                    styles.enumPill,
                    {
                      backgroundColor: selected
                        ? theme.colors.primaryBg
                        : theme.colors.surface,
                      borderColor: selected
                        ? theme.colors.primary
                        : theme.colors.border,
                    },
                  ]}
                >
                  <Typography
                    variant="caption"
                    weight={selected ? 'bold' : 'medium'}
                    color={selected ? 'primary' : 'textPrimary'}
                  >
                    {opt}
                  </Typography>
                </TouchableOpacity>
              );
            })}
          </View>
          {explicitError ? (
            <Typography variant="caption" color="danger" style={styles.hint}>
              {explicitError}
            </Typography>
          ) : null}
        </View>
      );
    }

    const isNumeric = field.type === 'number';
    const isDate = field.type === 'date';
    const displayValue =
      value === undefined || value === null ? '' : String(value);

    return (
      <View key={field.key} style={styles.fieldGroup}>
        <View style={styles.labelRow}>
          <Typography variant="caption" weight="semibold" color="textSecondary">
            {field.label}
            {field.required ? ' *' : ''}
          </Typography>
          {field.unit ? (
            <Typography variant="caption" color="textTertiary">
              ({field.unit})
            </Typography>
          ) : null}
        </View>

        <TextInput
          editable={!disabled}
          value={displayValue}
          onChangeText={txt => {
            if (isNumeric) {
              if (txt.trim() === '') {
                updateField(field.key, undefined);
              } else {
                const parsed = Number(txt);
                updateField(field.key, Number.isNaN(parsed) ? txt : parsed);
              }
            } else {
              updateField(field.key, txt);
            }
          }}
          keyboardType={isNumeric ? 'numeric' : 'default'}
          placeholder={
            isDate ? 'YYYY-MM-DD' : `Enter ${field.label.toLowerCase()}`
          }
          placeholderTextColor={theme.colors.textTertiary}
          style={[
            styles.input,
            {
              backgroundColor: theme.colors.surface,
              borderColor: explicitError
                ? theme.colors.danger
                : theme.colors.border,
              color: theme.colors.textPrimary,
            },
          ]}
        />

        {explicitError ? (
          <Typography variant="caption" color="danger" style={styles.hint}>
            {explicitError}
          </Typography>
        ) : rangeHint ? (
          <Typography
            variant="caption"
            color="textTertiary"
            style={styles.hint}
          >
            {rangeHint}
          </Typography>
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {title ? (
        <Typography
          variant="subtitle"
          weight="bold"
          color="textPrimary"
          style={styles.title}
        >
          {title}
        </Typography>
      ) : null}
      {fields.map(renderField)}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  title: {
    marginBottom: 2,
  },
  fieldGroup: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    marginBottom: 2,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  booleanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  booleanLabelCol: {
    flex: 1,
    paddingRight: 12,
  },
  enumRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  enumPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  hint: {
    marginTop: 2,
  },
});
