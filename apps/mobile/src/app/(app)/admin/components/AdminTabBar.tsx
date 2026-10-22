import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';

export type AdminTab = 'VERIFY' | 'MEDIA' | 'VENDORS';

interface AdminTabBarProps {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  bizCount: number;
  mediaCount: number;
  vendorCount: number;
}

export function AdminTabBar({
  activeTab,
  onTabChange,
  bizCount,
  mediaCount,
  vendorCount,
}: AdminTabBarProps) {
  const theme = useTheme();

  const tabs: { key: AdminTab; label: string; count: number }[] = [
    { key: 'VERIFY', label: 'Businesses', count: bizCount },
    { key: 'MEDIA', label: 'Media Queue', count: mediaCount },
    { key: 'VENDORS', label: 'Merchants', count: vendorCount },
  ];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.borderLight,
        },
      ]}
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
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginHorizontal: 16,
    padding: 4,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  tabPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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
