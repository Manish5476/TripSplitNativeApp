import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';

export type AdminTab =
  'VERIFY' | 'SERVICES' | 'MEDIA' | 'VENDORS' | 'PAYOUTS' | 'SUPPORT';

interface AdminTabBarProps {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  bizCount: number;
  serviceCount?: number;
  mediaCount: number;
  vendorCount: number;
}

export function AdminTabBar({
  activeTab,
  onTabChange,
  bizCount,
  serviceCount,
  mediaCount,
  vendorCount,
}: AdminTabBarProps) {
  const theme = useTheme();

  const tabs: { key: AdminTab; label: string; count?: number }[] = [
    { key: 'VERIFY', label: 'Businesses', count: bizCount },
    { key: 'SERVICES', label: 'Services', count: serviceCount },
    { key: 'MEDIA', label: 'Media', count: mediaCount },
    { key: 'VENDORS', label: 'Merchants', count: vendorCount },
    { key: 'PAYOUTS', label: 'Payouts' },
    { key: 'SUPPORT', label: 'Support' },
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.borderLight,
        },
      ]}
      contentContainerStyle={styles.scrollContent}
    >
      {tabs.map(tab => {
        const isSelected = activeTab === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            activeOpacity={0.85}
            onPress={() => onTabChange(tab.key)}
            style={[
              styles.tabPill,
              isSelected && {
                backgroundColor: theme.colors.primary,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.15,
                shadowRadius: 4,
                elevation: 2,
              },
            ]}
          >
            <Typography
              variant="caption"
              weight={isSelected ? 'bold' : 'medium'}
              style={{
                color: isSelected
                  ? theme.colors.textInverse
                  : theme.colors.textSecondary,
                fontSize: 12,
              }}
            >
              {tab.label}
            </Typography>
            {tab.count !== undefined ? (
              <View
                style={[
                  styles.countBadge,
                  {
                    backgroundColor: isSelected
                      ? 'rgba(255, 255, 255, 0.22)'
                      : `${theme.colors.textSecondary}15`,
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{
                    color: isSelected
                      ? theme.colors.textInverse
                      : theme.colors.textSecondary,
                    fontSize: 10,
                  }}
                >
                  {tab.count}
                </Typography>
              </View>
            ) : null}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 0,
    marginHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  scrollContent: {
    padding: 4,
    gap: 4,
  },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    gap: 6,
  },
  countBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 999,
  },
});
