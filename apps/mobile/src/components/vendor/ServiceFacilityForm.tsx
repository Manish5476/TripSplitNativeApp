// src/components/vendor/ServiceFacilityForm.tsx
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Text,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from '../ui/Typography';
import AppIcon from '../common/AppIcon';
import { appAlert } from '../../utils/dialog';
import { usersApi } from '../../services/api/users.api';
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
  isDiningBusinessCategory,
} from '../../constants/serviceCatalog';
import { resolveMediaUri } from '../../utils/formatters';

interface ServiceFacilityFormProps {
  serviceType: string;
  businessCategory?: string;
  attributes: Record<string, any>;
  onChangeAttributes: (newAttrs: Record<string, any>) => void;
  onSelectPresetName?: (name: string) => void;
  businessMedia?: any[];
}

export function ServiceFacilityForm({
  serviceType,
  businessCategory,
  attributes,
  onChangeAttributes,
  onSelectPresetName,
  businessMedia = [],
}: ServiceFacilityFormProps) {
  const theme = useTheme();
  const isDiningCat = isDiningBusinessCategory(businessCategory);
  const [previewLoadError, setPreviewLoadError] = useState(false);

  const updateAttr = (key: string, val: any) => {
    onChangeAttributes({
      ...attributes,
      [key]: val,
    });
  };

  const updateAttrs = (patch: Record<string, any>) => {
    onChangeAttributes({
      ...attributes,
      ...patch,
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

  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const handlePickPhoto = async (useCamera = false) => {
    try {
      const options: any = {
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.85,
      };

      const result = useCamera
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);

      if (!result.canceled && result.assets?.[0]?.uri) {
        setIsUploadingPhoto(true);
        setPreviewLoadError(false);
        const localUri = result.assets[0].uri;
        updateAttrs({ imageUrl: localUri, isCustomPhoto: true });

        try {
          const res = await usersApi.uploadProfilePicture(localUri);
          const rawUrl = res.data?.photoURL || res.data?.url;
          if (rawUrl) {
            updateAttrs({
              imageUrl: resolveMediaUri(rawUrl),
              isCustomPhoto: true,
            });
          }
        } catch {
          // Keep local preview if offline
        }
      }
    } catch (err: any) {
      appAlert(
        'Upload Error',
        err.message || 'Could not process selected image.',
      );
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const renderPhotoPicker = () => {
    const bizCat = String(businessCategory || '').toLowerCase();
    const photoCategory =
      serviceType === 'room' ||
      serviceType === 'stay' ||
      serviceType === 'accommodation'
        ? 'room'
        : serviceType === 'table' ||
            serviceType === 'menu_item' ||
            serviceType === 'dining' ||
            serviceType === 'restaurant' ||
            (serviceType === 'package' && isDiningCat)
          ? 'dining'
          : serviceType === 'package' &&
              ['hotel', 'resort', 'homestay', 'hostel', 'stay'].includes(bizCat)
            ? 'room'
            : serviceType === 'rental_unit' ||
                (serviceType === 'package' &&
                  [
                    'cab',
                    'taxi',
                    'bike_rental',
                    'car_rental',
                    'rental',
                  ].includes(bizCat))
              ? 'rental'
              : 'tour';

    const categoryPresets =
      (CURATED_SERVICE_PHOTOS as any)[photoCategory] ||
      CURATED_SERVICE_PHOTOS.room;
    const currentPhoto = resolveMediaUri(
      attributes.imageUrl || attributes.image,
    );
    const fallbackPreview = getServiceFallbackImage(
      serviceType,
      attributes.roomType,
      attributes.cuisine,
    );
    const previewUri = previewLoadError
      ? fallbackPreview
      : currentPhoto || fallbackPreview;

    return (
      <View style={styles.photoSection}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
          }}
        >
          <Typography
            variant="caption"
            weight="bold"
            style={{ color: theme.colors.accent }}
          >
            📷 ORIGINAL SERVICE PHOTO & MEDIA
          </Typography>
          {attributes.isCustomPhoto ? (
            <Text
              style={{
                fontSize: 10,
                color: theme.colors.positive,
                fontWeight: 'bold',
              }}
            >
              ✓ Original Photo Attached
            </Text>
          ) : null}
        </View>

        {/* Live Image Preview Banner */}
        <View
          style={[
            styles.previewCard,
            { backgroundColor: theme.colors.surfaceElevated },
          ]}
        >
          <Image
            source={{ uri: previewUri }}
            style={styles.previewImage}
            resizeMode="cover"
            onError={() => setPreviewLoadError(true)}
          />
          <View style={styles.previewOverlay}>
            <Text style={[styles.previewBadge, { color: theme.colors.white }]}>
              {attributes.isCustomPhoto
                ? '🌟 Original Service Photo'
                : currentPhoto
                  ? '✓ Catalog Selected'
                  : '✨ Recommended Visual Preview'}
            </Text>
          </View>
          {isUploadingPhoto && (
            <View style={styles.uploadingOverlay}>
              <ActivityIndicator size="small" color={theme.colors.white} />
              <Text
                style={[styles.uploadingText, { color: theme.colors.white }]}
              >
                Processing photo...
              </Text>
            </View>
          )}
        </View>

        {/* Upload Original Real Photo Buttons */}
        <View style={styles.uploadActionsRow}>
          <TouchableOpacity
            style={[
              styles.uploadBtn,
              {
                backgroundColor: theme.colors.accent,
                borderColor: theme.colors.accent,
              },
            ]}
            onPress={() => handlePickPhoto(false)}
            disabled={isUploadingPhoto}
            activeOpacity={0.8}
          >
            <AppIcon name="image" size={14} color={theme.colors.accentOn} />
            <Text
              style={[styles.uploadBtnText, { color: theme.colors.accentOn }]}
            >
              Upload from Gallery
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.uploadBtn,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
            ]}
            onPress={() => handlePickPhoto(true)}
            disabled={isUploadingPhoto}
            activeOpacity={0.8}
          >
            <AppIcon name="camera" size={14} color={theme.colors.textPrimary} />
            <Text
              style={[
                styles.uploadBtnText,
                { color: theme.colors.textPrimary },
              ]}
            >
              Camera
            </Text>
          </TouchableOpacity>

          {currentPhoto ? (
            <TouchableOpacity
              style={[
                styles.clearBtn,
                {
                  borderColor: theme.colors.negative,
                  backgroundColor: `${theme.colors.negative}18`,
                },
              ]}
              onPress={() => {
                setPreviewLoadError(false);
                updateAttrs({ imageUrl: '', isCustomPhoto: false });
              }}
              activeOpacity={0.8}
            >
              <AppIcon name="x" size={13} color={theme.colors.negative} />
              <Text
                style={[styles.clearBtnText, { color: theme.colors.negative }]}
              >
                Clear
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Custom URL Input */}
        <View style={styles.urlInputRow}>
          <TextInput
            placeholder="Or paste image link (https://...)"
            placeholderTextColor={theme.colors.textTertiary}
            value={
              attributes.imageUrl && !attributes.imageUrl.startsWith('file://')
                ? attributes.imageUrl
                : ''
            }
            onChangeText={txt => {
              setPreviewLoadError(false);
              updateAttrs({
                imageUrl: txt,
                isCustomPhoto: Boolean(txt.trim()),
              });
            }}
            style={[
              styles.urlInput,
              {
                color: theme.colors.textPrimary,
                borderColor: theme.colors.borderLight,
                backgroundColor: theme.colors.surfaceMuted,
              },
            ]}
            autoCapitalize="none"
          />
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
          Or Choose from Curated Stock Presets:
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
                onPress={() => {
                  setPreviewLoadError(false);
                  updateAttrs({
                    imageUrl: isSel ? '' : preset.url,
                    isCustomPhoto: false,
                  });
                }}
                style={[
                  styles.presetThumbWrap,
                  {
                    borderColor: isSel
                      ? theme.colors.accent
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
                        ? theme.colors.accent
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
                        ? theme.colors.accent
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
                          ? theme.colors.accent
                          : theme.colors.textSecondary,
                        fontWeight: isSel ? '700' : '500',
                      },
                    ]}
                    numberOfLines={1}
                  >
                    Service Photo
                  </Text>
                </TouchableOpacity>
              );
            })}
        </ScrollView>

        {/* YouTube Video Showcase Link */}
        <View style={styles.youtubeInputSection}>
          <View style={styles.youtubeHeaderRow}>
            <View
              style={[
                styles.youtubeIconWrap,
                { backgroundColor: theme.colors.negative },
              ]}
            >
              <AppIcon name="play" size={10} color={theme.colors.white} />
            </View>
            <Typography
              variant="caption"
              weight="bold"
              style={{
                color: theme.colors.textPrimary,
                marginLeft: 6,
                fontSize: 11,
              }}
            >
              YOUTUBE VIDEO SHOWCASE / VIRTUAL TOUR
            </Typography>
          </View>
          <TextInput
            placeholder="Paste YouTube link (https://youtube.com/watch?v=... or https://youtu.be/...)"
            placeholderTextColor={theme.colors.textTertiary}
            value={attributes.youtubeUrl || attributes.videoUrl || ''}
            onChangeText={txt => {
              updateAttr('youtubeUrl', txt.trim());
              updateAttr('videoUrl', txt.trim());
            }}
            style={[
              styles.urlInput,
              {
                color: theme.colors.textPrimary,
                borderColor: theme.colors.borderLight,
                backgroundColor: theme.colors.surfaceMuted,
                marginTop: 6,
              },
            ]}
            autoCapitalize="none"
          />
          <Typography
            variant="caption"
            style={{
              color: theme.colors.textTertiary,
              marginTop: 4,
              fontSize: 10,
              lineHeight: 14,
            }}
          >
            Showcases an interactive HD walk-through of your room and amenities
            directly in the app, with 1-tap sharing for guests.
          </Typography>
        </View>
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
            color: theme.colors.accent,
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
          {ROOM_TYPE_PRESETS.map((type: string) => {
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
                      ? theme.colors.accent
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.colors.accent
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: isSel
                      ? theme.colors.accentOn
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
          {BED_TYPE_OPTIONS.map((bed: string) => {
            const isSel = attributes.bedType === bed;
            return (
              <TouchableOpacity
                key={bed}
                onPress={() => updateAttr('bedType', isSel ? '' : bed)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.accent
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.colors.accent
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: isSel
                      ? theme.colors.accentOn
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
              {MAX_GUESTS_OPTIONS.map((g: any) => {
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
                          ? theme.colors.accent
                          : theme.colors.borderLight,
                        backgroundColor: isSel
                          ? theme.colors.accent
                          : 'transparent',
                      },
                    ]}
                  >
                    <Typography
                      variant="caption"
                      style={{
                        color: isSel
                          ? theme.colors.accentOn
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
                          ? theme.colors.accent
                          : theme.colors.borderLight,
                        backgroundColor: isSel
                          ? theme.colors.accent
                          : 'transparent',
                      },
                    ]}
                  >
                    <Typography
                      variant="caption"
                      style={{
                        color: isSel
                          ? theme.colors.accentOn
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
          {ROOM_SIZE_PRESETS.map((size: string) => {
            const isSel = attributes.floorArea === size;
            return (
              <TouchableOpacity
                key={size}
                onPress={() => updateAttr('floorArea', isSel ? '' : size)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.accent
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.colors.accent
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: isSel
                      ? theme.colors.accentOn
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
          {ROOM_VIEW_OPTIONS.map((view: string) => {
            const isSel = attributes.viewType === view;
            return (
              <TouchableOpacity
                key={view}
                onPress={() => updateAttr('viewType', isSel ? '' : view)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.accent
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.colors.accent
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: isSel
                      ? theme.colors.accentOn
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
          {GOIBIBO_ROOM_INCLUSIONS.map((inc: string) => {
            const isSel = roomInclusions.includes(inc);
            return (
              <TouchableOpacity
                key={inc}
                onPress={() => toggleArrayItem('inclusions', inc)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.positive
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? `${theme.colors.positive}20`
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  weight={isSel ? 'bold' : 'normal'}
                  style={{
                    color: isSel
                      ? theme.colors.positive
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
          {ROOM_AMENITIES_OPTIONS.map((am: string) => {
            const isSel = roomAmenities.includes(am);
            return (
              <TouchableOpacity
                key={am}
                onPress={() => toggleArrayItem('amenities', am)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.accent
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
                      ? theme.colors.accent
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
    serviceType === 'dining' ||
    serviceType === 'restaurant' ||
    (serviceType === 'package' && isDiningCat)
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
            color: theme.colors.accent,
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
          {CUISINE_OPTIONS.map((c: string) => {
            const isSel = attributes.cuisine === c;
            return (
              <TouchableOpacity
                key={c}
                onPress={() => updateAttr('cuisine', isSel ? '' : c)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.accent
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.colors.accent
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: isSel
                      ? theme.colors.accentOn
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
          {DIETARY_OPTIONS.map((d: any) => {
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
                      ? theme.colors.accent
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
                      ? theme.colors.accent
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
          {MEAL_PERIOD_OPTIONS.map((m: string) => {
            const isSel = attributes.mealPeriod === m;
            return (
              <TouchableOpacity
                key={m}
                onPress={() => updateAttr('mealPeriod', isSel ? '' : m)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.accent
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.colors.accent
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: isSel
                      ? theme.colors.accentOn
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
            color: theme.colors.accent,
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
          {VEHICLE_TYPE_PRESETS.map((v: string) => {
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
                      ? theme.colors.accent
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.colors.accent
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: isSel
                      ? theme.colors.accentOn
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
              {TRANSMISSION_OPTIONS.map((tr: string) => {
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
                          ? theme.colors.accent
                          : theme.colors.borderLight,
                        backgroundColor: isSel
                          ? theme.colors.accent
                          : 'transparent',
                      },
                    ]}
                  >
                    <Typography
                      variant="caption"
                      style={{
                        color: isSel
                          ? theme.colors.accentOn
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
              {FUEL_TYPE_OPTIONS.map((fuel: string) => {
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
                          ? theme.colors.accent
                          : theme.colors.borderLight,
                        backgroundColor: isSel
                          ? theme.colors.accent
                          : 'transparent',
                      },
                    ]}
                  >
                    <Typography
                      variant="caption"
                      style={{
                        color: isSel
                          ? theme.colors.accentOn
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
          {VEHICLE_INCLUSIONS_OPTIONS.map((inc: string) => {
            const isSel = vehicleInclusions.includes(inc);
            return (
              <TouchableOpacity
                key={inc}
                onPress={() => toggleArrayItem('inclusions', inc)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.accent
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
                      ? theme.colors.accent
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
  if (
    serviceType === 'activity' ||
    serviceType === 'tour' ||
    (serviceType === 'package' && !isDiningCat)
  ) {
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
            color: theme.colors.accent,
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
          {TOUR_DURATION_OPTIONS.map((dur: string) => {
            const isSel = attributes.duration === dur;
            return (
              <TouchableOpacity
                key={dur}
                onPress={() => updateAttr('duration', isSel ? '' : dur)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.accent
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.colors.accent
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: isSel
                      ? theme.colors.accentOn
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
          {GROUP_TYPE_OPTIONS.map((gt: string) => {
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
                      ? theme.colors.accent
                      : theme.colors.borderLight,
                    backgroundColor: isSel
                      ? theme.colors.accent
                      : 'transparent',
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: isSel
                      ? theme.colors.accentOn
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
          {TOUR_INCLUSIONS_OPTIONS.map((inc: string) => {
            const isSel = tourInclusions.includes(inc);
            return (
              <TouchableOpacity
                key={inc}
                onPress={() => toggleArrayItem('inclusions', inc)}
                style={[
                  chipBaseStyle,
                  {
                    borderColor: isSel
                      ? theme.colors.accent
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
                      ? theme.colors.accent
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
    fontSize: 10,
    fontWeight: '700',
  },
  presetThumbWrap: {
    width: 95,
    height: 78,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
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
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  uploadingText: {
    fontSize: 12,
    fontWeight: '600',
  },
  uploadActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    marginBottom: 8,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 9999,
    borderWidth: 1,
  },
  uploadBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  clearBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  urlInputRow: {
    marginBottom: 6,
  },
  urlInput: {
    height: 42,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    fontSize: 13,
  },
  youtubeInputSection: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  youtubeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  youtubeIconWrap: {
    width: 18,
    height: 18,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
