import React, { useMemo, useState } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { BottomSheet } from '../ui/BottomSheet';
import { Typography } from '../ui/Typography';
import AppIcon from '../common/AppIcon';
import {
  useMasterCities,
  useMasterCountries,
  useMasterDestinations,
  useMasterStates,
} from '../../hooks/useLocal';
import type {
  MasterCity,
  MasterCountry,
  MasterState,
} from '../../types/local.types';
import { haptics } from '../../utils/haptics';

export interface CascadingLocationSelection {
  country: string;
  countryIso2: string;
  state: string;
  stateCode: string;
  city: string;
  lat?: number;
  lng?: number;
}

interface LocationCascadingPickerProps {
  country?: string;
  countryIso2?: string;
  state?: string;
  stateCode?: string;
  city?: string;
  onChange: (selection: CascadingLocationSelection) => void;
  cityError?: string;
  allowCustomCityFallback?: boolean;
  testIDPrefix?: string;
  /** Render the selector inline inside a parent modal/sheet instead of opening a nested Modal. */
  inlineMode?: boolean;
}

type ActiveLevel = 'country' | 'state' | 'city' | null;

/**
 * Zero-cost Country -> State -> City cascading master picker synced with
 * `/api/v1/master/geo/*` + MMKV offline fallback.
 */
export function LocationCascadingPicker({
  country,
  countryIso2,
  state,
  stateCode,
  city,
  onChange,
  cityError,
  allowCustomCityFallback = true,
  testIDPrefix = 'geo-picker',
  inlineMode = false,
}: LocationCascadingPickerProps) {
  const theme = useTheme();
  const [activeLevel, setActiveLevel] = useState<ActiveLevel>(null);
  const [search, setSearch] = useState('');

  const { data: countries = [] } = useMasterCountries();

  const resolvedCountry = useMemo<MasterCountry | undefined>(() => {
    const codeNeedle = (countryIso2 || '').trim().toUpperCase();
    const nameNeedle = (country || '').trim().toUpperCase();
    return (
      countries.find(
        c =>
          (codeNeedle && c.iso2.toUpperCase() === codeNeedle) ||
          (nameNeedle && c.name.toUpperCase() === nameNeedle),
      ) || countries[0]
    );
  }, [countries, countryIso2, country]);

  const effectiveIso2 = resolvedCountry?.iso2 || countryIso2 || 'IN';
  const { data: states = [] } = useMasterStates(effectiveIso2);

  const resolvedState = useMemo<MasterState | undefined>(() => {
    const codeNeedle = (stateCode || '').trim().toUpperCase();
    const nameNeedle = (state || '').trim().toUpperCase();
    return states.find(
      s =>
        (codeNeedle && s.stateCode.toUpperCase() === codeNeedle) ||
        (nameNeedle && s.name.toUpperCase() === nameNeedle),
    );
  }, [states, stateCode, state]);

  const effectiveStateCode = resolvedState?.stateCode || stateCode || '';
  const { data: cities = [] } = useMasterCities(
    effectiveIso2,
    effectiveStateCode,
  );

  const openModal = (level: Exclude<ActiveLevel, null>) => {
    haptics.selection();
    setSearch('');
    setActiveLevel(level);
  };

  const handleSelectCountry = (c: MasterCountry) => {
    haptics.selection();
    setActiveLevel('state');
    setSearch('');
    onChange({
      country: c.name,
      countryIso2: c.iso2,
      state: '',
      stateCode: '',
      city: '',
    });
  };

  const handleSelectState = (s: MasterState) => {
    haptics.selection();
    setActiveLevel('city');
    setSearch('');
    onChange({
      country: resolvedCountry?.name || country || 'India',
      countryIso2: effectiveIso2,
      state: s.name,
      stateCode: s.stateCode,
      city: '',
    });
  };

  const handleSelectCity = (ci: MasterCity) => {
    haptics.selection();
    setActiveLevel(null);
    setSearch('');
    onChange({
      country: resolvedCountry?.name || country || 'India',
      countryIso2: effectiveIso2,
      state: resolvedState?.name || ci.stateName || state || '',
      stateCode: effectiveStateCode || ci.stateCode,
      city: ci.name,
      lat: ci.lat,
      lng: ci.lng,
    });
  };

  const q = search.trim().toLowerCase();

  const filteredCountries = useMemo(
    () =>
      q
        ? countries.filter(
            c =>
              c.name.toLowerCase().includes(q) ||
              c.iso2.toLowerCase().includes(q),
          )
        : countries,
    [countries, q],
  );

  const filteredStates = useMemo(
    () =>
      q
        ? states.filter(
            s =>
              s.name.toLowerCase().includes(q) ||
              s.stateCode.toLowerCase().includes(q),
          )
        : states,
    [states, q],
  );

  const filteredCities = useMemo(
    () => (q ? cities.filter(ci => ci.name.toLowerCase().includes(q)) : cities),
    [cities, q],
  );

  const selectorBody = (
    <View style={inlineMode ? styles.inlineSheetBody : styles.sheetBody}>
      <View
        style={[
          styles.searchBox,
          {
            backgroundColor: theme.colors.surfaceMuted,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <AppIcon name="search" size={15} color={theme.colors.textTertiary} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder={
            activeLevel === 'country'
              ? 'Search country or ISO code...'
              : activeLevel === 'state'
                ? 'Search state or province...'
                : 'Search city or town...'
          }
          placeholderTextColor={theme.colors.textTertiary}
          style={[styles.searchInput, { color: theme.colors.textPrimary }]}
          autoFocus={false}
        />
        {search.length > 0 ? (
          <Pressable onPress={() => setSearch('')} hitSlop={8}>
            <AppIcon name="x" size={15} color={theme.colors.textTertiary} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        nestedScrollEnabled={inlineMode}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}
      >
        {activeLevel === 'country' &&
          filteredCountries.map(c => {
            const selected = c.iso2 === effectiveIso2;
            return (
              <TouchableOpacity
                key={c.iso2}
                activeOpacity={0.8}
                onPress={() => handleSelectCountry(c)}
                style={[
                  styles.optionRow,
                  {
                    backgroundColor: selected
                      ? theme.colors.primaryBg
                      : theme.colors.surfaceElevated,
                    borderColor: selected
                      ? theme.colors.primaryBorder
                      : theme.colors.border,
                  },
                ]}
              >
                <Text style={styles.rowEmoji}>{c.emoji || '🌐'}</Text>
                <View style={{ flex: 1 }}>
                  <Typography
                    variant="body"
                    weight={selected ? 'bold' : 'semibold'}
                    style={{ color: theme.colors.textPrimary }}
                  >
                    {c.name}
                  </Typography>
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    {c.iso2} · {c.currency} · {c.phoneCode}
                  </Typography>
                </View>
                {selected ? (
                  <AppIcon
                    name="check"
                    size={16}
                    color={theme.colors.primary}
                  />
                ) : null}
              </TouchableOpacity>
            );
          })}

        {activeLevel === 'state' &&
          filteredStates.map(s => {
            const selected = s.stateCode === effectiveStateCode;
            return (
              <TouchableOpacity
                key={`${s.countryIso2}-${s.stateCode}`}
                activeOpacity={0.8}
                onPress={() => handleSelectState(s)}
                style={[
                  styles.optionRow,
                  {
                    backgroundColor: selected
                      ? theme.colors.primaryBg
                      : theme.colors.surfaceElevated,
                    borderColor: selected
                      ? theme.colors.primaryBorder
                      : theme.colors.border,
                  },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Typography
                    variant="body"
                    weight={selected ? 'bold' : 'semibold'}
                    style={{ color: theme.colors.textPrimary }}
                  >
                    {s.name}
                  </Typography>
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    {s.countryIso2}-{s.stateCode}
                  </Typography>
                </View>
                {selected ? (
                  <AppIcon
                    name="check"
                    size={16}
                    color={theme.colors.primary}
                  />
                ) : null}
              </TouchableOpacity>
            );
          })}

        {activeLevel === 'city' && (
          <>
            {filteredCities.map(ci => {
              const selected =
                Boolean(city) && city?.toLowerCase() === ci.name.toLowerCase();
              return (
                <TouchableOpacity
                  key={`${ci.countryIso2}-${ci.stateCode}-${ci.name}`}
                  activeOpacity={0.8}
                  onPress={() => handleSelectCity(ci)}
                  style={[
                    styles.optionRow,
                    {
                      backgroundColor: selected
                        ? theme.colors.primaryBg
                        : theme.colors.surfaceElevated,
                      borderColor: selected
                        ? theme.colors.primaryBorder
                        : theme.colors.border,
                    },
                  ]}
                >
                  <AppIcon
                    name="map-pin"
                    size={15}
                    color={
                      selected
                        ? theme.colors.primary
                        : theme.colors.textSecondary
                    }
                  />
                  <View style={{ flex: 1 }}>
                    <Typography
                      variant="body"
                      weight={selected ? 'bold' : 'semibold'}
                      style={{ color: theme.colors.textPrimary }}
                    >
                      {ci.name}
                    </Typography>
                    <Typography
                      variant="caption"
                      style={{ color: theme.colors.textSecondary }}
                    >
                      {ci.stateName || state} · Pin {ci.lat.toFixed(2)},{' '}
                      {ci.lng.toFixed(2)}
                    </Typography>
                  </View>
                  {selected ? (
                    <AppIcon
                      name="check"
                      size={16}
                      color={theme.colors.primary}
                    />
                  ) : null}
                </TouchableOpacity>
              );
            })}

            {allowCustomCityFallback && search.trim().length >= 2 ? (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  haptics.selection();
                  setActiveLevel(null);
                  onChange({
                    country: resolvedCountry?.name || country || 'India',
                    countryIso2: effectiveIso2,
                    state: resolvedState?.name || state || '',
                    stateCode: effectiveStateCode,
                    city: search.trim(),
                  });
                }}
                style={[
                  styles.optionRow,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.primaryBorder,
                  },
                ]}
              >
                <AppIcon
                  name="plus-circle"
                  size={16}
                  color={theme.colors.primary}
                />
                <Typography
                  variant="body"
                  weight="semibold"
                  style={{ color: theme.colors.primary, flex: 1 }}
                >
                  Use custom town "{search.trim()}"
                </Typography>
              </TouchableOpacity>
            ) : null}
          </>
        )}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.root}>
      {/* Row 1: Country + State */}
      <View style={styles.twoCol}>
        <View style={styles.col}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
            COUNTRY *
          </Text>
          <Pressable
            testID={`${testIDPrefix}-country-trigger`}
            onPress={() => openModal('country')}
            style={[
              styles.trigger,
              {
                backgroundColor: theme.colors.surfaceMuted,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text style={styles.emoji}>{resolvedCountry?.emoji || '🌐'}</Text>
            <Text
              style={[
                styles.triggerText,
                {
                  color:
                    country || resolvedCountry
                      ? theme.colors.textPrimary
                      : theme.colors.textTertiary,
                },
              ]}
              numberOfLines={1}
            >
              {country || resolvedCountry?.name || 'Select Country'}
            </Text>
            <AppIcon
              name="chevron-down"
              size={14}
              color={theme.colors.textTertiary}
            />
          </Pressable>
        </View>

        <View style={styles.col}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
            STATE / PROVINCE *
          </Text>
          <Pressable
            testID={`${testIDPrefix}-state-trigger`}
            onPress={() => openModal('state')}
            style={[
              styles.trigger,
              {
                backgroundColor: theme.colors.surfaceMuted,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.triggerText,
                {
                  color:
                    resolvedState?.name || state
                      ? theme.colors.textPrimary
                      : theme.colors.textTertiary,
                },
              ]}
              numberOfLines={1}
            >
              {resolvedState?.name || state || 'Select State'}
            </Text>
            <AppIcon
              name="chevron-down"
              size={14}
              color={theme.colors.textTertiary}
            />
          </Pressable>
        </View>
      </View>

      {/* Row 2: City */}
      <View style={styles.fieldGroup}>
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
          CITY *
        </Text>
        <Pressable
          testID={`${testIDPrefix}-city-trigger`}
          onPress={() => openModal(effectiveStateCode ? 'city' : 'state')}
          style={[
            styles.trigger,
            {
              backgroundColor: theme.colors.surfaceMuted,
              borderColor: cityError
                ? theme.colors.danger
                : theme.colors.border,
            },
          ]}
        >
          <AppIcon name="map-pin" size={14} color={theme.colors.primary} />
          <Text
            style={[
              styles.triggerText,
              {
                color: city
                  ? theme.colors.textPrimary
                  : theme.colors.textTertiary,
              },
            ]}
            numberOfLines={1}
          >
            {city ||
              (effectiveStateCode
                ? 'Select City (Auto-fills map pin)'
                : 'Choose State first to list cities')}
          </Text>
          <AppIcon
            name="chevron-down"
            size={14}
            color={theme.colors.textTertiary}
          />
        </Pressable>
        {cityError ? (
          <Text style={[styles.errText, { color: theme.colors.danger }]}>
            {cityError}
          </Text>
        ) : null}
      </View>

      {/* Inline Mode renders directly without nested Modal over BottomSheet */}
      {inlineMode && activeLevel !== null ? (
        <View
          style={[
            styles.inlinePanel,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            },
          ]}
          testID={`${testIDPrefix}-inline-panel`}
        >
          <View style={styles.inlinePanelHeader}>
            <Typography
              variant="caption"
              weight="bold"
              style={{ color: theme.colors.textPrimary }}
            >
              {activeLevel === 'country'
                ? 'Select Country'
                : activeLevel === 'state'
                  ? `States in ${resolvedCountry?.name || effectiveIso2}`
                  : `Cities in ${resolvedState?.name || effectiveStateCode}`}
            </Typography>
            <Pressable onPress={() => setActiveLevel(null)} hitSlop={8}>
              <AppIcon name="x" size={16} color={theme.colors.textSecondary} />
            </Pressable>
          </View>
          {selectorBody}
        </View>
      ) : null}

      {/* Searchable Selector Sheet */}
      {!inlineMode ? (
        <BottomSheet
          visible={activeLevel !== null}
          onClose={() => setActiveLevel(null)}
          title={
            activeLevel === 'country'
              ? 'Select Country'
              : activeLevel === 'state'
                ? `States in ${resolvedCountry?.name || effectiveIso2}`
                : `Cities in ${resolvedState?.name || effectiveStateCode}`
          }
          subtitle="Master geo catalog with auto-coordinates"
          snapPoints={['72%', '90%']}
          scrollable={false}
          testID={`${testIDPrefix}-sheet`}
        >
          {selectorBody}
        </BottomSheet>
      ) : null}
    </View>
  );
}

interface DestinationCascadeSheetProps {
  visible: boolean;
  onClose: () => void;
  selectedCity: string;
  selectedCountry?: string;
  onSelectDestination: (selection: {
    city: string;
    state?: string;
    country: string;
    countryIso2?: string;
    lat?: number;
    lng?: number;
  }) => void;
  onUseNearbyGps?: () => void;
}

/**
 * Editorial Destination Picker Modal combining featured regional destinations
 * with full Country -> State -> City cascading selection.
 */
export function DestinationCascadeSheet({
  visible,
  onClose,
  selectedCity,
  selectedCountry,
  onSelectDestination,
  onUseNearbyGps,
}: DestinationCascadeSheetProps) {
  const theme = useTheme();
  const { data: featured = [] } = useMasterDestinations();
  const [cascade, setCascade] = useState<CascadingLocationSelection>({
    country: selectedCountry || 'India',
    countryIso2: '',
    state: '',
    stateCode: '',
    city: selectedCity,
  });

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Choose Destination"
      subtitle="Pick a popular getaway or browse Country → State → City"
      snapPoints={['76%', '92%']}
      scrollable
      testID="destination-cascade-sheet"
    >
      <View style={styles.destModalBody}>
        {onUseNearbyGps ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              haptics.medium();
              onUseNearbyGps();
              onClose();
            }}
            style={[
              styles.gpsQuickBtn,
              {
                backgroundColor: theme.colors.primaryBg,
                borderColor: theme.colors.primaryBorder,
              },
            ]}
          >
            <AppIcon name="navigation" size={16} color={theme.colors.primary} />
            <View style={{ flex: 1 }}>
              <Typography
                variant="body"
                weight="bold"
                style={{ color: theme.colors.primary }}
              >
                Use Current GPS Location
              </Typography>
              <Typography
                variant="caption"
                style={{ color: theme.colors.textSecondary }}
              >
                Discover nearby stays, rides & guides around you
              </Typography>
            </View>
          </TouchableOpacity>
        ) : null}

        {featured.length > 0 ? (
          <View style={styles.featuredSection}>
            <Typography
              variant="caption"
              weight="bold"
              style={[
                styles.sectionHeading,
                { color: theme.colors.textSecondary },
              ]}
            >
              POPULAR DESTINATIONS
            </Typography>
            <View style={styles.featuredGrid}>
              {featured.map((d: any) => {
                const name = String(d.city || d.name || '');
                const active =
                  name.toLowerCase() === selectedCity.toLowerCase();
                return (
                  <TouchableOpacity
                    key={d.slug || name}
                    activeOpacity={0.82}
                    onPress={() => {
                      haptics.selection();
                      onSelectDestination({
                        city: name,
                        state: d.state,
                        country: d.country || 'India',
                      });
                      onClose();
                    }}
                    style={[
                      styles.featuredChip,
                      {
                        backgroundColor: active
                          ? theme.colors.primaryBg
                          : theme.colors.surfaceMuted,
                        borderColor: active
                          ? theme.colors.primaryBorder
                          : theme.colors.border,
                      },
                    ]}
                  >
                    <AppIcon
                      name="map-pin"
                      size={12}
                      color={
                        active
                          ? theme.colors.primary
                          : theme.colors.textSecondary
                      }
                    />
                    <Typography
                      variant="caption"
                      weight={active ? 'bold' : 'semibold'}
                      style={{
                        color: active
                          ? theme.colors.primary
                          : theme.colors.textPrimary,
                      }}
                    >
                      {name}
                    </Typography>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ) : null}

        <Typography
          variant="caption"
          weight="bold"
          style={[styles.sectionHeading, { color: theme.colors.textSecondary }]}
        >
          BROWSE BY COUNTRY → STATE → CITY
        </Typography>
        <LocationCascadingPicker
          country={cascade.country}
          countryIso2={cascade.countryIso2}
          state={cascade.state}
          stateCode={cascade.stateCode}
          city={cascade.city}
          inlineMode
          testIDPrefix="explore-dest-cascade"
          onChange={next => {
            setCascade(next);
            if (next.city) {
              onSelectDestination({
                city: next.city,
                state: next.state,
                country: next.country,
                countryIso2: next.countryIso2,
                lat: next.lat,
                lng: next.lng,
              });
              onClose();
            }
          }}
        />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  root: { gap: 10 },
  twoCol: { flexDirection: 'row', gap: 10 },
  col: { flex: 1 },
  fieldGroup: { gap: 4 },
  label: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  emoji: { fontSize: 16 },
  triggerText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
  },
  errText: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  sheetBody: {
    height: Math.round(Dimensions.get('window').height * 0.56),
    maxHeight: '100%',
    paddingHorizontal: 4,
    gap: 12,
  },
  inlinePanel: {
    marginTop: 8,
    borderRadius: 14,
    borderWidth: 1,
    padding: 10,
    gap: 8,
  },
  inlinePanelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  inlineSheetBody: {
    maxHeight: 260,
    gap: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    paddingVertical: 0,
  },
  listContent: { gap: 8, paddingBottom: 24 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  rowEmoji: { fontSize: 18 },
  destModalBody: { paddingHorizontal: 16, paddingBottom: 24, gap: 16 },
  gpsQuickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  featuredSection: { gap: 8 },
  sectionHeading: {
    fontSize: 11,
    letterSpacing: 0.7,
  },
  featuredGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  featuredChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
});
