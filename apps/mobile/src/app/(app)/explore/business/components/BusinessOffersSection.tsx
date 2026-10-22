import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import { Typography } from '../../../../../components/ui/Typography';
import { Badge } from '../../../../../components/ui/Badge';
import { GlassCard } from '../../../../../components/ui/GlassCard';
import AppIcon from '../../../../../components/common/AppIcon';
import { BusinessOffer } from '../../../../../types/local.types';

interface BusinessOffersSectionProps {
  offers: BusinessOffer[];
}

export function BusinessOffersSection({ offers }: BusinessOffersSectionProps) {
  const theme = useTheme();

  if (!offers || offers.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <AppIcon name="tag" size={16} color={theme.colors.warning} />
        <Typography
          variant="body"
          weight="bold"
          style={{
            color: theme.isDark ? '#F8FAFC' : '#0F172A',
            fontSize: 17,
            letterSpacing: -0.2,
          }}
        >
          Curated Deals & Privileges
        </Typography>
      </View>

      {offers.map(offer => (
        <GlassCard
          key={offer.id}
          variant="prominent"
          padding="md"
          style={[
            styles.offerCard,
            {
              borderColor: theme.colors.borderLight,
              backgroundColor: theme.colors.card,
            },
          ]}
        >
          <View style={styles.offerHeader}>
            <Badge label="EXCLUSIVE PRIVILEGE" variant="warning" />
            <Typography
              variant="caption"
              style={{ color: theme.colors.textTertiary, fontSize: 11 }}
            >
              Valid: {offer.endAt?.split('T')[0] || 'Limited Availability'}
            </Typography>
          </View>

          <Typography
            variant="body"
            weight="bold"
            style={{
              color: theme.isDark ? '#F8FAFC' : '#0F172A',
              marginTop: 8,
              fontSize: 15,
            }}
          >
            {offer.title}
          </Typography>

          {offer.description && (
            <Typography
              variant="caption"
              style={{
                color: theme.colors.textSecondary,
                marginTop: 4,
                lineHeight: 18,
              }}
            >
              {offer.description}
            </Typography>
          )}
        </GlassCard>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  offerCard: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  offerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
