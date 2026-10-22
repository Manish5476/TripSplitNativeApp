import React from 'react';
import { View, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import { GlassCard } from '../../../../components/ui/GlassCard';
import { Badge } from '../../../../components/ui/Badge';
import { Button } from '../../../../components/ui/Button';
import AppIcon from '../../../../components/common/AppIcon';

interface MediaQueueViewProps {
  mediaQueue: any[];
  processingMediaId: string | null;
  onReviewMedia: (id: string, status: 'APPROVED' | 'REJECTED') => void;
  onInspectBusiness: (businessId: string) => void;
}

export function MediaQueueView({
  mediaQueue,
  processingMediaId,
  onReviewMedia,
  onInspectBusiness,
}: MediaQueueViewProps) {
  const theme = useTheme();

  if (mediaQueue.length === 0) {
    return (
      <GlassCard variant="subtle" padding="lg" style={styles.emptyCard}>
        <View style={styles.checkIconWrap}>
          <AppIcon name="check-circle" size={28} color="#10B981" />
        </View>
        <Typography
          variant="body"
          weight="bold"
          style={{
            color: theme.colors.textPrimary,
            marginTop: 10,
            fontSize: 16,
          }}
        >
          Media Moderation Queue Clear
        </Typography>
        <Typography
          variant="caption"
          style={{
            color: theme.colors.textSecondary,
            textAlign: 'center',
            marginTop: 4,
            maxWidth: 280,
          }}
        >
          All uploaded storefront and service photos have been reviewed and
          approved.
        </Typography>
      </GlassCard>
    );
  }

  return (
    <View style={{ gap: 12 }}>
      {mediaQueue.map((m: any) => {
        const isBusy = processingMediaId === m.id;
        return (
          <GlassCard
            key={m.id}
            variant="subtle"
            padding="md"
            style={styles.mediaCard}
          >
            {/* Business Header */}
            <View style={styles.rowBetween}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary }}
                >
                  {m.businessName || 'Merchant Storefront Photo'}
                </Typography>
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary }}
                >
                  Category: {m.category || 'General'}
                </Typography>
              </View>
              <Badge label="Needs Review" variant="warning" />
            </View>

            {/* Photo Thumbnail */}
            <View style={styles.imagePreviewWrap}>
              <Image
                source={{ uri: m.url }}
                style={styles.previewImage}
                resizeMode="cover"
              />
            </View>

            {/* Moderation Actions */}
            <View style={styles.actionRow}>
              {m.businessId ? (
                <Button
                  title="Inspect Business"
                  variant="outline"
                  size="sm"
                  onPress={() => onInspectBusiness(m.businessId)}
                  style={{ flex: 1.1 }}
                  leftIcon={
                    <AppIcon
                      name="file-text"
                      size={13}
                      color={theme.colors.textPrimary}
                    />
                  }
                />
              ) : null}

              <Button
                title="Reject"
                variant="danger"
                size="sm"
                disabled={isBusy}
                onPress={() => onReviewMedia(m.id, 'REJECTED')}
                style={{ flex: 0.9 }}
                leftIcon={<AppIcon name="x" size={13} color="#FFFFFF" />}
              />

              <Button
                title="Approve"
                variant="primary"
                size="sm"
                loading={isBusy}
                onPress={() => onReviewMedia(m.id, 'APPROVED')}
                style={{ flex: 1 }}
                leftIcon={
                  <AppIcon
                    name="check"
                    size={13}
                    color={theme.colors.textInverse}
                  />
                }
              />
            </View>
          </GlassCard>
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
  checkIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaCard: {
    borderRadius: 16,
    borderWidth: 1,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  imagePreviewWrap: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 10,
    backgroundColor: '#0F172A',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
});
