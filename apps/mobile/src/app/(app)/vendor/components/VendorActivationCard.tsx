import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import { GlassCard } from '../../../../components/ui/GlassCard';
import { Button } from '../../../../components/ui/Button';
import AppIcon from '../../../../components/common/AppIcon';

interface VendorActivationCardProps {
  displayName?: string;
  email?: string;
  isActivating: boolean;
  onActivate: () => void;
}

export function VendorActivationCard({
  displayName,
  email,
  isActivating,
  onActivate,
}: VendorActivationCardProps) {
  const theme = useTheme();

  return (
    <GlassCard variant="subtle" padding="lg" style={styles.card}>
      <View style={styles.header}>
        <View
          style={[
            styles.iconBox,
            {
              backgroundColor: theme.colors.primaryBg,
              borderColor: theme.colors.primaryBorder,
            },
          ]}
        >
          <AppIcon name="store" size={30} color={theme.colors.primary} />
        </View>

        <Typography
          variant="h2"
          weight="bold"
          style={{
            color: theme.colors.textPrimary,
            marginTop: 14,
            fontSize: 20,
          }}
        >
          Turn on Business Mode
        </Typography>

        <Typography
          variant="body"
          style={{
            color: theme.colors.textSecondary,
            textAlign: 'center',
            marginTop: 6,
            lineHeight: 20,
          }}
        >
          List your homestay, hotel, rental, cafe, or experience on Wakeru and
          connect directly with travelers.
        </Typography>
      </View>

      <View style={styles.perksList}>
        <View style={styles.perkRow}>
          <AppIcon name="check-circle" size={16} color={theme.colors.success} />
          <Typography
            variant="caption"
            style={{ color: theme.colors.textPrimary, marginLeft: 8 }}
          >
            Zero setup fees · Keep 100% of direct bookings
          </Typography>
        </View>
        <View style={styles.perkRow}>
          <AppIcon name="check-circle" size={16} color={theme.colors.success} />
          <Typography
            variant="caption"
            style={{ color: theme.colors.textPrimary, marginLeft: 8 }}
          >
            Direct WhatsApp & phone leads with travelers
          </Typography>
        </View>
        <View style={styles.perkRow}>
          <AppIcon name="check-circle" size={16} color={theme.colors.success} />
          <Typography
            variant="caption"
            style={{ color: theme.colors.textPrimary, marginLeft: 8 }}
          >
            Seamless 1-tap switch inside your existing account
          </Typography>
        </View>
      </View>

      <View
        style={[
          styles.userBadge,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.borderLight,
          },
        ]}
      >
        <Typography
          variant="caption"
          style={{ color: theme.colors.textSecondary }}
        >
          Activating as:{' '}
          <Typography
            variant="caption"
            weight="bold"
            style={{ color: theme.colors.textPrimary }}
          >
            {displayName || 'Traveler'} ({email || 'Your account'})
          </Typography>
        </Typography>
      </View>

      <Button
        title={
          isActivating
            ? 'Activating Business Mode...'
            : 'Activate Vendor Mode Now'
        }
        variant="primary"
        size="lg"
        loading={isActivating}
        onPress={onActivate}
        style={{ marginTop: 20, width: '100%' }}
      />
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    marginTop: 20,
    marginBottom: 40,
    borderWidth: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: 16,
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  perksList: {
    gap: 12,
    marginVertical: 14,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 6,
    alignItems: 'center',
  },
});
