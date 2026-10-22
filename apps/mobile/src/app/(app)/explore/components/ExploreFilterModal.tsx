import React from 'react';
import {
  View,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Switch,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import { Button } from '../../../../components/ui/Button';
import AppIcon from '../../../../components/common/AppIcon';
import { haptics } from '../../../../utils/haptics';
import { CATEGORY_GROUPS } from './categoryMatching';

export type SortOption =
  'recommended' | 'rating' | 'distance' | 'price_asc' | 'price_desc';

export type PriceRangeOption = 'all' | 'budget' | 'mid' | 'luxury';
export type RatingOption = 'all' | '4.0' | '4.5';

export interface FilterState {
  category: string;
  radiusKm: number;
  sortBy: SortOption;
  rating: RatingOption;
  priceRange: PriceRangeOption;
  verifiedOnly: boolean;
  instantOnly: boolean;
}

interface ExploreFilterModalProps {
  visible: boolean;
  onClose: () => void;
  filters: FilterState;
  onUpdateFilters: (newFilters: FilterState) => void;
  onResetFilters: () => void;
  isNearbyMode: boolean;
  resultsCount: number;
}

const RADIUS_OPTIONS = [5, 15, 25, 50, 100];

const SORT_OPTIONS: { id: SortOption; label: string; icon: string }[] = [
  { id: 'recommended', label: 'Recommended', icon: 'sparkles' },
  { id: 'rating', label: 'Highest Rated', icon: 'star' },
  { id: 'distance', label: 'Nearest First', icon: 'navigation' },
  { id: 'price_asc', label: 'Price: Low to High', icon: 'arrow-down' },
  { id: 'price_desc', label: 'Price: High to Low', icon: 'arrow-up' },
];

const RATING_OPTIONS: { id: RatingOption; label: string }[] = [
  { id: 'all', label: 'All Ratings' },
  { id: '4.0', label: '★ 4.0 & above' },
  { id: '4.5', label: '★ 4.5 & above' },
];

const PRICE_OPTIONS: { id: PriceRangeOption; label: string; sub: string }[] = [
  { id: 'all', label: 'Any', sub: 'All budgets' },
  { id: 'budget', label: 'Budget', sub: '< ₹2,000' },
  { id: 'mid', label: 'Standard', sub: '₹2,000 - ₹5,000' },
  { id: 'luxury', label: 'Luxury', sub: '₹5,000+' },
];

export function ExploreFilterModal({
  visible,
  onClose,
  filters,
  onUpdateFilters,
  onResetFilters,
  isNearbyMode,
  resultsCount,
}: ExploreFilterModalProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const handleSelectCategory = (catId: string) => {
    haptics.selection();
    onUpdateFilters({ ...filters, category: catId });
  };

  const handleSelectRadius = (r: number) => {
    haptics.selection();
    onUpdateFilters({ ...filters, radiusKm: r });
  };

  const handleSelectSort = (s: SortOption) => {
    haptics.selection();
    onUpdateFilters({ ...filters, sortBy: s });
  };

  const handleSelectRating = (rate: RatingOption) => {
    haptics.selection();
    onUpdateFilters({ ...filters, rating: rate });
  };

  const handleSelectPrice = (p: PriceRangeOption) => {
    haptics.selection();
    onUpdateFilters({ ...filters, priceRange: p });
  };

  const handleToggleVerified = (val: boolean) => {
    haptics.selection();
    onUpdateFilters({ ...filters, verifiedOnly: val });
  };

  const handleToggleInstant = (val: boolean) => {
    haptics.selection();
    onUpdateFilters({ ...filters, instantOnly: val });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheetContainer,
            {
              backgroundColor: theme.colors.card,
              paddingBottom: Math.max(insets.bottom, 16),
            },
          ]}
        >
          {/* Header */}
          <View
            style={[
              styles.header,
              { borderBottomColor: theme.colors.borderLight },
            ]}
          >
            <View style={styles.headerLeft}>
              <Typography
                variant="h3"
                weight="bold"
                style={{ color: theme.colors.textPrimary }}
              >
                Filters & Sorting
              </Typography>
              <Typography
                variant="caption"
                style={{ color: theme.colors.textSecondary, marginTop: 2 }}
              >
                Refine places to match your exact vibe
              </Typography>
            </View>

            <View style={styles.headerRight}>
              <TouchableOpacity
                onPress={() => {
                  haptics.light();
                  onResetFilters();
                }}
                style={styles.resetBtn}
              >
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{ color: theme.colors.primary }}
                >
                  Reset
                </Typography>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  haptics.light();
                  onClose();
                }}
                style={[
                  styles.closeBtn,
                  {
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.borderLight,
                  },
                ]}
              >
                <AppIcon name="x" size={18} color={theme.colors.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Scrollable Filter Body */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollBody}
          >
            {/* 1. Category */}
            <View style={styles.section}>
              <Typography
                variant="caption"
                weight="bold"
                style={styles.sectionTitle}
              >
                EXPERIENCE CATEGORY
              </Typography>

              <View style={styles.categoryWrap}>
                {CATEGORY_GROUPS.map(item => {
                  const isSelected = filters.category === item.id;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      activeOpacity={0.8}
                      onPress={() => handleSelectCategory(item.id)}
                      style={[
                        styles.categoryPill,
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
                      <Typography variant="caption" style={{ fontSize: 13 }}>
                        {item.emoji}
                      </Typography>
                      <Typography
                        variant="caption"
                        weight={isSelected ? 'bold' : 'normal'}
                        style={{
                          color: isSelected
                            ? theme.colors.textInverse
                            : theme.colors.textPrimary,
                          fontSize: 12,
                          marginLeft: 6,
                        }}
                      >
                        {item.label}
                      </Typography>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* 2. Radius (Nearby Mode Only) */}
            {isNearbyMode && (
              <View style={styles.section}>
                <View style={styles.sectionTitleRow}>
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={styles.sectionTitle}
                  >
                    SEARCH DISTANCE
                  </Typography>
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={{ color: theme.colors.primary }}
                  >
                    Within {filters.radiusKm} km
                  </Typography>
                </View>

                <View style={styles.segmentedRow}>
                  {RADIUS_OPTIONS.map(r => {
                    const isSelected = filters.radiusKm === r;
                    return (
                      <TouchableOpacity
                        key={r}
                        onPress={() => handleSelectRadius(r)}
                        style={[
                          styles.segmentButton,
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
                        <Typography
                          variant="caption"
                          weight={isSelected ? 'bold' : 'normal'}
                          style={{
                            color: isSelected
                              ? theme.colors.textInverse
                              : theme.colors.textPrimary,
                            fontSize: 12,
                          }}
                        >
                          {r} km
                        </Typography>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* 3. Sort Options */}
            <View style={styles.section}>
              <Typography
                variant="caption"
                weight="bold"
                style={styles.sectionTitle}
              >
                SORT BY
              </Typography>

              <View style={styles.sortList}>
                {SORT_OPTIONS.filter(s =>
                  isNearbyMode ? true : s.id !== 'distance',
                ).map(s => {
                  const isSelected = filters.sortBy === s.id;
                  return (
                    <TouchableOpacity
                      key={s.id}
                      activeOpacity={0.8}
                      onPress={() => handleSelectSort(s.id)}
                      style={[
                        styles.sortOptionRow,
                        {
                          backgroundColor: isSelected
                            ? `${theme.colors.primary}12`
                            : theme.colors.surface,
                          borderColor: isSelected
                            ? theme.colors.primary
                            : theme.colors.borderLight,
                        },
                      ]}
                    >
                      <View style={styles.sortLeft}>
                        <AppIcon
                          name={s.icon as any}
                          size={15}
                          color={
                            isSelected
                              ? theme.colors.primary
                              : theme.colors.textSecondary
                          }
                        />
                        <Typography
                          variant="body"
                          weight={isSelected ? 'bold' : 'normal'}
                          style={{
                            color: isSelected
                              ? theme.colors.primary
                              : theme.colors.textPrimary,
                            fontSize: 14,
                            marginLeft: 10,
                          }}
                        >
                          {s.label}
                        </Typography>
                      </View>

                      <View
                        style={[
                          styles.radioCircle,
                          {
                            borderColor: isSelected
                              ? theme.colors.primary
                              : theme.colors.border,
                            backgroundColor: isSelected
                              ? theme.colors.primary
                              : 'transparent',
                          },
                        ]}
                      >
                        {isSelected && <View style={styles.radioInnerDot} />}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* 4. Price / Budget Range */}
            <View style={styles.section}>
              <Typography
                variant="caption"
                weight="bold"
                style={styles.sectionTitle}
              >
                PRICE BUDGET
              </Typography>

              <View style={styles.priceGrid}>
                {PRICE_OPTIONS.map(p => {
                  const isSelected = filters.priceRange === p.id;
                  return (
                    <TouchableOpacity
                      key={p.id}
                      activeOpacity={0.8}
                      onPress={() => handleSelectPrice(p.id)}
                      style={[
                        styles.priceCard,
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
                      <Typography
                        variant="caption"
                        weight="bold"
                        style={{
                          color: isSelected
                            ? theme.colors.textInverse
                            : theme.colors.textPrimary,
                          fontSize: 13,
                        }}
                      >
                        {p.label}
                      </Typography>
                      <Typography
                        variant="caption"
                        style={{
                          color: isSelected
                            ? 'rgba(255,255,255,0.85)'
                            : theme.colors.textSecondary,
                          fontSize: 11,
                          marginTop: 2,
                        }}
                      >
                        {p.sub}
                      </Typography>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* 5. Minimum Rating */}
            <View style={styles.section}>
              <Typography
                variant="caption"
                weight="bold"
                style={styles.sectionTitle}
              >
                MINIMUM RATING
              </Typography>

              <View style={styles.segmentedRow}>
                {RATING_OPTIONS.map(r => {
                  const isSelected = filters.rating === r.id;
                  return (
                    <TouchableOpacity
                      key={r.id}
                      onPress={() => handleSelectRating(r.id)}
                      style={[
                        styles.segmentButton,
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
                      <Typography
                        variant="caption"
                        weight={isSelected ? 'bold' : 'normal'}
                        style={{
                          color: isSelected
                            ? theme.colors.textInverse
                            : theme.colors.textPrimary,
                          fontSize: 12,
                        }}
                      >
                        {r.label}
                      </Typography>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* 6. Trust & Booking Guarantees */}
            <View style={styles.section}>
              <Typography
                variant="caption"
                weight="bold"
                style={styles.sectionTitle}
              >
                TRUST & CONVENIENCE
              </Typography>

              <View
                style={[
                  styles.toggleCard,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.borderLight,
                  },
                ]}
              >
                <View style={styles.toggleTextCol}>
                  <View style={styles.toggleRowHeader}>
                    <AppIcon name="shield-check" size={15} color="#10B981" />
                    <Typography
                      variant="body"
                      weight="bold"
                      style={{
                        color: theme.colors.textPrimary,
                        fontSize: 13,
                        marginLeft: 6,
                      }}
                    >
                      Verified Partners Only
                    </Typography>
                  </View>
                  <Typography
                    variant="caption"
                    style={{
                      color: theme.colors.textSecondary,
                      fontSize: 11,
                      marginTop: 2,
                    }}
                  >
                    Only show venues with verified business credentials
                  </Typography>
                </View>

                <Switch
                  value={filters.verifiedOnly}
                  onValueChange={handleToggleVerified}
                  trackColor={{
                    false: theme.colors.borderLight,
                    true: theme.colors.primary,
                  }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View
                style={[
                  styles.toggleCard,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.borderLight,
                    marginTop: 8,
                  },
                ]}
              >
                <View style={styles.toggleTextCol}>
                  <View style={styles.toggleRowHeader}>
                    <AppIcon name="zap" size={15} color="#F59E0B" />
                    <Typography
                      variant="body"
                      weight="bold"
                      style={{
                        color: theme.colors.textPrimary,
                        fontSize: 13,
                        marginLeft: 6,
                      }}
                    >
                      Instant Bookings Only
                    </Typography>
                  </View>
                  <Typography
                    variant="caption"
                    style={{
                      color: theme.colors.textSecondary,
                      fontSize: 11,
                      marginTop: 2,
                    }}
                  >
                    Places with instant reservation quotes and available rates
                  </Typography>
                </View>

                <Switch
                  value={filters.instantOnly}
                  onValueChange={handleToggleInstant}
                  trackColor={{
                    false: theme.colors.borderLight,
                    true: theme.colors.primary,
                  }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
          </ScrollView>

          {/* Footer Actions */}
          <View
            style={[
              styles.footer,
              {
                borderTopColor: theme.colors.borderLight,
                backgroundColor: theme.colors.card,
              },
            ]}
          >
            <Button
              title={`Show ${resultsCount} Places`}
              variant="primary"
              size="lg"
              fullWidth
              onPress={() => {
                haptics.medium();
                onClose();
              }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '88%',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: {
        elevation: 16,
      },
    }),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  resetBtn: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  scrollBody: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  section: {
    marginBottom: 22,
  },
  sectionTitle: {
    fontSize: 11,
    letterSpacing: 0.8,
    color: '#64748B',
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  segmentedRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  sortList: {
    gap: 8,
  },
  sortOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  sortLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInnerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  priceGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  priceCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  toggleTextCol: {
    flex: 1,
    paddingRight: 10,
  },
  toggleRowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
  },
});
