import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../../../../providers/ThemeProvider';
import AppIcon from '../../../../../components/common/AppIcon';
import { StatusChip } from '../../../../../components/ui';
import { getBusinessStatusDisplay } from '../../../../../utils/businessSelectors';
import { Business } from '../../../../../types/local.types';
import { haptics } from '../../../../../utils/haptics';

interface BusinessManageHeaderProps {
  business: Business;
  isOpen: boolean;
  isTogglingOpen?: boolean;
  onToggleOpen: () => void;
  onPreview: () => void;
}

export function BusinessManageHeader({
  business,
  isOpen,
  isTogglingOpen = false,
  onToggleOpen,
  onPreview,
}: BusinessManageHeaderProps) {
  const theme = useTheme();
  const statusDisplay = getBusinessStatusDisplay(business);
  const statusVariant =
    statusDisplay.tone === 'verified'
      ? 'verified'
      : statusDisplay.tone === 'danger'
        ? 'needs_updates'
        : 'under_review';

  return (
    <View style={[styles.wrapper, { borderBottomColor: theme.colors.border }]}>
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.light();
            router.back();
          }}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={[
            styles.iconBtn,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <AppIcon
            name="arrow-left"
            size={18}
            color={theme.colors.textPrimary}
          />
        </TouchableOpacity>

        <View style={styles.titleWrap}>
          <Text
            style={[styles.title, { color: theme.colors.textPrimary }]}
            numberOfLines={1}
          >
            {business.businessName}
          </Text>
          <View style={styles.metaRow}>
            <StatusChip variant={statusVariant} label={statusDisplay.label} />
            <Text
              style={[
                styles.categoryText,
                { color: theme.colors.textSecondary },
              ]}
              numberOfLines={1}
            >
              · {(business.category || 'business').replace(/_/g, ' ')}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.light();
            onPreview();
          }}
          accessibilityRole="button"
          accessibilityLabel="Preview as traveler"
          style={[
            styles.previewBtn,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <AppIcon name="eye" size={14} color={theme.colors.textPrimary} />
          <Text
            style={[styles.previewText, { color: theme.colors.textPrimary }]}
          >
            Preview
          </Text>
        </TouchableOpacity>
      </View>

      {/* Open / Closed Operational Strip */}
      <View style={styles.statusActionRow}>
        <TouchableOpacity
          activeOpacity={0.8}
          disabled={isTogglingOpen}
          onPress={() => {
            haptics.selection();
            onToggleOpen();
          }}
          accessibilityRole="switch"
          accessibilityState={{ checked: isOpen }}
          style={[
            styles.openTogglePill,
            {
              backgroundColor: theme.colors.surface,
              borderColor: isOpen
                ? `${theme.colors.positive}55`
                : theme.colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.openDot,
              {
                backgroundColor: isOpen
                  ? theme.colors.positive
                  : theme.colors.textTertiary,
              },
            ]}
          />
          <Text style={[styles.openLabel, { color: theme.colors.textPrimary }]}>
            {isOpen ? 'Open to Travelers' : 'Closed for Inquiries'}
          </Text>
          <Text
            style={[styles.switchHint, { color: theme.colors.businessAccent }]}
          >
            {isTogglingOpen ? 'Updating...' : 'Tap to switch'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderBottomWidth: 1,
    paddingBottom: 10,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
    gap: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
    flexShrink: 1,
  },
  previewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    minHeight: 36,
  },
  previewText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusActionRow: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
  openTogglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  openDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  openLabel: {
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  switchHint: {
    fontSize: 11,
    fontWeight: '700',
  },
});
