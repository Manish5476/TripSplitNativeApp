import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ScrollView,
} from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import AppIcon from '../../../../../components/common/AppIcon';
import { ServiceCard } from '../../../../../components/vendor/ServiceCard';
import { EmptyState } from '../../../../../components/ui/EmptyState';
import { BusinessService } from '../../../../../types/local.types';
import { haptics } from '../../../../../utils/haptics';

interface ServicesTabProps {
  services: BusinessService[];
  businessRating?: number;
  onAddService: () => void;
  onEditService: (service: BusinessService) => void;
  onDeleteService: (serviceId: string) => void;
}

type ServiceCategoryFilter =
  'all' | 'rooms' | 'dining' | 'packages' | 'rentals';

export function ServicesTab({
  services,
  businessRating,
  onAddService,
  onEditService,
  onDeleteService,
}: ServicesTabProps) {
  const theme = useTheme();
  const [filter, setFilter] = useState<ServiceCategoryFilter>('all');

  const safeServices: BusinessService[] = useMemo(() => {
    if (Array.isArray(services)) return services;
    const raw = services as any;
    if (Array.isArray(raw?.services)) return raw.services;
    if (Array.isArray(raw?.data)) return raw.data;
    return [];
  }, [services]);

  const matchesCategory = (
    svc: BusinessService,
    cat: ServiceCategoryFilter,
  ): boolean => {
    if (cat === 'all') return true;
    const st = (
      (svc.serviceType || (svc as any).category || '') as string
    ).toLowerCase();
    if (cat === 'rooms') {
      return (
        st.includes('room') ||
        st.includes('stay') ||
        st.includes('suite') ||
        st.includes('villa') ||
        st.includes('cottage') ||
        st.includes('tent')
      );
    }
    if (cat === 'dining') {
      return (
        st.includes('din') ||
        st.includes('food') ||
        st.includes('rest') ||
        st.includes('cafe') ||
        st.includes('meal') ||
        st.includes('beverage')
      );
    }
    if (cat === 'packages') {
      return (
        st.includes('pack') ||
        st.includes('tour') ||
        st.includes('act') ||
        st.includes('trip') ||
        st.includes('exp')
      );
    }
    if (cat === 'rentals') {
      return (
        st.includes('rent') ||
        st.includes('bike') ||
        st.includes('car') ||
        st.includes('vehicle') ||
        st.includes('cab')
      );
    }
    return true;
  };

  const counts = useMemo(() => {
    return {
      all: safeServices.length,
      rooms: safeServices.filter(s => matchesCategory(s, 'rooms')).length,
      dining: safeServices.filter(s => matchesCategory(s, 'dining')).length,
      packages: safeServices.filter(s => matchesCategory(s, 'packages')).length,
      rentals: safeServices.filter(s => matchesCategory(s, 'rentals')).length,
    };
  }, [safeServices]);

  const filteredServices = useMemo(() => {
    return safeServices.filter(s => matchesCategory(s, filter));
  }, [safeServices, filter]);

  return (
    <View style={styles.container}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            Services & Menus ({safeServices.length})
          </Text>
          <Text
            style={[styles.subtitle, { color: theme.colors.textSecondary }]}
          >
            Manage pricing, suites, menu items, and rental inventory
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.light();
            onAddService();
          }}
          style={[styles.addBtn, { backgroundColor: theme.colors.primary }]}
        >
          <AppIcon name="plus" size={13} color={theme.colors.textInverse} />
          <Text
            style={[styles.addBtnText, { color: theme.colors.textInverse }]}
          >
            Add Service
          </Text>
        </TouchableOpacity>
      </View>

      {/* Filter Tabs Strip */}
      {safeServices.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterStrip}
        >
          {[
            { key: 'all' as const, label: 'All', count: counts.all },
            {
              key: 'rooms' as const,
              label: 'Rooms & Stays',
              count: counts.rooms,
            },
            {
              key: 'dining' as const,
              label: 'Dining & Food',
              count: counts.dining,
            },
            {
              key: 'packages' as const,
              label: 'Packages',
              count: counts.packages,
            },
            {
              key: 'rentals' as const,
              label: 'Rentals',
              count: counts.rentals,
            },
          ].map(tab => {
            const isSelected = filter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                activeOpacity={0.8}
                onPress={() => {
                  haptics.selection();
                  setFilter(tab.key);
                }}
                style={[
                  styles.filterTab,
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
                    styles.filterTabText,
                    {
                      color: isSelected
                        ? theme.colors.textInverse
                        : theme.colors.textPrimary,
                    },
                  ]}
                >
                  {tab.label} ({tab.count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {/* Services List */}
      {filteredServices.length === 0 ? (
        <EmptyState
          icon="package"
          title={
            safeServices.length === 0
              ? 'No services published yet'
              : `No ${filter} items found`
          }
          description={
            safeServices.length === 0
              ? 'Create your first room type, dining menu item, or tour package to receive bookings.'
              : `You do not have any published offerings matching the "${filter}" category.`
          }
          actionLabel={
            safeServices.length === 0
              ? 'Add Service / Room'
              : filter !== 'all'
                ? 'Show All Services'
                : undefined
          }
          onAction={
            safeServices.length === 0
              ? onAddService
              : filter !== 'all'
                ? () => setFilter('all')
                : undefined
          }
        />
      ) : (
        filteredServices.map(svc => (
          <ServiceCard
            key={svc.id}
            service={svc}
            isVendor={true}
            businessRating={businessRating}
            onEdit={() => onEditService(svc)}
            onDelete={() => onDeleteService(svc.id)}
          />
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  filterStrip: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
    marginBottom: 4,
  },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
