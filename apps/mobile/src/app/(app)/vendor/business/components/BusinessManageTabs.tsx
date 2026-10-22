import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Text,
} from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import { haptics } from '../../../../../utils/haptics';

export type VendorManageTabKey =
  | 'OVERVIEW'
  | 'SERVICES'
  | 'OFFERS'
  | 'PHOTOS'
  | 'REVIEWS'
  | 'BOOKINGS'
  | 'RESERVATIONS'
  | 'LEADS';

interface BusinessManageTabsProps {
  activeTab: VendorManageTabKey;
  onSelectTab: (tab: VendorManageTabKey) => void;
  counts: {
    services?: number;
    offers?: number;
    photos?: number;
    reviews?: number;
    bookings?: number;
    reservations?: number;
    leads?: number;
  };
}

export function BusinessManageTabs({
  activeTab,
  onSelectTab,
  counts,
}: BusinessManageTabsProps) {
  const theme = useTheme();

  const tabs: Array<{
    key: VendorManageTabKey;
    label: string;
    count?: number;
  }> = [
    { key: 'OVERVIEW', label: 'Overview' },
    { key: 'SERVICES', label: 'Services', count: counts.services },
    { key: 'OFFERS', label: 'Offers', count: counts.offers },
    { key: 'PHOTOS', label: 'Photos', count: counts.photos },
    { key: 'REVIEWS', label: 'Reviews', count: counts.reviews },
    { key: 'BOOKINGS', label: 'Bookings', count: counts.bookings },
    { key: 'RESERVATIONS', label: 'Reservations', count: counts.reservations },
    { key: 'LEADS', label: 'Leads', count: counts.leads },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {tabs.map(tab => {
          const isSelected = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              activeOpacity={0.8}
              onPress={() => {
                haptics.selection();
                onSelectTab(tab.key);
              }}
              style={[
                styles.tabPill,
                {
                  backgroundColor: isSelected
                    ? theme.colors.primary
                    : theme.colors.card,
                  borderColor: isSelected
                    ? theme.colors.primary
                    : theme.colors.borderLight,
                },
              ]}
            >
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: isSelected
                      ? theme.colors.textInverse
                      : theme.colors.textPrimary,
                    fontWeight: isSelected ? '700' : '500',
                  },
                ]}
              >
                {tab.label}
                {tab.count !== undefined && tab.count > 0
                  ? ` (${tab.count})`
                  : ''}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tabPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  tabLabel: {
    fontSize: 12,
  },
});
