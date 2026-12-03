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
import { useVendorWallet } from '../../../hooks/useLocal';
import { tabularNumbersStyle } from '@tripsplit/design-system';
import { Text, TouchableOpacity } from 'react-native';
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
  const { data: walletSummary } = useVendorWallet();
  const [showRegionModal, setShowRegionModal] = useState(false);
  const activeRegionCode = useRegionStore(s => s.regionCode);
  const regionMeta = getRegionMeta(activeRegionCode);
  const profile = sessionData?.vendor;
  const payoutAccount = payoutsData?.payoutAccount;
  const payoutSummary = payoutsData?.summary;

  const safeWalletMajor = (raw?: string | number | null) => {
    try {
      return (
        Number(
          BigInt(
            raw === null || raw === undefined || raw === ''
              ? '0'
              : String(raw).split('.')[0] || '0',
          ),
        ) / 100
      );
    } catch {
      return Number(raw || 0) / 100;
    }
  };
  const walletAvailableAmount = safeWalletMajor(
    walletSummary?.walletBalanceMinor ??
      payoutSummary?.walletBalanceMinor ??
      payoutSummary?.completedEarningsMinor,
  );
  const walletEscrowAmount = safeWalletMajor(
    walletSummary?.pendingEscrowMinor ??
      payoutSummary?.pendingEscrowMinor ??
      payoutSummary?.upcomingConfirmedMinor,
  );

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

        {/* Fintech Wallet & Settlement Summary Card */}
        <View
          style={[
            styles.walletHeroCard,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View style={styles.walletHeroHeader}>
            <SectionHeader
              title="Payout Wallet & Escrow"
              subtitle="Live settlement balance across active bookings"
            />
            <TouchableOpacity
              onPress={() => router.push('/(app)/vendor/payouts' as any)}
              style={[
                styles.walletLinkPill,
                { backgroundColor: theme.colors.primaryBg },
              ]}
            >
              <Text
                style={[styles.walletLinkText, { color: theme.colors.primary }]}
              >
                Payouts →
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.walletGrid}>
            <View
              style={[
                styles.walletCell,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.borderLight,
                },
              ]}
            >
              <Text
                style={[
                  styles.walletCellLabel,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Available Payout
              </Text>
              <Text
                style={[
                  styles.walletCellValue,
                  tabularNumbersStyle,
                  { color: theme.colors.success },
                ]}
              >
                {formatAmount(
                  walletAvailableAmount,
                  payoutSummary?.currency || regionMeta.currency,
                )}
              </Text>
            </View>

            <View
              style={[
                styles.walletCell,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.borderLight,
                },
              ]}
            >
              <Text
                style={[
                  styles.walletCellLabel,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Escrow Held
              </Text>
              <Text
                style={[
                  styles.walletCellValue,
                  tabularNumbersStyle,
                  { color: theme.colors.warning },
                ]}
              >
                {formatAmount(
                  walletEscrowAmount,
                  payoutSummary?.currency || regionMeta.currency,
                )}
              </Text>
            </View>
          </View>
        </View>

        <Card variant="outlined" padding={16} style={styles.sectionCard}>
          <SectionHeader
            title="App Mode"
            subtitle="Switch seamlessly between Traveler and Business tools"
          />
          <View style={styles.modeWrap}>
            <ModeSwitch />
          </View>
        </Card>

        <Card variant="outlined" padding={16} style={styles.sectionCard}>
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
  sectionCard: {
    borderRadius: 20,
  },
  walletHeroCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  walletHeroHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  walletLinkPill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 9999,
  },
  walletLinkText: {
    fontSize: 12,
    fontWeight: '700',
  },
  walletGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  walletCell: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  walletCellLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  walletCellValue: {
    fontSize: 17,
    fontWeight: '800',
  },
});
