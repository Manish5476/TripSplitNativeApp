import React, { useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from '../ui/Typography';
import { BusinessCategory } from '../../types/local.types';
import { useMasterBootstrap } from '../../hooks/useLocal';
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

function CategoryFilterBarComponent({
  selectedCategory,
  onSelectCategory,
}: CategoryFilterBarProps) {
  const theme = useTheme();
  const { activeBusinessCategories, resolveLabel } = useMasterBootstrap();

  const categories = useMemo<FilterCategory[]>(() => {
    const mapped = activeBusinessCategories.map(item => {
      const val = (
        item.slug ||
        item.id ||
        ''
      ).toLowerCase() as BusinessCategory;
      const emoji =
        typeof item.metadata?.emoji === 'string'
          ? item.metadata.emoji
          : CATEGORY_EMOJIS[val] || '📍';
      return {
        label: resolveLabel(item, undefined, item.name || item.slug),
        value: val,
        emoji,
      };
    });
    return [{ label: 'All Places', value: undefined, emoji: '✨' }, ...mapped];
  }, [activeBusinessCategories, resolveLabel]);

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
                    ? theme.colors.accent
                    : theme.colors.surface,
                  borderColor: isSelected
                    ? theme.colors.accent
                    : theme.colors.border,
                  shadowColor: isSelected ? theme.colors.accent : '#000',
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
                    ? theme.colors.accentOn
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
