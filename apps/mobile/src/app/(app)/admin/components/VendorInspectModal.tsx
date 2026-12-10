import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import { GlassCard } from '../../../../components/ui/GlassCard';
import { Badge } from '../../../../components/ui/Badge';
import { Button } from '../../../../components/ui/Button';
import AppIcon from '../../../../components/common/AppIcon';
import { Business, VendorProfile } from '../../../../types/local.types';
import { formatDate } from '../../../../utils/formatters';

interface VendorInspectModalProps {
  vendor: VendorProfile | null;
  visible: boolean;
  onClose: () => void;
  businesses: Business[];
  onInspectBusiness: (bizId: string) => void;
  onSuspendVendor: (vendor: VendorProfile) => void;
  onReinstateVendor?: (vendor: VendorProfile) => void;
}

function normalizeStatus(status?: string): 'VERIFIED' | 'REJECTED' | 'PENDING' {
  const s = (status || '').toUpperCase();
  if (s === 'VERIFIED' || s === 'APPROVED') return 'VERIFIED';
  if (s === 'REJECTED' || s === 'REVOKED') return 'REJECTED';
  return 'PENDING';
}

function formatLabel(raw?: string): string {
  if (!raw) return 'Standard';
  return raw
    .toLowerCase()
    .split('_')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function VendorInspectModal({
  vendor,
  visible,
  onClose,
  businesses,
  onInspectBusiness,
  onSuspendVendor,
  onReinstateVendor,
}: VendorInspectModalProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  if (!vendor) return null;

  const vendorBusinesses = businesses.filter(b => b.vendorId === vendor.id);
  const verifiedCount = vendorBusinesses.filter(
    b => normalizeStatus(b.verificationStatus) === 'VERIFIED',
  ).length;

  const bottomSafePadding =
    Math.max(insets.bottom, Platform.OS === 'android' ? 24 : 16) + 12;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View
        style={[styles.modalRoot, { backgroundColor: theme.colors.background }]}
      >
        {/* Top Header */}
        <View
          style={[
            styles.modalHeader,
            {
              paddingTop: Platform.OS === 'ios' ? insets.top + 8 : 16,
              borderBottomColor: theme.colors.borderLight,
              backgroundColor: theme.colors.surface,
            },
          ]}
        >
          <TouchableOpacity
            onPress={onClose}
            style={[
              styles.iconCircleBtn,
              { backgroundColor: `${theme.colors.textSecondary}18` },
            ]}
          >
            <AppIcon name="x" size={18} color={theme.colors.textPrimary} />
          </TouchableOpacity>
          <View style={styles.modalHeaderTitleWrap}>
            <Typography
              variant="body"
              weight="bold"
              style={{ color: theme.colors.textPrimary, fontSize: 16 }}
            >
              Merchant Account Dossier
            </Typography>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary, fontSize: 11 }}
            >
              Portfolio & compliance profile
            </Typography>
          </View>
        </View>

        <ScrollView
          style={styles.modalScroll}
          contentContainerStyle={[
            styles.modalScrollBody,
            { paddingBottom: bottomSafePadding + 40 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Hero Profile Card */}
          <GlassCard variant="subtle" padding="lg" style={styles.heroCard}>
            <View style={styles.rowBetweenStart}>
              <View style={{ flex: 1, marginRight: 10 }}>
                <Typography
                  variant="h2"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary, fontSize: 20 }}
                >
                  {vendor.name}
                </Typography>
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary, marginTop: 4 }}
                >
                  {vendor.email}
                </Typography>
                {vendor.phone ? (
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textSecondary, marginTop: 2 }}
                  >
                    {vendor.phone}
                  </Typography>
                ) : null}
              </View>
              <Badge
                label={vendor.status}
                variant={vendor.status === 'ACTIVE' ? 'verified' : 'danger'}
              />
            </View>

            <View
              style={[
                styles.vendorStatsStrip,
                { borderTopColor: theme.colors.borderLight },
              ]}
            >
              <View style={styles.vendorStatBox}>
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary, fontSize: 18 }}
                >
                  {vendorBusinesses.length}
                </Typography>
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textTertiary, fontSize: 11 }}
                >
                  Total Listings
                </Typography>
              </View>
              <View style={styles.vendorStatBox}>
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: '#10B981', fontSize: 18 }}
                >
                  {verifiedCount}
                </Typography>
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textTertiary, fontSize: 11 }}
                >
                  Verified Live
                </Typography>
              </View>
              <View style={styles.vendorStatBox}>
                <Typography
                  variant="caption"
                  weight="semibold"
                  style={{ color: theme.colors.textSecondary }}
                >
                  {vendor.createdAt ? formatDate(vendor.createdAt) : 'Recent'}
                </Typography>
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textTertiary, fontSize: 11 }}
                >
                  Member Since
                </Typography>
              </View>
            </View>
          </GlassCard>

          {/* Linked Businesses List */}
          <Typography
            variant="body"
            weight="bold"
            style={{ color: theme.colors.textPrimary, marginTop: 8 }}
          >
            Linked Business Listings ({vendorBusinesses.length})
          </Typography>

          {vendorBusinesses.length === 0 ? (
            <GlassCard variant="subtle" padding="md" style={styles.emptyCard}>
              <Typography
                variant="caption"
                style={{
                  color: theme.colors.textTertiary,
                  textAlign: 'center',
                }}
              >
                No business listings linked to this merchant account.
              </Typography>
            </GlassCard>
          ) : (
            <View style={{ gap: 10 }}>
              {vendorBusinesses.map(b => {
                const statusNorm = normalizeStatus(b.verificationStatus);
                return (
                  <GlassCard
                    key={b.id}
                    variant="subtle"
                    padding="md"
                    style={styles.card}
                  >
                    <View style={styles.rowBetween}>
                      <Typography
                        variant="body"
                        weight="bold"
                        style={{ color: theme.colors.textPrimary, flex: 1 }}
                      >
                        {b.businessName}
                      </Typography>
                      <Badge
                        label={b.verificationStatus}
                        variant={
                          statusNorm === 'VERIFIED'
                            ? 'verified'
                            : statusNorm === 'REJECTED'
                              ? 'danger'
                              : 'warning'
                        }
                      />
                    </View>
                    <Typography
                      variant="caption"
                      style={{
                        color: theme.colors.textSecondary,
                        marginTop: 4,
                      }}
                    >
                      {formatLabel(b.category)} · {b.city || 'No city'}
                    </Typography>
                    <Button
                      title="Inspect Business Audit"
                      variant="outline"
                      size="sm"
                      onPress={() => {
                        onClose();
                        onInspectBusiness(b.id);
                      }}
                      style={{ marginTop: 10 }}
                      leftIcon={
                        <AppIcon
                          name="file-text"
                          size={13}
                          color={theme.colors.textPrimary}
                        />
                      }
                    />
                  </GlassCard>
                );
              })}
            </View>
          )}

          {vendor.status === 'ACTIVE' ? (
            <Button
              title="Suspend Merchant Account"
              variant="danger"
              size="md"
              onPress={() => {
                onClose();
                onSuspendVendor(vendor);
              }}
              style={{ marginTop: 20 }}
              leftIcon={<AppIcon name="slash" size={16} color="#FFFFFF" />}
            />
          ) : onReinstateVendor ? (
            <Button
              title="Reinstate Merchant Account"
              variant="primary"
              size="md"
              onPress={() => {
                onClose();
                onReinstateVendor(vendor);
              }}
              style={{ marginTop: 20 }}
              leftIcon={
                <AppIcon name="check-circle" size={16} color="#FFFFFF" />
              }
            />
          ) : null}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  iconCircleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHeaderTitleWrap: {
    flex: 1,
    marginHorizontal: 12,
  },
  modalScroll: {
    flex: 1,
  },
  modalScrollBody: {
    padding: 16,
    gap: 12,
  },
  heroCard: {
    borderRadius: 16,
  },
  card: {
    borderRadius: 14,
  },
  emptyCard: {
    borderRadius: 14,
    alignItems: 'center',
    paddingVertical: 20,
  },
  vendorStatsStrip: {
    flexDirection: 'row',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  vendorStatBox: {
    flex: 1,
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowBetweenStart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
});
