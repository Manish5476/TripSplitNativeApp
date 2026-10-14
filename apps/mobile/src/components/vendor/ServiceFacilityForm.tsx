// src/components/vendor/ServiceFacilityForm.tsx
import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Text,
  TextInput,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from '../ui/Typography';
import {
  ROOM_TYPE_PRESETS,
  BED_TYPE_OPTIONS,
  MAX_GUESTS_OPTIONS,
  ROOM_AMENITIES_OPTIONS,
  CUISINE_OPTIONS,
  DIETARY_OPTIONS,
  MEAL_PERIOD_OPTIONS,
  VEHICLE_TYPE_PRESETS,
  TRANSMISSION_OPTIONS,
  FUEL_TYPE_OPTIONS,
  VEHICLE_INCLUSIONS_OPTIONS,
  TOUR_DURATION_OPTIONS,
  GROUP_TYPE_OPTIONS,
  TOUR_INCLUSIONS_OPTIONS,
  GOIBIBO_ROOM_INCLUSIONS,
  ROOM_VIEW_OPTIONS,
  ROOM_SIZE_PRESETS,
  CURATED_SERVICE_PHOTOS,
  getServiceFallbackImage,
} from '../../constants/serviceCatalog';

interface ServiceFacilityFormProps {
  serviceType: string;
  attributes: Record<string, any>;
  onChangeAttributes: (newAttrs: Record<string, any>) => void;
  onSelectPresetName?: (name: string) => void;
  businessMedia?: any[];
}

export function ServiceFacilityForm({
  serviceType,
  attributes,
  onChangeAttributes,
  onSelectPresetName,
  businessMedia = [],
}: ServiceFacilityFormProps) {
  const theme = useTheme();

  const updateAttr = (key: string, val: any) => {
    onChangeAttributes({
      ...attributes,
      [key]: val,
    });
  };

  const toggleArrayItem = (key: string, item: string) => {
    const list: string[] = Array.isArray(attributes[key])
      ? [...attributes[key]]
      : [];
    const idx = list.indexOf(item);
    if (idx > -1) {
      list.splice(idx, 1);
    } else {
      list.push(item);
    }
    updateAttr(key, list);
  };

  const isSelectedChip = (current: any, val: any) => current === val;

  const chipBaseStyle = {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  };

  const renderPhotoPicker = () => {
    const photoCategory =
      serviceType === 'room' ||
      serviceType === 'stay' ||
      serviceType === 'accommodation'
        ? 'room'
        : serviceType === 'table' ||
            serviceType === 'menu_item' ||
            serviceType === 'package' ||
            serviceType === 'dining' ||
            serviceType === 'restaurant'
          ? 'dining'
          : serviceType === 'rental_unit'
            ? 'rental'
            : 'tour';

    const categoryPresets =
      (CURATED_SERVICE_PHOTOS as any)[photoCategory] ||
      CURATED_SERVICE_PHOTOS.room;
    const currentPhoto = attributes.imageUrl || attributes.image;
    const fallbackPreview = getServiceFallbackImage(
      serviceType,
      attributes.roomType,
      attributes.cuisine,
    );
    const previewUri = currentPhoto || fallbackPreview;

    return (
      <View style={styles.photoSection}>
        <Typography
          variant="caption"
          weight="bold"
          style={{ color: theme.colors.primary, marginBottom: 8 }}
        >
          📷 SERVICE PHOTO & VISUAL PRESENTATION
        </Typography>

        {/* Live Image Preview Banner */}
        <View style={styles.previewCard}>
          <Image
            source={{ uri: previewUri }}
            style={styles.previewImage}
            resizeMode="cover"
          />
          <View style={styles.previewOverlay}>
            <Text style={styles.previewBadge}>
              {currentPhoto
                ? '✓ Selected Photo'
                : '✨ Recommended Visual Preview'}
            </Text>
          </View>
        </View>

        {/* Presets Horizontal Carousel */}
        <Typography
          variant="caption"
          style={{
            color: theme.colors.textSecondary,
            marginTop: 10,
            marginBottom: 6,
          }}
        >
          Tap to Select a High-Definition Photo:
        </Typography>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
        >
          {categoryPresets.map((preset: { label: string; url: string }) => {
            const isSel = attributes.imageUrl === preset.url;
            return (
              <TouchableOpacity
                key={preset.url}
                onPress={() => updateAttr('imageUrl', isSel ? '' : preset.url)}
                style={[
                  styles.presetThumbWrap,
                  {
                    borderColor: isSel
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                    borderWidth: isSel ? 2 : 1,
                  },
                ]}
              >
                <Image
                  source={{ uri: preset.url }}
                  style={styles.presetThumb}
                />
                <Text
                  style={[
                    styles.presetThumbLabel,
                    {
                      color: isSel
                        ? theme.colors.primary
                        : theme.colors.textSecondary,
                      fontWeight: isSel ? '700' : '500',
                    },
                  ]}
                  numberOfLines={1}
                >
                  {preset.label}
                </Text>
              </TouchableOpacity>
            );
          })}

          {/* Business Gallery Photos */}
          {Array.isArray(businessMedia) &&
            businessMedia.map((m: any) => {
              const mUrl = m.url || m.mediaUrl;
              if (!mUrl) return null;
              const isSel = attributes.imageUrl === mUrl;
              return (
                <TouchableOpacity
                  key={m.id || mUrl}
                  onPress={() => updateAttr('imageUrl', isSel ? '' : mUrl)}
                  style={[
                    styles.presetThumbWrap,
                    {
                      borderColor: isSel
                        ? theme.colors.primary
                        : theme.colors.borderLight,
                      borderWidth: isSel ? 2 : 1,
                    },
                  ]}
                >
                  <Image source={{ uri: mUrl }} style={styles.presetThumb} />
                  <Text
                    style={[
                      styles.presetThumbLabel,
                      {
                        color: isSel
                          ? theme.colors.primary
                          : theme.colors.textSecondary,
                        fontWeight: isSel ? '700' : '500',
                      },
                    ]}
                    numberOfLines={1}
                  >
                    Shop Photo
                  </Text>
                </TouchableOpacity>
              );
            })}
        </ScrollView>
      </View>
    );
  };

  /* -------------------------------------------------------------
   * 1. ROOM / STAY CONFIGURATION
   * ------------------------------------------------------------- */
  if (serviceType === 'room') {
    const roomAmenities: string[] = Array.isArray(attributes.amenities)
      ? attributes.amenities
      : [];
    const roomInclusions: string[] = Array.isArray(attributes.inclusions)
      ? attributes.inclusions
      : [];

    return (
      <View
        style={[
          styles.container,
          {
            borderColor: theme.colors.borderLight,
            backgroundColor: theme.isDark
              ? 'rgba(255,255,255,0.04)'
              : 'rgba(0,0,0,0.02)',
          },
        ]}
      >
        {renderPhotoPicker()}

        <Typography
          variant="caption"
          weight="bold"
          style={{
            color: theme.colors.primary,
            marginTop: 12,
            marginBottom: 8,
          }}
        >
          ROOM TYPE & FACILITIES
        </Typography>

        {/* Room Type Presets */}
        <Typography
          variant="caption"
          style={{ color: theme.colors.textSecondary, marginBottom: 6 }}
        >
          Room Category / Type
        </Typography>
        <View style={styles.chipRow}>
          {ROOM_TYPE_PRESETS.map(type => {
            const isSel = attributes.roomType === type;
            return (
              <TouchableOpacity
                key={type}
                onPress={() => {
                  updateAttr('roomType', isSel ? '' : type);
                  if (!isSel && onSelectPresetName) {
                    onSelectPresetName(type);
                  }
                }}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.colors.primary
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: isSel
                      ? theme.colors.textInverse
                      : theme.colors.textSecondary,
                    fontSize: 11,
                  }}
                >
                  {type}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Bedding Type */}
        <Typography
          variant="caption"
          style={{
            color: theme.colors.textSecondary,
            marginTop: 10,
            marginBottom: 6,
          }}
        >
          Bed Configuration
        </Typography>
        <View style={styles.chipRow}>
          {BED_TYPE_OPTIONS.map(bed => {
            const isSel = attributes.bedType === bed;
            return (
              <TouchableOpacity
                key={bed}
                onPress={() => updateAttr('bedType', isSel ? '' : bed)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.colors.primary
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: isSel
                      ? theme.colors.textInverse
                      : theme.colors.textSecondary,
                    fontSize: 11,
                  }}
                >
                  {bed}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Max Occupancy & Climate */}
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 10 }}>
          <View style={{ flex: 1 }}>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary, marginBottom: 6 }}
            >
              Max Guests
            </Typography>
            <View style={styles.chipRow}>
              {MAX_GUESTS_OPTIONS.map(g => {
                const isSel = attributes.maxGuests === g.value;
                return (
                  <TouchableOpacity
                    key={g.value}
                    onPress={() =>
                      updateAttr('maxGuests', isSel ? null : g.value)
                    }
                    style={[
                      chipBaseStyle,
                      {
                        borderColor: isSel
                          ? theme.colors.primary
                          : theme.colors.borderLight,
                        backgroundColor: isSel
                          ? theme.colors.primary
                          : 'transparent',
                      },
                    ]}
                  >
                    <Typography
                      variant="caption"
                      style={{
                        color: isSel
                          ? theme.colors.textInverse
                          : theme.colors.textSecondary,
                        fontSize: 11,
                      }}
                    >
                      {g.label}
                    </Typography>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={{ flex: 1 }}>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary, marginBottom: 6 }}
            >
              Air Conditioning (AC)
            </Typography>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {[
                { label: '❄️ AC', val: true },
                { label: 'Non-AC', val: false },
              ].map(opt => {
                const isSel = attributes.hasAc === opt.val;
                return (
                  <TouchableOpacity
                    key={opt.label}
                    onPress={() =>
                      updateAttr('hasAc', isSel ? undefined : opt.val)
                    }
                    style={[
                      chipBaseStyle,
                      {
                        flex: 1,
                        alignItems: 'center',
                        borderColor: isSel
                          ? theme.colors.primary
                          : theme.colors.borderLight,
                        backgroundColor: isSel
                          ? theme.colors.primary
                          : 'transparent',
                      },
                    ]}
                  >
                    <Typography
                      variant="caption"
                      style={{
                        color: isSel
                          ? theme.colors.textInverse
                          : theme.colors.textSecondary,
                        fontSize: 11,
                      }}
                    >
                      {opt.label}
                    </Typography>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* Room Size & Floor Area */}
        <Typography
          variant="caption"
          style={{
            color: theme.colors.textSecondary,
            marginTop: 10,
            marginBottom: 6,
          }}
        >
          Room Size / Floor Area
        </Typography>
        <View style={styles.chipRow}>
          {ROOM_SIZE_PRESETS.map(size => {
            const isSel = attributes.floorArea === size;
            return (
              <TouchableOpacity
                key={size}
                onPress={() => updateAttr('floorArea', isSel ? '' : size)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.colors.primary
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: isSel
                      ? theme.colors.textInverse
                      : theme.colors.textSecondary,
                    fontSize: 11,
                  }}
                >
                  {size}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Room View & Balcony */}
        <Typography
          variant="caption"
          style={{
            color: theme.colors.textSecondary,
            marginTop: 10,
            marginBottom: 6,
          }}
        >
          Room View & Balcony
        </Typography>
        <View style={styles.chipRow}>
          {ROOM_VIEW_OPTIONS.map(view => {
            const isSel = attributes.viewType === view;
            return (
              <TouchableOpacity
                key={view}
                onPress={() => updateAttr('viewType', isSel ? '' : view)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.colors.primary
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: isSel
                      ? theme.colors.textInverse
                      : theme.colors.textSecondary,
                    fontSize: 11,
                  }}
                >
                  {view}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Goibibo Signature Inclusions */}
        <Typography
          variant="caption"
          style={{
            color: theme.colors.textSecondary,
            marginTop: 12,
            marginBottom: 6,
          }}
        >
          Key Inclusions & Guest Perks (Tap to toggle)
        </Typography>
        <View style={styles.chipRow}>
          {GOIBIBO_ROOM_INCLUSIONS.map(inc => {
            const isSel = roomInclusions.includes(inc);
            return (
              <TouchableOpacity
                key={inc}
                onPress={() => toggleArrayItem('inclusions', inc)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel ? '#10B981' : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? 'rgba(16, 185, 129, 0.15)'
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  weight={isSel ? 'bold' : 'normal'}
                  style={{
                    color: isSel ? '#059669' : theme.colors.textSecondary,
                    fontSize: 11,
                  }}
                >
                  {isSel ? `✓ ${inc}` : inc}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Room Facilities & Amenities (Multi-Select) */}
        <Typography
          variant="caption"
          style={{
            color: theme.colors.textSecondary,
            marginTop: 12,
            marginBottom: 6,
          }}
        >
          Room Facilities & Amenities (Tap to select)
        </Typography>
        <View style={styles.chipRow}>
          {ROOM_AMENITIES_OPTIONS.map(am => {
            const isSel = roomAmenities.includes(am);
            return (
              <TouchableOpacity
                key={am}
                onPress={() => toggleArrayItem('amenities', am)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.isDark
                        ? 'rgba(99,102,241,0.2)'
                        : 'rgba(99,102,241,0.1)'
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  weight={isSel ? 'bold' : 'normal'}
                  style={{
                    color: isSel
                      ? theme.colors.primary
                      : theme.colors.textSecondary,
                    fontSize: 11,
                  }}
                >
                  {isSel ? `✓ ${am}` : am}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  }

  /* -------------------------------------------------------------
   * 2. DINING / FOOD / CUISINE CONFIGURATION
   * ------------------------------------------------------------- */
  if (
    serviceType === 'table' ||
    serviceType === 'menu_item' ||
    serviceType === 'package' ||
    serviceType === 'dining' ||
    serviceType === 'restaurant'
  ) {
    return (
      <View
        style={[
          styles.container,
          {
            borderColor: theme.colors.borderLight,
            backgroundColor: theme.isDark
              ? 'rgba(255,255,255,0.04)'
              : 'rgba(0,0,0,0.02)',
          },
        ]}
      >
        {renderPhotoPicker()}

        <Typography
          variant="caption"
          weight="bold"
          style={{
            color: theme.colors.primary,
            marginTop: 12,
            marginBottom: 8,
          }}
        >
          CUISINE & DIETARY DETAILS
        </Typography>

        <Typography
          variant="caption"
          style={{ color: theme.colors.textSecondary, marginBottom: 6 }}
        >
          Cuisine Type
        </Typography>
        <View style={styles.chipRow}>
          {CUISINE_OPTIONS.map(c => {
            const isSel = attributes.cuisine === c;
            return (
              <TouchableOpacity
                key={c}
                onPress={() => updateAttr('cuisine', isSel ? '' : c)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.colors.primary
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: isSel
                      ? theme.colors.textInverse
                      : theme.colors.textSecondary,
                    fontSize: 11,
                  }}
                >
                  {c}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>

        <Typography
          variant="caption"
          style={{
            color: theme.colors.textSecondary,
            marginTop: 10,
            marginBottom: 6,
          }}
        >
          Dietary Preference
        </Typography>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {DIETARY_OPTIONS.map(d => {
            let isSel = false;
            if (d.key === 'veg')
              isSel = attributes.isVeg === true && !attributes.isVegan;
            if (d.key === 'non_veg') isSel = attributes.isVeg === false;
            if (d.key === 'vegan') isSel = attributes.isVegan === true;
            if (d.key === 'none')
              isSel = attributes.isVeg == null && attributes.isVegan == null;

            return (
              <TouchableOpacity
                key={d.key}
                onPress={() => {
                  if (d.key === 'veg') {
                    onChangeAttributes({
                      ...attributes,
                      isVeg: true,
                      isVegan: undefined,
                    });
                  } else if (d.key === 'non_veg') {
                    onChangeAttributes({
                      ...attributes,
                      isVeg: false,
                      isVegan: undefined,
                    });
                  } else if (d.key === 'vegan') {
                    onChangeAttributes({
                      ...attributes,
                      isVeg: true,
                      isVegan: true,
                    });
                  } else {
                    onChangeAttributes({
                      ...attributes,
                      isVeg: undefined,
                      isVegan: undefined,
                    });
                  }
                }}
                style={[
                  chipBaseStyle,
                  {
                    flex: 1,
                    alignItems: 'center',
                    borderColor: isSel
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.isDark
                        ? 'rgba(99,102,241,0.2)'
                        : 'rgba(99,102,241,0.1)'
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  weight={isSel ? 'bold' : 'normal'}
                  style={{
                    color: isSel
                      ? theme.colors.primary
                      : theme.colors.textSecondary,
                    fontSize: 11,
                  }}
                >
                  {d.label}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>

        <Typography
          variant="caption"
          style={{
            color: theme.colors.textSecondary,
            marginTop: 10,
            marginBottom: 6,
          }}
        >
          Meal Period
        </Typography>
        <View style={styles.chipRow}>
          {MEAL_PERIOD_OPTIONS.map(m => {
            const isSel = attributes.mealPeriod === m;
            return (
              <TouchableOpacity
                key={m}
                onPress={() => updateAttr('mealPeriod', isSel ? '' : m)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.colors.primary
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: isSel
                      ? theme.colors.textInverse
                      : theme.colors.textSecondary,
                    fontSize: 11,
                  }}
                >
                  {m}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  }

  /* -------------------------------------------------------------
   * 3. VEHICLE / RENTAL UNIT CONFIGURATION
   * ------------------------------------------------------------- */
  if (serviceType === 'rental_unit') {
    const vehicleInclusions: string[] = Array.isArray(attributes.inclusions)
      ? attributes.inclusions
      : [];

    return (
      <View
        style={[
          styles.container,
          {
            borderColor: theme.colors.borderLight,
            backgroundColor: theme.isDark
              ? 'rgba(255,255,255,0.04)'
              : 'rgba(0,0,0,0.02)',
          },
        ]}
      >
        {renderPhotoPicker()}

        <Typography
          variant="caption"
          weight="bold"
          style={{
            color: theme.colors.primary,
            marginTop: 12,
            marginBottom: 8,
          }}
        >
          VEHICLE SPECIFICATIONS & INCLUSIONS
        </Typography>

        {/* Vehicle Presets */}
        <Typography
          variant="caption"
          style={{ color: theme.colors.textSecondary, marginBottom: 6 }}
        >
          Vehicle Category / Type
        </Typography>
        <View style={styles.chipRow}>
          {VEHICLE_TYPE_PRESETS.map(v => {
            const isSel = attributes.vehicleType === v;
            return (
              <TouchableOpacity
                key={v}
                onPress={() => {
                  updateAttr('vehicleType', isSel ? '' : v);
                  if (!isSel && onSelectPresetName) {
                    onSelectPresetName(v);
                  }
                }}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.colors.primary
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: isSel
                      ? theme.colors.textInverse
                      : theme.colors.textSecondary,
                    fontSize: 11,
                  }}
                >
                  {v}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Transmission & Fuel */}
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 10 }}>
          <View style={{ flex: 1 }}>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary, marginBottom: 6 }}
            >
              Transmission
            </Typography>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {TRANSMISSION_OPTIONS.map(tr => {
                const isSel = attributes.transmission === tr;
                return (
                  <TouchableOpacity
                    key={tr}
                    onPress={() => updateAttr('transmission', isSel ? '' : tr)}
                    style={[
                      chipBaseStyle,
                      {
                        flex: 1,
                        alignItems: 'center',
                        borderColor: isSel
                          ? theme.colors.primary
                          : theme.colors.borderLight,
                        backgroundColor: isSel
                          ? theme.colors.primary
                          : 'transparent',
                      },
                    ]}
                  >
                    <Typography
                      variant="caption"
                      style={{
                        color: isSel
                          ? theme.colors.textInverse
                          : theme.colors.textSecondary,
                        fontSize: 11,
                      }}
                    >
                      {tr}
                    </Typography>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={{ flex: 1 }}>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary, marginBottom: 6 }}
            >
              Fuel Type
            </Typography>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {FUEL_TYPE_OPTIONS.map(fuel => {
                const isSel = attributes.fuelType === fuel;
                return (
                  <TouchableOpacity
                    key={fuel}
                    onPress={() => updateAttr('fuelType', isSel ? '' : fuel)}
                    style={[
                      chipBaseStyle,
                      {
                        flex: 1,
                        alignItems: 'center',
                        borderColor: isSel
                          ? theme.colors.primary
                          : theme.colors.borderLight,
                        backgroundColor: isSel
                          ? theme.colors.primary
                          : 'transparent',
                      },
                    ]}
                  >
                    <Typography
                      variant="caption"
                      style={{
                        color: isSel
                          ? theme.colors.textInverse
                          : theme.colors.textSecondary,
                        fontSize: 11,
                      }}
                    >
                      {fuel}
                    </Typography>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* Vehicle Inclusions (Multi-Select) */}
        <Typography
          variant="caption"
          style={{
            color: theme.colors.textSecondary,
            marginTop: 12,
            marginBottom: 6,
          }}
        >
          Rental Inclusions & Highlights
        </Typography>
        <View style={styles.chipRow}>
          {VEHICLE_INCLUSIONS_OPTIONS.map(inc => {
            const isSel = vehicleInclusions.includes(inc);
            return (
              <TouchableOpacity
                key={inc}
                onPress={() => toggleArrayItem('inclusions', inc)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.isDark
                        ? 'rgba(99,102,241,0.2)'
                        : 'rgba(99,102,241,0.1)'
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  weight={isSel ? 'bold' : 'normal'}
                  style={{
                    color: isSel
                      ? theme.colors.primary
                      : theme.colors.textSecondary,
                    fontSize: 11,
                  }}
                >
                  {isSel ? `✓ ${inc}` : inc}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  }

  /* -------------------------------------------------------------
   * 4. TOUR & ACTIVITY CONFIGURATION
   * ------------------------------------------------------------- */
  if (serviceType === 'activity' || serviceType === 'tour') {
    const tourInclusions: string[] = Array.isArray(attributes.inclusions)
      ? attributes.inclusions
      : [];

    return (
      <View
        style={[
          styles.container,
          {
            borderColor: theme.colors.borderLight,
            backgroundColor: theme.isDark
              ? 'rgba(255,255,255,0.04)'
              : 'rgba(0,0,0,0.02)',
          },
        ]}
      >
        {renderPhotoPicker()}

        <Typography
          variant="caption"
          weight="bold"
          style={{
            color: theme.colors.primary,
            marginTop: 12,
            marginBottom: 8,
          }}
        >
          EXPERIENCE DURATION & INCLUSIONS
        </Typography>

        {/* Duration */}
        <Typography
          variant="caption"
          style={{ color: theme.colors.textSecondary, marginBottom: 6 }}
        >
          Duration
        </Typography>
        <View style={styles.chipRow}>
          {TOUR_DURATION_OPTIONS.map(dur => {
            const isSel = attributes.duration === dur;
            return (
              <TouchableOpacity
                key={dur}
                onPress={() => updateAttr('duration', isSel ? '' : dur)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.colors.primary
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: isSel
                      ? theme.colors.textInverse
                      : theme.colors.textSecondary,
                    fontSize: 11,
                  }}
                >
                  {dur}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Group Type */}
        <Typography
          variant="caption"
          style={{
            color: theme.colors.textSecondary,
            marginTop: 10,
            marginBottom: 6,
          }}
        >
          Tour Setup
        </Typography>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {GROUP_TYPE_OPTIONS.map(gt => {
            const isSel = attributes.groupType === gt;
            return (
              <TouchableOpacity
                key={gt}
                onPress={() => updateAttr('groupType', isSel ? '' : gt)}
                style={[
                  chipBaseStyle,
                  {
                    flex: 1,
                    alignItems: 'center',
                    borderColor: isSel
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.colors.primary
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: isSel
                      ? theme.colors.textInverse
                      : theme.colors.textSecondary,
                    fontSize: 11,
                  }}
                >
                  {gt}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Inclusions */}
        <Typography
          variant="caption"
          style={{
            color: theme.colors.textSecondary,
            marginTop: 12,
            marginBottom: 6,
          }}
        >
          Inclusions & Amenities
        </Typography>
        <View style={styles.chipRow}>
          {TOUR_INCLUSIONS_OPTIONS.map(inc => {
            const isSel = tourInclusions.includes(inc);
            return (
              <TouchableOpacity
                key={inc}
                onPress={() => toggleArrayItem('inclusions', inc)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.isDark
                        ? 'rgba(99,102,241,0.2)'
                        : 'rgba(99,102,241,0.1)'
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  weight={isSel ? 'bold' : 'normal'}
                  style={{
                    color: isSel
                      ? theme.colors.primary
                      : theme.colors.textSecondary,
                    fontSize: 11,
                  }}
                >
                  {isSel ? `✓ ${inc}` : inc}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        {
          borderColor: theme.colors.borderLight,
          backgroundColor: theme.isDark
            ? 'rgba(255,255,255,0.04)'
            : 'rgba(0,0,0,0.02)',
        },
      ]}
    >
      {renderPhotoPicker()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
    marginBottom: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  photoSection: {
    marginBottom: 14,
  },
  previewCard: {
    width: '100%',
    height: 140,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#1E293B',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  previewBadge: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  presetThumbWrap: {
    width: 95,
    height: 78,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#1E293B',
  },
  presetThumb: {
    width: '100%',
    height: 54,
  },
  presetThumbLabel: {
    fontSize: 9,
    textAlign: 'center',
    paddingHorizontal: 2,
    paddingVertical: 2,
  },
});
