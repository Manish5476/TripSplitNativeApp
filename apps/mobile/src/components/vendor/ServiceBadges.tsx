// src/components/vendor/ServiceBadges.tsx
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Badge } from '../ui/Badge';

interface ServiceBadgesProps {
  serviceType?: string;
  attributes?: Record<string, any>;
  maxAmenities?: number;
}

export function ServiceBadges({
  serviceType,
  attributes = {},
  maxAmenities = 3,
}: ServiceBadgesProps) {
  const attrs = attributes || {};

  const amenities: string[] = Array.isArray(attrs.amenities)
    ? attrs.amenities
    : [];
  const inclusions: string[] = Array.isArray(attrs.inclusions)
    ? attrs.inclusions
    : [];

  const visibleAmenities = amenities.slice(0, maxAmenities);
  const remainingAmenities = amenities.length - visibleAmenities.length;

  const visibleInclusions = inclusions.slice(0, maxAmenities);
  const remainingInclusions = inclusions.length - visibleInclusions.length;

  return (
    <View style={styles.badgeRow}>
      {/* Category Type */}
      {serviceType ? (
        <Badge
          label={serviceType.replace('_', ' ').toUpperCase()}
          variant="info"
        />
      ) : null}

      {/* Stay & Room Attributes */}
      {attrs.roomType ? (
        <Badge label={`🛏️ ${attrs.roomType}`} variant="neutral" />
      ) : null}
      {attrs.bedType ? <Badge label={attrs.bedType} variant="neutral" /> : null}
      {attrs.maxGuests ? (
        <Badge
          label={`👥 ${attrs.maxGuests} Guest${attrs.maxGuests > 1 ? 's' : ''}`}
          variant="neutral"
        />
      ) : null}
      {attrs.hasAc === true ? (
        <Badge label="❄️ AC" variant="accent" />
      ) : attrs.hasAc === false ? (
        <Badge label="Non-AC" variant="neutral" />
      ) : null}

      {/* Dining Attributes */}
      {attrs.cuisine ? (
        <Badge label={`🍽️ ${attrs.cuisine}`} variant="neutral" />
      ) : null}
      {attrs.isVeg === true ? <Badge label="🟢 VEG" variant="success" /> : null}
      {attrs.isVeg === false ? (
        <Badge label="🔴 NON-VEG" variant="danger" />
      ) : null}
      {attrs.isVegan === true ? (
        <Badge label="🌱 VEGAN" variant="success" />
      ) : null}
      {attrs.mealPeriod ? (
        <Badge label={attrs.mealPeriod} variant="warning" />
      ) : null}

      {/* Vehicle & Rental Attributes */}
      {attrs.vehicleType ? (
        <Badge label={`🚗 ${attrs.vehicleType}`} variant="neutral" />
      ) : null}
      {attrs.transmission ? (
        <Badge label={attrs.transmission} variant="neutral" />
      ) : null}
      {attrs.fuelType ? (
        <Badge label={attrs.fuelType} variant="neutral" />
      ) : null}

      {/* Tour & Activity Attributes */}
      {attrs.duration ? (
        <Badge label={`⏱️ ${attrs.duration}`} variant="warning" />
      ) : null}
      {attrs.groupType ? (
        <Badge label={attrs.groupType} variant="neutral" />
      ) : null}

      {/* Room Amenities Badges */}
      {visibleAmenities.map(am => (
        <Badge key={am} label={am} variant="neutral" />
      ))}
      {remainingAmenities > 0 ? (
        <Badge label={`+${remainingAmenities} amenities`} variant="neutral" />
      ) : null}

      {/* Inclusions Badges */}
      {visibleInclusions.map(inc => (
        <Badge key={inc} label={inc} variant="neutral" />
      ))}
      {remainingInclusions > 0 ? (
        <Badge label={`+${remainingInclusions} inclusions`} variant="neutral" />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
});
