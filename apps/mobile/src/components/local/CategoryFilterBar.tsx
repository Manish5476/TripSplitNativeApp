import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from '../ui/Typography';
import { BusinessCategory } from '../../types/local.types';
import { localMasterApi } from '../../services/api/local/master.api';
import { haptics } from '../../utils/haptics';

interface CategoryFilterBarProps {
  selectedCategory?: string;
  onSelectCategory: (category?: string) => void;
}

interface FilterCategory {
  label: string;
  value?: BusinessCategory;
  emoji?: string;
}

const CATEGORY_EMOJIS: Record<string, string> = {
  all: '✨',
  hotel: '🏨',
  resort: '🌴',
  homestay: '🏡',
  hostel: '🛏️',
  restaurant: '🍽️',
  cafe: '☕',
  bakery: '🥐',
  bike_rental: '🛵',
  car_rental: '🚙',
  cab: '🚕',
  taxi: '🚕',
  tour_operator: '🧭',
  tour_guide: '🗺️',
  activity_provider: '🏄',
  shop: '🛍️',
  photographer: '📸',
  stay: '🏨',
  dining: '🍽️',
  transport: '🚕',
  rental: '🛵',
  activity: '🏄',
};

const DEFAULT_CATEGORIES: FilterCategory[] = [
  { label: 'All Places', value: undefined, emoji: '✨' },
  { label: 'Hotels', value: 'hotel', emoji: '🏨' },
  { label: 'Resorts', value: 'resort', emoji: '🌴' },
  { label: 'Homestays', value: 'homestay', emoji: '🏡' },
  { label: 'Dining', value: 'restaurant', emoji: '🍽️' },
  { label: 'Cafes', value: 'cafe', emoji: '☕' },
  { label: 'Scooters & Bikes', value: 'bike_rental', emoji: '🛵' },
  { label: 'Cars', value: 'car_rental', emoji: '🚙' },
  { label: 'Cabs', value: 'cab', emoji: '🚕' },
  { label: 'Tours', value: 'tour_operator', emoji: '🧭' },
  { label: 'Activities', value: 'activity_provider', emoji: '🏄' },
  { label: 'Shops', value: 'shop', emoji: '🛍️' },
  { label: 'Photos', value: 'photographer', emoji: '📸' },
];

function CategoryFilterBarComponent({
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
            { label: 'All Places', value: undefined, emoji: '✨' },
            ...items.map((item: any) => {
              const val = (
                item.slug ||
                item.code ||
                item.id ||
                ''
              ).toLowerCase() as BusinessCategory;
              return {
                label: item.name || item.title || item.slug,
                value: val,
                emoji: CATEGORY_EMOJIS[val] || '📍',
              };
            }),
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

  const handleSelect = (val?: BusinessCategory) => {
    haptics.selection();
    onSelectCategory(val);
  };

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
          const emoji =
            cat.emoji ||
            CATEGORY_EMOJIS[(cat.value || 'all').toLowerCase()] ||
            '📍';

          return (
            <TouchableOpacity
              key={cat.label}
              activeOpacity={0.82}
              onPress={() => handleSelect(cat.value)}
              style={[
                styles.chip,
                {
                  backgroundColor: isSelected
                    ? theme.colors.primary
                    : theme.colors.surface,
                  borderColor: isSelected
                    ? theme.colors.primary
                    : theme.colors.borderLight,
                  shadowColor: isSelected ? theme.colors.primary : '#000',
                  shadowOpacity: isSelected ? 0.3 : 0.04,
                  shadowRadius: isSelected ? 6 : 2,
                  elevation: isSelected ? 3 : 1,
                },
              ]}
            >
              <Typography variant="caption" style={styles.chipEmoji}>
                {emoji}
              </Typography>
              <Typography
                variant="caption"
                weight={isSelected ? 'bold' : 'medium'}
                style={{
                  color: isSelected
                    ? theme.colors.textInverse
                    : theme.colors.textPrimary,
                  fontSize: 12,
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

export const CategoryFilterBar = React.memo(CategoryFilterBarComponent);

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
  },
  chipEmoji: {
    fontSize: 13,
    marginRight: 5,
  },
});
