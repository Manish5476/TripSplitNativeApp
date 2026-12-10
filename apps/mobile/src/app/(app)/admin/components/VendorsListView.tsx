import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import { GlassCard } from '../../../../components/ui/GlassCard';
import { Badge } from '../../../../components/ui/Badge';
import { Button } from '../../../../components/ui/Button';
import AppIcon from '../../../../components/common/AppIcon';
import { Business, VendorProfile } from '../../../../types/local.types';
import { formatDate } from '../../../../utils/formatters';

interface VendorsListViewProps {
  vendors: VendorProfile[];
  businesses: Business[];
  processingVendorId: string | null;
  onInspectVendor: (vendor: VendorProfile) => void;
  onSuspendVendor: (vendor: VendorProfile) => void;
  onReinstateVendor?: (vendor: VendorProfile) => void;
}

export function VendorsListView({
  vendors,
  businesses,
  processingVendorId,
  onInspectVendor,
  onSuspendVendor,
  onReinstateVendor,
}: VendorsListViewProps) {
  const theme = useTheme();

  if (vendors.length === 0) {
    return (
      <GlassCard variant="subtle" padding="lg" style={styles.emptyCard}>
        <AppIcon name="users" size={28} color={theme.colors.textSecondary} />
        <Typography
          variant="body"
          weight="bold"
          style={{ color: theme.colors.textPrimary, marginTop: 10 }}
        >
          No Matching Merchants Found
        </Typography>
        <Typography
          variant="caption"
          style={{ color: theme.colors.textSecondary, marginTop: 4 }}
        >
          Try clearing your search query or adjusting your filters.
        </Typography>
      </GlassCard>
    );
  }

  return (
    <View style={{ gap: 10 }}>
      {vendors.map(vendor => {
        const vendorBiz = businesses.filter(b => b.vendorId === vendor.id);
        const isActive = vendor.status === 'ACTIVE';
        const isBusy = processingVendorId === vendor.id;

        return (
          <TouchableOpacity
            key={vendor.id}
            activeOpacity={0.88}
            onPress={() => onInspectVendor(vendor)}
          >
            <GlassCard
              variant="subtle"
              padding="md"
              style={[
                styles.vendorCard,
                {
                  borderColor: isActive
                    ? 'rgba(129, 140, 248, 0.2)'
                    : 'rgba(239, 68, 68, 0.25)',
                },
              ]}
            >
              <View style={styles.topRow}>
                <View
                  style={[
                    styles.avatarWrap,
                    {
                      backgroundColor: isActive
                        ? 'rgba(129, 140, 248, 0.15)'
                        : 'rgba(239, 68, 68, 0.15)',
                    },
                  ]}
                >
                  <AppIcon
                    name="user"
                    size={18}
                    color={isActive ? '#818CF8' : '#EF4444'}
                  />
                </View>

                <View style={{ flex: 1, marginHorizontal: 10 }}>
                  <Typography
                    variant="body"
                    weight="bold"
                    style={{ color: theme.colors.textPrimary, fontSize: 16 }}
                  >
                    {vendor.name}
                  </Typography>
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textSecondary, marginTop: 1 }}
                  >
                    {vendor.email}
                  </Typography>
                </View>

                <Badge
                  label={vendor.status}
                  variant={isActive ? 'verified' : 'danger'}
                />
              </View>

              {/* Portfolio Telemetry */}
              <View
                style={[
                  styles.metaRow,
                  {
                    backgroundColor: `${theme.colors.surface}90`,
                    borderColor: theme.colors.borderLight,
                  },
                ]}
              >
                <View style={styles.metaItem}>
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textTertiary, fontSize: 11 }}
                  >
                    Listings:
                  </Typography>
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={{ color: theme.colors.textPrimary, marginLeft: 4 }}
                  >
                    {vendorBiz.length}
                  </Typography>
                </View>

                {vendor.phone ? (
                  <View style={styles.metaItem}>
                    <Typography
                      variant="caption"
                      style={{ color: theme.colors.textTertiary, fontSize: 11 }}
                    >
                      Phone:
                    </Typography>
                    <Typography
                      variant="caption"
                      weight="medium"
                      style={{ color: theme.colors.textPrimary, marginLeft: 4 }}
                    >
                      {vendor.phone}
                    </Typography>
                  </View>
                ) : null}

                <View style={styles.metaItem}>
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textTertiary, fontSize: 11 }}
                  >
                    Joined:
                  </Typography>
                  <Typography
                    variant="caption"
                    weight="medium"
                    style={{ color: theme.colors.textPrimary, marginLeft: 4 }}
                  >
                    {vendor.createdAt ? formatDate(vendor.createdAt) : 'Recent'}
                  </Typography>
                </View>
              </View>

              {/* Actions */}
              <View style={styles.actionRow}>
                <Button
                  title="Inspect Portfolio"
                  variant="outline"
                  size="sm"
                  onPress={() => onInspectVendor(vendor)}
                  style={{ flex: 1 }}
                  leftIcon={
                    <AppIcon
                      name="briefcase"
                      size={13}
                      color={theme.colors.textPrimary}
                    />
                  }
                />

                {isActive ? (
                  <Button
                    title="Suspend"
                    variant="danger"
                    size="sm"
                    loading={isBusy}
                    onPress={() => onSuspendVendor(vendor)}
                    style={{ flex: 0.7 }}
                    leftIcon={
                      <AppIcon name="slash" size={13} color="#FFFFFF" />
                    }
                  />
                ) : onReinstateVendor ? (
                  <Button
                    title="Reinstate"
                    variant="primary"
                    size="sm"
                    loading={isBusy}
                    onPress={() => onReinstateVendor(vendor)}
                    style={{ flex: 0.75 }}
                    leftIcon={
                      <AppIcon name="check-circle" size={13} color="#FFFFFF" />
                    }
                  />
                ) : null}
              </View>
            </GlassCard>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  emptyCard: {
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    marginTop: 10,
  },
  vendorCard: {
    borderRadius: 16,
    borderWidth: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
});
