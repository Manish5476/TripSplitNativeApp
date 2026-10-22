import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import { GlassCard } from '../../../../components/ui/GlassCard';
import { Badge } from '../../../../components/ui/Badge';
import { Button } from '../../../../components/ui/Button';
import AppIcon from '../../../../components/common/AppIcon';
import { Business, VendorProfile } from '../../../../types/local.types';

interface BusinessAuditCardProps {
  business: Business;
  vendor?: VendorProfile;
  isBusy: boolean;
  onInspect: (businessId: string) => void;
  onQuickVerify: (businessId: string) => void;
}

function normalizeStatus(status?: string): 'VERIFIED' | 'REJECTED' | 'PENDING' {
  const s = (status || '').toUpperCase();
  if (s === 'VERIFIED' || s === 'APPROVED') return 'VERIFIED';
  if (s === 'REJECTED' || s === 'REVOKED') return 'REJECTED';
  return 'PENDING';
}

function formatLabel(raw?: string): string {
  if (!raw) return 'General';
  return raw
    .toLowerCase()
    .split('_')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function getCategoryIcon(cat?: string): string {
  const c = (cat || '').toUpperCase();
  if (c.includes('STAY') || c.includes('HOTEL')) return 'home';
  if (c.includes('FOOD') || c.includes('RESTAURANT') || c.includes('CAFE'))
    return 'coffee';
  if (c.includes('ACTIVITY') || c.includes('TREK') || c.includes('TOUR'))
    return 'compass';
  if (c.includes('RENTAL') || c.includes('BIKE') || c.includes('CAR'))
    return 'truck';
  return 'map-pin';
}

export function BusinessAuditCard({
  business: b,
  vendor,
  isBusy,
  onInspect,
  onQuickVerify,
}: BusinessAuditCardProps) {
  const theme = useTheme();
  const statusNorm = normalizeStatus(b.verificationStatus);
  const isVerified = statusNorm === 'VERIFIED';
  const isRejected = statusNorm === 'REJECTED';

  const categoryIcon = getCategoryIcon(b.category);

  return (
    <TouchableOpacity activeOpacity={0.88} onPress={() => onInspect(b.id)}>
      <GlassCard
        variant="subtle"
        padding="md"
        style={[
          styles.card,
          {
            borderColor: isVerified
              ? 'rgba(16, 185, 129, 0.22)'
              : isRejected
                ? 'rgba(239, 68, 68, 0.22)'
                : 'rgba(245, 158, 11, 0.22)',
          },
        ]}
      >
        {/* Top Header Row */}
        <View style={styles.topRow}>
          <View
            style={[
              styles.categoryIconWrap,
              {
                backgroundColor: isVerified
                  ? 'rgba(16, 185, 129, 0.12)'
                  : isRejected
                    ? 'rgba(239, 68, 68, 0.12)'
                    : 'rgba(245, 158, 11, 0.12)',
              },
            ]}
          >
            <AppIcon
              name={categoryIcon}
              size={18}
              color={
                isVerified ? '#10B981' : isRejected ? '#EF4444' : '#F59E0B'
              }
            />
          </View>

          <View style={{ flex: 1, marginHorizontal: 10 }}>
            <Typography
              variant="body"
              weight="bold"
              style={{ color: theme.colors.textPrimary, fontSize: 16 }}
              numberOfLines={1}
            >
              {b.businessName}
            </Typography>

            <View style={styles.metaRow}>
              <Typography
                variant="caption"
                weight="semibold"
                style={{
                  color: isVerified
                    ? '#10B981'
                    : isRejected
                      ? '#EF4444'
                      : '#F59E0B',
                }}
              >
                {formatLabel(b.category)}
              </Typography>
              <Typography
                variant="caption"
                style={{ color: theme.colors.textSecondary, marginLeft: 4 }}
              >
                · {b.city || 'Location pending'}
              </Typography>
            </View>
          </View>

          <Badge
            label={b.verificationStatus || 'PENDING'}
            variant={
              isVerified ? 'verified' : isRejected ? 'danger' : 'warning'
            }
          />
        </View>

        {/* Merchant & Verification Highlights */}
        <View
          style={[
            styles.detailsStrip,
            {
              backgroundColor: `${theme.colors.surface}90`,
              borderColor: theme.colors.borderLight,
            },
          ]}
        >
          {vendor ? (
            <View style={styles.detailRow}>
              <AppIcon
                name="user"
                size={12}
                color={theme.colors.textSecondary}
              />
              <Typography
                variant="caption"
                style={{
                  color: theme.colors.textSecondary,
                  marginLeft: 6,
                  flex: 1,
                }}
                numberOfLines={1}
              >
                Merchant: {vendor.name} ({vendor.email})
              </Typography>
            </View>
          ) : null}

          <View style={styles.detailRow}>
            <AppIcon
              name="map-pin"
              size={12}
              color={theme.colors.textSecondary}
            />
            <Typography
              variant="caption"
              style={{
                color: theme.colors.textTertiary,
                marginLeft: 6,
                flex: 1,
              }}
              numberOfLines={1}
            >
              {b.address || 'Address pending verification'}
            </Typography>
          </View>
        </View>

        {/* Rejection Note if applicable */}
        {b.rejectionReason && isRejected && (
          <View
            style={[
              styles.rejectNoteBox,
              {
                backgroundColor: 'rgba(239, 68, 68, 0.08)',
                borderColor: 'rgba(239, 68, 68, 0.25)',
              },
            ]}
          >
            <AppIcon name="alert-circle" size={13} color="#EF4444" />
            <Typography
              variant="caption"
              numberOfLines={2}
              style={{
                color: '#EF4444',
                fontSize: 11,
                marginLeft: 6,
                flex: 1,
              }}
            >
              Feedback: {b.rejectionReason}
            </Typography>
          </View>
        )}

        {/* Action Controls */}
        <View style={styles.actionRow}>
          <Button
            title="Review & Audit"
            variant="outline"
            size="sm"
            onPress={() => onInspect(b.id)}
            style={{ flex: 1 }}
            leftIcon={
              <AppIcon
                name="file-text"
                size={14}
                color={theme.colors.textPrimary}
              />
            }
          />

          {!isVerified ? (
            <Button
              title="Verify & Publish"
              variant="primary"
              size="sm"
              loading={isBusy}
              onPress={() => onQuickVerify(b.id)}
              style={{ flex: 1 }}
              leftIcon={
                <AppIcon
                  name="check"
                  size={14}
                  color={theme.colors.textInverse}
                />
              }
            />
          ) : (
            <TouchableOpacity
              onPress={() => onInspect(b.id)}
              style={[
                styles.verifiedPillBtn,
                {
                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                  borderColor: 'rgba(16, 185, 129, 0.3)',
                },
              ]}
            >
              <AppIcon name="check-circle" size={13} color="#10B981" />
              <Typography
                variant="caption"
                weight="bold"
                style={{ color: '#10B981', marginLeft: 4 }}
              >
                Verified Live
              </Typography>
            </TouchableOpacity>
          )}
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  detailsStrip: {
    marginTop: 10,
    padding: 8,
    borderRadius: 10,
    borderWidth: 1,
    gap: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rejectNoteBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  verifiedPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
});
