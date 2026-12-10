import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../providers/ThemeProvider';
import AppIcon from '../common/AppIcon';
import { useMasterBootstrap } from '../../hooks/useLocal';
import {
  getPriceUnitsForServiceType,
  type MasterUnitOption,
} from '../../constants/serviceCatalog';
import { haptics } from '../../utils/haptics';

interface MasterUnitDropdownProps {
  value: string;
  onChange: (unit: string) => void;
  serviceType?: string;
  businessCategory?: string;
  placeholder?: string;
  /** Expand options inline instead of mounting a nested Modal inside a BottomSheet. */
  inline?: boolean;
}

/**
 * Master-data-controlled pricing unit dropdown.
 * Prevents arbitrary free-text units and synchronizes with `/api/v1/master/bootstrap`.
 */
export function MasterUnitDropdown({
  value,
  onChange,
  serviceType,
  businessCategory,
  placeholder = 'Select billing unit',
  inline = false,
}: MasterUnitDropdownProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [visible, setVisible] = useState(false);
  const [showAllMasterUnits, setShowAllMasterUnits] = useState(false);
  const { activePriceUnits, getOptionById, resolveLabel } =
    useMasterBootstrap();

  const allMasterUnits = useMemo<MasterUnitOption[]>(
    () =>
      activePriceUnits.map(item => ({
        slug: String(item.slug || item.name || ''),
        name: resolveLabel(
          item,
          undefined,
          String(item.name || item.slug || ''),
        ),
        description: String(item.description || ''),
        serviceTypes: Array.isArray(item.metadata?.serviceTypes)
          ? item.metadata.serviceTypes
          : [],
        categories: Array.isArray(item.metadata?.categories)
          ? item.metadata.categories
          : undefined,
      })),
    [activePriceUnits, resolveLabel],
  );

  const mappedOptions = useMemo(
    () =>
      getPriceUnitsForServiceType(
        serviceType,
        businessCategory,
        allMasterUnits,
      ),
    [serviceType, businessCategory, allMasterUnits],
  );

  const displayedOptions = showAllMasterUnits ? allMasterUnits : mappedOptions;

  const resolvedCurrentLabel = useMemo(() => {
    if (!value) return '';
    const byNameOrSlug =
      allMasterUnits.find(
        u =>
          u.name.toLowerCase() === value.trim().toLowerCase() ||
          u.slug.toLowerCase() === value.trim().toLowerCase(),
      ) ||
      getOptionById(
        value.trim().toLowerCase().replace(/\s+/g, '_'),
        'price_units',
      );
    return byNameOrSlug
      ? resolveLabel(byNameOrSlug as any, undefined, value)
      : value;
  }, [value, allMasterUnits, getOptionById, resolveLabel]);

  const dropdownContent = (
    <>
      <View style={styles.scopeToggleRow}>
        <Pressable
          onPress={() => setShowAllMasterUnits(false)}
          style={[
            styles.scopeChip,
            {
              backgroundColor: !showAllMasterUnits
                ? theme.colors.primaryBg
                : theme.colors.surfaceMuted,
              borderColor: !showAllMasterUnits
                ? theme.colors.primary
                : theme.colors.border,
            },
          ]}
        >
          <Text
            style={[
              styles.scopeChipText,
              {
                color: !showAllMasterUnits
                  ? theme.colors.primary
                  : theme.colors.textSecondary,
              },
            ]}
          >
            Recommended ({mappedOptions.length})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setShowAllMasterUnits(true)}
          style={[
            styles.scopeChip,
            {
              backgroundColor: showAllMasterUnits
                ? theme.colors.primaryBg
                : theme.colors.surfaceMuted,
              borderColor: showAllMasterUnits
                ? theme.colors.primary
                : theme.colors.border,
            },
          ]}
        >
          <Text
            style={[
              styles.scopeChipText,
              {
                color: showAllMasterUnits
                  ? theme.colors.primary
                  : theme.colors.textSecondary,
              },
            ]}
          >
            All Master Units ({allMasterUnits.length})
          </Text>
        </Pressable>
      </View>

      <ScrollView
        style={inline ? styles.inlineListScroll : styles.listScroll}
        nestedScrollEnabled={inline}
        showsVerticalScrollIndicator={false}
      >
        {displayedOptions.map(opt => {
          const selected =
            value.trim().toLowerCase() === opt.name.toLowerCase();
          return (
            <Pressable
              key={opt.slug || opt.name}
              onPress={() => {
                haptics.selection();
                onChange(opt.name);
                setVisible(false);
              }}
              style={[
                styles.optionRow,
                {
                  backgroundColor: selected
                    ? theme.colors.primaryBg
                    : 'transparent',
                  borderColor: selected
                    ? theme.colors.primary
                    : theme.colors.borderLight,
                },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.optionTitle,
                    {
                      color: selected
                        ? theme.colors.primary
                        : theme.colors.textPrimary,
                    },
                  ]}
                >
                  {opt.name}
                </Text>
                {opt.description ? (
                  <Text
                    style={[
                      styles.optionDesc,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    {opt.description}
                  </Text>
                ) : null}
              </View>
              {selected ? (
                <AppIcon name="check" size={18} color={theme.colors.primary} />
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </>
  );

  return (
    <>
      <Pressable
        onPress={() => {
          haptics.selection();
          if (inline) {
            setVisible(prev => !prev);
            return;
          }
          setShowAllMasterUnits(false);
          setVisible(true);
        }}
        accessibilityRole="button"
        accessibilityLabel="Select master billing unit"
        style={[
          styles.trigger,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <View style={styles.triggerLeft}>
          <AppIcon name="tag" size={14} color={theme.colors.primary} />
          <Text
            style={[
              styles.triggerText,
              {
                color: value
                  ? theme.colors.textPrimary
                  : theme.colors.textTertiary,
              },
            ]}
            numberOfLines={1}
          >
            {resolvedCurrentLabel || placeholder}
          </Text>
        </View>
        <AppIcon
          name={inline && visible ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={theme.colors.textTertiary}
        />
      </Pressable>

      {inline && visible ? (
        <View
          style={[
            styles.inlineDropdown,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            },
          ]}
        >
          {dropdownContent}
        </View>
      ) : null}

      {!inline ? (
        <Modal
          visible={visible}
          transparent
          animationType="slide"
          onRequestClose={() => setVisible(false)}
        >
          <Pressable style={styles.backdrop} onPress={() => setVisible(false)}>
            <Pressable
              onPress={() => {}}
              style={[
                styles.sheet,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  paddingBottom: Math.max(insets.bottom, 16) + 8,
                },
              ]}
            >
              <View style={styles.sheetHeader}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.sheetTitle,
                      { color: theme.colors.textPrimary },
                    ]}
                  >
                    Select Standardized Billing Unit
                  </Text>
                  <Text
                    style={[
                      styles.sheetSubtitle,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    Managed by Master Catalog for consistent pricing
                  </Text>
                </View>
                <Pressable
                  onPress={() => setVisible(false)}
                  hitSlop={10}
                  accessibilityLabel="Close unit picker"
                >
                  <AppIcon
                    name="x"
                    size={20}
                    color={theme.colors.textSecondary}
                  />
                </Pressable>
              </View>
              {dropdownContent}
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  triggerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  triggerText: {
    fontSize: 14,
    fontWeight: '600',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 18,
    maxHeight: '72%',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  sheetSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  scopeToggleRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  scopeChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  scopeChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  listScroll: {
    maxHeight: 340,
  },
  inlineDropdown: {
    marginTop: 8,
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
  },
  inlineListScroll: {
    maxHeight: 200,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  optionDesc: {
    fontSize: 12,
    marginTop: 2,
  },
});
