import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../../../../providers/ThemeProvider';
import { Business } from '../../../../../types/local.types';
import {
  Card,
  ChecklistRow,
  SectionHeader,
  StatusChip,
} from '../../../../../components/ui';
import { showConfirmDialog } from '../../../../../utils/dialog';
import { getBusinessStatusDisplay } from '../../../../../utils/businessSelectors';

interface SettingsTabProps {
  business: Business;
  isOpen: boolean;
  onToggleOpen: (nextOpen: boolean) => void;
  onToggleBusinessActive: (nextStatus: 'active' | 'inactive') => void;
  onRequestVerification: () => void;
  isUpdating?: boolean;
  isRequestingVerification?: boolean;
}

export function SettingsTab({
  business,
  isOpen,
  onToggleOpen,
  onToggleBusinessActive,
  onRequestVerification,
  isUpdating = false,
  isRequestingVerification = false,
}: SettingsTabProps) {
  const theme = useTheme();
  const statusDisplay = getBusinessStatusDisplay(business);
  const isPaused = String(business.status || '').toLowerCase() === 'inactive';

  const handleConfirmPauseToggle = () => {
    if (isPaused) {
      onToggleBusinessActive('active');
      return;
    }
    showConfirmDialog({
      title: 'Pause Business?',
      message: `${business.businessName} will be temporarily hidden from traveler search until you reactivate it.`,
      cancelLabel: 'Cancel',
      confirmLabel: 'Pause Business',
      destructive: true,
      onConfirm: () => onToggleBusinessActive('inactive'),
    });
  };

  return (
    <View style={styles.container}>
      {/* 1. Availability & Visibility */}
      <Card variant="outlined" padding={16}>
        <SectionHeader
          title="Operations & Visibility"
          subtitle="Control whether travelers can find and book this business"
        />

        <View
          style={[styles.toggleRow, { borderBottomColor: theme.colors.border }]}
        >
          <View style={styles.toggleInfo}>
            <Text
              style={[styles.rowTitle, { color: theme.colors.textPrimary }]}
            >
              {isOpen ? 'Open for Inquiries' : 'Currently Closed'}
            </Text>
            <Text
              style={[styles.rowSub, { color: theme.colors.textSecondary }]}
            >
              Shown immediately on your public business profile
            </Text>
          </View>
          <Switch
            value={isOpen}
            disabled={isUpdating}
            accessibilityLabel="Open for inquiries"
            onValueChange={val => onToggleOpen(val)}
            trackColor={{
              false: theme.colors.borderStrong,
              true: theme.colors.businessAccent,
            }}
            thumbColor={theme.colors.white}
          />
        </View>

        <ChecklistRow
          completed={!isPaused}
          label={isPaused ? 'Reactivate Business' : 'Pause Business'}
          subtitle={
            isPaused
              ? 'This business is currently paused and hidden from travelers'
              : 'Temporarily hide from public traveler discovery without losing data'
          }
          actionLabel={isPaused ? 'Reactivate' : 'Pause'}
          onPress={handleConfirmPauseToggle}
        />
      </Card>

      {/* 2. Verification Status */}
      <Card variant="outlined" padding={16}>
        <View style={styles.verifHeader}>
          <SectionHeader
            title="Verification"
            subtitle="Trust review for traveler search"
            style={{ flex: 1, marginBottom: 0 }}
          />
          <StatusChip
            variant={
              statusDisplay.tone === 'verified'
                ? 'verified'
                : statusDisplay.tone === 'danger'
                  ? 'needs_updates'
                  : 'under_review'
            }
            label={statusDisplay.label}
          />
        </View>

        {!statusDisplay.isVerified && (
          <ChecklistRow
            label={
              statusDisplay.isUnderReview
                ? 'Update KYC Docs (Under Review)'
                : 'Attach KYC Documents & Expiry'
            }
            subtitle={
              statusDisplay.isUnderReview
                ? 'Reviews finish within 24-48 hours. Upload updated documents or expiresAt if needed.'
                : 'Attach government ID, license, and expiry date for fast verification.'
            }
            actionLabel={
              isRequestingVerification ? 'Submitting...' : 'Upload KYC'
            }
            onPress={
              isRequestingVerification ? undefined : onRequestVerification
            }
          />
        )}
      </Card>

      {/* 3. Organization & Team Access */}
      <Card variant="outlined" padding={16}>
        <SectionHeader
          title="Organization & Brand"
          subtitle="Parent legal entity & multi-property portfolio"
        />
        <ChecklistRow
          completed
          label="Vendor Organization Profile"
          subtitle="Manage legal name, public org slug, brand logo & linked listings"
          actionLabel="Manage"
          onPress={() => router.push('/(app)/vendor/organization' as any)}
        />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  toggleInfo: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  rowSub: {
    fontSize: 12,
    lineHeight: 17,
  },
  verifHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 8,
  },
});
