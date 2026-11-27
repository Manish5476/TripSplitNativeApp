import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import { Typography } from '../../../../../components/ui/Typography';
import { GlassCard } from '../../../../../components/ui/GlassCard';
import AppIcon from '../../../../../components/common/AppIcon';
import {
  BusinessReview,
  BusinessService,
} from '../../../../../types/local.types';
import { ServiceListItem } from './ServiceListItem';

interface BusinessServicesListViewProps {
  services: BusinessService[];
  reviews?: BusinessReview[];
  isOwnListing?: boolean;
  onViewDetails: (service: BusinessService) => void;
  onBook: (service: BusinessService) => void;
}

export function BusinessServicesListView({
  services,
  reviews,
  isOwnListing = false,
  onViewDetails,
  onBook,
}: BusinessServicesListViewProps) {
  const theme = useTheme();
  const [activeFilter, setActiveFilter] = useState<
    'all' | 'rooms' | 'dining' | 'packages'
  >('all');

  const hasDiningServices = services.some(
    svc =>
      svc.serviceType === 'table' ||
      svc.serviceType === 'menu_item' ||
      Boolean(svc.attributes?.cuisine),
  );
  const hasRoomServices = services.some(
    svc =>
      svc.serviceType === 'room' ||
      svc.serviceType === 'stay' ||
      svc.serviceType === 'accommodation',
  );
  const hasPackageServices = services.some(
    svc =>
      svc.serviceType === 'package' ||
      svc.serviceType === 'activity' ||
      svc.serviceType === 'tour' ||
      svc.serviceType === 'rental_unit',
  );

  const filteredServices = services.filter(svc => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'rooms') {
      return (
        svc.serviceType === 'room' ||
        svc.serviceType === 'stay' ||
        svc.serviceType === 'accommodation'
      );
    }
    if (activeFilter === 'dining') {
      return (
        svc.serviceType === 'table' ||
        svc.serviceType === 'menu_item' ||
        svc.serviceType === 'dining' ||
        Boolean(svc.attributes?.cuisine)
      );
    }
    if (activeFilter === 'packages') {
      return (
        svc.serviceType === 'package' ||
        svc.serviceType === 'activity' ||
        svc.serviceType === 'tour' ||
        svc.serviceType === 'rental_unit'
      );
    }
    return true;
  });

  const filterTabs = [
    { key: 'all', label: `All Stays & Services (${services.length})` },
    ...(hasRoomServices ? [{ key: 'rooms', label: '🛏️ Rooms & Suites' }] : []),
    ...(hasDiningServices ? [{ key: 'dining', label: '🍽️ Fine Dining' }] : []),
    ...(hasPackageServices
      ? [{ key: 'packages', label: '🎒 Curated Tours' }]
      : []),
  ];

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.sectionHeaderRow}>
        <View>
          <Typography
            variant="body"
            weight="bold"
            style={{
              color: theme.isDark ? '#F8FAFC' : '#0F172A',
              fontSize: 18,
              letterSpacing: -0.3,
            }}
          >
            Available Stays & Experiences
          </Typography>
          <Typography
            variant="caption"
            style={{
              color: theme.isDark ? '#94A3B8' : '#64748B',
              marginTop: 2,
            }}
          >
            Select an option below to view complete room specifications and
            reserve
          </Typography>
        </View>
      </View>

      {/* Filter Tabs if multiple categories exist */}
      {filterTabs.length > 2 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {filterTabs.map(tab => {
            const isSelected = activeFilter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                activeOpacity={0.8}
                onPress={() => setActiveFilter(tab.key as any)}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: isSelected
                      ? theme.colors.primary
                      : theme.colors.surface,
                    borderColor: isSelected
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    {
                      color: isSelected
                        ? theme.colors.textInverse
                        : theme.colors.textSecondary,
                      fontWeight: isSelected ? '700' : '500',
                    },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {/* Services List View */}
      {filteredServices.length > 0 ? (
        <View style={styles.listWrap}>
          {filteredServices.map(svc => (
            <ServiceListItem
              key={svc.id}
              service={svc}
              reviews={reviews}
              isOwnListing={isOwnListing}
              onViewDetails={onViewDetails}
              onBook={onBook}
            />
          ))}
        </View>
      ) : (
        <GlassCard
          variant="subtle"
          padding="md"
          style={{
            borderRadius: 16,
            marginVertical: 10,
            alignItems: 'center',
            paddingVertical: 24,
          }}
        >
          <AppIcon name="calendar" size={28} color={theme.colors.positive} />
          <Typography
            variant="body"
            weight="semibold"
            style={{
              color: theme.colors.textPrimary,
              marginTop: 10,
              fontSize: 15,
            }}
          >
            {services.length > 0
              ? 'No services found under this filter.'
              : 'Private Stays & Custom Bookings'}
          </Typography>
          <Typography
            variant="caption"
            style={{
              color: theme.colors.textSecondary,
              textAlign: 'center',
              marginTop: 4,
              paddingHorizontal: 20,
              lineHeight: 18,
            }}
          >
            {services.length > 0
              ? 'Try selecting "All Stays & Services" to browse all options.'
              : 'Current seasonal packages, private rates, and custom itineraries are available on request. Contact the business directly via Message or Call.'}
          </Typography>
        </GlassCard>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  filterScroll: {
    gap: 8,
    paddingBottom: 12,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterPillText: {
    fontSize: 12,
  },
  listWrap: {
    marginTop: 4,
  },
});
