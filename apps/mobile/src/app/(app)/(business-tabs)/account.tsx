import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers/ThemeProvider';
import { useThemeStore } from '../../../stores/theme.store';
import { useAuthStore } from '../../../stores/auth.store';
import { getRegionMeta, useRegionStore } from '../../../stores/region.store';
import {
  useVendorOrganization,
  useVendorPayouts,
  useVendorSession,
} from '../../../hooks/useLocal';
import { BusinessShellHeader } from '../../../components/navigation/BusinessShellHeader';
import { ModeSwitch } from '../../../components/navigation/ModeSwitch';
import { useModeFlip } from '../../../components/navigation/ModeSwitchContext';
import { RegionSwitcherModal } from '../../../components/local/RegionSwitcherModal';
import { VendorProfileCard } from '../vendor/components/VendorProfileCard';
import { Card, ChecklistRow, SectionHeader } from '../../../components/ui';
import { showConfirmDialog } from '../../../utils/dialog';
import { formatAmount } from '../../../utils/formatters';

export default function BusinessAccountTabScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);
  const { switchModeWithFlip } = useModeFlip();
  const setMode = useThemeStore(s => s.setMode);

  const { data: sessionData, refetch: refetchSession } = useVendorSession();
  const { data: payoutsData } = useVendorPayouts();
  const { data: orgData } = useVendorOrganization();
  const [showRegionModal, setShowRegionModal] = useState(false);
  const activeRegionCode = useRegionStore(s => s.regionCode);
  const regionMeta = getRegionMeta(activeRegionCode);
  const profile = sessionData?.vendor;
  const payoutAccount = payoutsData?.payoutAccount;
  const payoutSummary = payoutsData?.summary;

  const payoutSubtitle = payoutAccount?.upiId
    ? `UPI: ${payoutAccount.upiId} · ${payoutAccount.payoutSchedule}`
    : payoutAccount?.stripeConnectedAccountId
      ? `Stripe ${payoutAccount.stripeConnectedAccountId} · ${payoutAccount.payoutCurrency || 'USD'}`
      : payoutAccount?.accountNumberLast4
        ? `Bank ****${payoutAccount.accountNumberLast4} · ${payoutAccount.payoutSchedule}`
        : 'Configure bank, UPI, Razorpay Route & Stripe payouts';

  const earningsSubtitle = payoutSummary
    ? `${formatAmount(Math.round((payoutSummary.completedEarningsMinor ?? 0) / 100), payoutSummary.currency || regionMeta.currency)} completed · ${formatAmount(Math.round((payoutSummary.upcomingConfirmedMinor ?? 0) / 100), payoutSummary.currency || regionMeta.currency)} upcoming`
    : 'View booking earnings and wallet ledger';

  const handleToggleAppearance = () => {
    setMode(theme.isDark ? 'light' : 'dark');
  };

  const handleSignOut = () => {
    showConfirmDialog({
      title: 'Sign Out',
      message: 'Sign out of Wakeru on this device?',
      cancelLabel: 'Cancel',
      confirmLabel: 'Sign Out',
      destructive: true,
      onConfirm: () => {
        logout().catch(() => {});
      },
    });
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <BusinessShellHeader
        title="Account"
        subtitle="Business Profile & Tools"
      />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 20) + 90 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <VendorProfileCard
          profile={profile}
          userName={user?.displayName}
          userEmail={user?.email}
          onRefresh={() => refetchSession()}
        />

        <Card variant="outlined" padding={16}>
          <SectionHeader
            title="App Mode"
            subtitle="Switch seamlessly between Traveler and Business tools"
          />
          <View style={styles.modeWrap}>
            <ModeSwitch />
          </View>
        </Card>

        <Card variant="outlined" padding={16}>
          <SectionHeader title="Settings & Operations" />
          <ChecklistRow
            completed
            label={
              theme.isDark
                ? 'Appearance: Pure AMOLED Dark'
                : 'Appearance: Pure Light'
            }
            subtitle="Tap to toggle dark or light theme"
            actionLabel="Switch"
            onPress={handleToggleAppearance}
            showDivider
          />
          <ChecklistRow
            completed={Boolean(orgData?.displayName)}
            label="Brand & Organization"
            subtitle={
              orgData?.displayName
                ? `${orgData.displayName} · /org/${orgData.slug}`
                : 'Manage parent operator profile, slug & portfolio'
            }
            actionLabel="Manage"
            onPress={() => router.push('/(app)/vendor/organization' as any)}
            showDivider
          />
          <ChecklistRow
            completed={Boolean(payoutAccount)}
            label="Payouts & Settlement"
            subtitle={payoutSubtitle}
            actionLabel="Manage"
            onPress={() => router.push('/(app)/vendor/payouts' as any)}
            showDivider
          />
          <ChecklistRow
            completed
            label="Earnings & Ledger"
            subtitle={earningsSubtitle}
            actionLabel="View"
            onPress={() => router.push('/(app)/vendor/payouts' as any)}
            showDivider
          />
          <ChecklistRow
            completed
            label="Marketplace Region"
            subtitle={`${regionMeta.flag} ${regionMeta.label} (${regionMeta.code} · ${regionMeta.currency})`}
            actionLabel="Change"
            onPress={() => setShowRegionModal(true)}
            showDivider
          />
          <ChecklistRow
            label="Notification Preferences"
            subtitle="Manage alerts and push notification activity"
            actionLabel="Open"
            onPress={() => router.push('/(app)/notifications' as any)}
            showDivider
          />
          <ChecklistRow
            label="Switch to Traveler Mode"
            subtitle="Browse trips, expenses, and book stays as a traveler"
            actionLabel="Switch"
            onPress={() => switchModeWithFlip('customer')}
            showDivider
          />
          <ChecklistRow
            label="Sign Out"
            subtitle={user?.email || 'Sign out of your account'}
            onPress={handleSignOut}
          />
        </Card>
      </ScrollView>

      <RegionSwitcherModal
        visible={showRegionModal}
        onClose={() => setShowRegionModal(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 14,
  },
  modeWrap: {
    alignItems: 'flex-start',
  },
});
