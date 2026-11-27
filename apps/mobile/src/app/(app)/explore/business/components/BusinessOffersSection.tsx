import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import { Typography } from '../../../../../components/ui/Typography';
import { Badge } from '../../../../../components/ui/Badge';
import AppIcon from '../../../../../components/common/AppIcon';
import { BusinessOffer } from '../../../../../types/local.types';

interface BusinessOffersSectionProps {
  offers: BusinessOffer[];
}

function getOfferBadgeLabel(offer: BusinessOffer): string {
  const dtype = String(offer.discountType || '').toUpperCase();
  if (dtype === 'PERCENTAGE' && offer.discountValue) {
    return `${offer.discountValue}% OFF`;
  }
  if ((dtype === 'FIXED' || dtype === 'FLAT') && offer.discountValue) {
    return `₹${offer.discountValue} OFF`;
  }
  return 'SPECIAL OFFER';
}

export function BusinessOffersSection({ offers }: BusinessOffersSectionProps) {
  const theme = useTheme();

  if (!offers || offers.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <AppIcon name="tag" size={16} color={theme.colors.accent} />
        <Typography
          variant="body"
          weight="bold"
          style={{
            color: theme.colors.textPrimary,
            fontSize: 17,
            letterSpacing: -0.2,
          }}
        >
          Deals & Offers
        </Typography>
      </View>

      {offers.map(offer => (
        <View
          key={offer.id}
          style={[
            styles.offerCard,
            {
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.card,
            },
          ]}
        >
          <View style={styles.offerHeader}>
            <Badge label={getOfferBadgeLabel(offer)} variant="warning" />
            <Typography
              variant="caption"
              style={{ color: theme.colors.textTertiary, fontSize: 11 }}
            >
              Valid till {offer.endAt?.split('T')[0] || 'Limited period'}
            </Typography>
          </View>

          <Typography
            variant="body"
            weight="bold"
            style={{
              color: theme.colors.textPrimary,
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
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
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
    padding: 14,
    marginBottom: 10,
  },
  offerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
