import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from '../ui/Typography';
import { BusinessCategory } from '../../types/local.types';
import { localMasterApi } from '../../services/api/local/master.api';

interface CategoryFilterBarProps {
  selectedCategory?: string;
  onSelectCategory: (category?: string) => void;
}

interface FilterCategory {
  label: string;
  value?: BusinessCategory;
}

const DEFAULT_CATEGORIES: FilterCategory[] = [
  { label: 'All', value: undefined },
  { label: 'Hotels', value: 'hotel' },
  { label: 'Resorts', value: 'resort' },
  { label: 'Homestays', value: 'homestay' },
  { label: 'Restaurants', value: 'restaurant' },
  { label: 'Cafes', value: 'cafe' },
  { label: 'Bike Rentals', value: 'bike_rental' },
  { label: 'Car Rentals', value: 'car_rental' },
  { label: 'Cabs', value: 'cab' },
  { label: 'Tours', value: 'tour_operator' },
  { label: 'Activities', value: 'activity_provider' },
  { label: 'Shops', value: 'shop' },
  { label: 'Photographers', value: 'photographer' },
];

export function CategoryFilterBar({
  selectedCategory,
  onSelectCategory,
}: CategoryFilterBarProps) {
  const theme = useTheme();
  const [categories, setCategories] =
    useState<FilterCategory[]>(DEFAULT_CATEGORIES);

  useEffect(() => {
    let isMounted = true;
    localMasterApi
      .getBusinessCategories()
      .then(res => {
        if (!isMounted) return;
        const items =
          (res.data as any)?.data ||
          (res as any)?.data ||
          (Array.isArray(res.data) ? res.data : []);
        if (Array.isArray(items) && items.length > 0) {
          const mapped: FilterCategory[] = [
            { label: 'All', value: undefined },
            ...items.map((item: any) => ({
              label: item.name || item.title || item.slug,
              value: (
                item.slug ||
                item.code ||
                item.id ||
                ''
              ).toLowerCase() as BusinessCategory,
            })),
          ];
          setCategories(mapped);
        }
      })
      .catch(() => {
        // Fallback to DEFAULT_CATEGORIES
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {categories.map(cat => {
          const isSelected = !selectedCategory
            ? !cat.value
            : (cat.value || '').toLowerCase() ===
              selectedCategory.toLowerCase();
          return (
            <TouchableOpacity
              key={cat.label}
              activeOpacity={0.7}
              onPress={() => onSelectCategory(cat.value)}
              style={[
                styles.chip,
                {
                  backgroundColor: isSelected
                    ? theme.colors.primary
                    : theme.colors.surface,
                  borderColor: isSelected
                    ? theme.colors.primary
                    : theme.colors.border,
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
                }}
              >
                {cat.label}
              </Typography>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
});
