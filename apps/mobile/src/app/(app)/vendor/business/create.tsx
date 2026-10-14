// src/app/(app)/vendor/business/create.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  Modal,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import { GlassCard } from '../../../../components/ui/GlassCard';
import { Button } from '../../../../components/ui/Button';
import { Badge } from '../../../../components/ui/Badge';
import { GlobalBackground } from '../../../../components/ui/GlobalBackground';
import AppIcon from '../../../../components/common/AppIcon';
import { useCreateVendorBusiness } from '../../../../hooks/useLocal';
import { LeafletMap } from '../../../../components/map/LeafletMap';
import { localMasterApi } from '../../../../services/api/local/master.api';
import { localVendorApi } from '../../../../services/api/local/vendor.api';
import { usersApi } from '../../../../services/api/users.api';
import type { BusinessCategory } from '../../../../types/local.types';

interface DraftService {
  id: string;
  serviceName: string;
  serviceType: string;
  price: string;
  priceUnit: string;
  description: string;
  cuisine?: string;
  isVeg?: boolean;
  isVegan?: boolean;
  mealPeriod?: string;
}

interface CategoryOption {
  key: string;
  label: string;
  icon: string;
}

const DEFAULT_CATEGORIES: CategoryOption[] = [
  { key: 'hotel', label: 'Hotel', icon: 'hotel' },
  { key: 'resort', label: 'Resort', icon: 'umbrella-beach' },
  { key: 'homestay', label: 'Homestay', icon: 'home' },
  { key: 'hostel', label: 'Hostel', icon: 'bed' },
  { key: 'restaurant', label: 'Restaurant', icon: 'utensils' },
  { key: 'cafe', label: 'Cafe', icon: 'coffee' },
  { key: 'bakery', label: 'Bakery', icon: 'bread-slice' },
  { key: 'cab', label: 'Cab / Taxi', icon: 'taxi' },
  { key: 'bike_rental', label: 'Bike Rental', icon: 'motorcycle' },
  { key: 'car_rental', label: 'Car Rental', icon: 'car' },
  { key: 'tour_guide', label: 'Tour Guide', icon: 'user-check' },
  { key: 'tour_operator', label: 'Tour Operator', icon: 'map' },
  { key: 'activity_provider', label: 'Activity Provider', icon: 'compass' },
  { key: 'shop', label: 'Shop / Store', icon: 'shopping-bag' },
  { key: 'travel_agent', label: 'Travel Agent', icon: 'plane' },
  { key: 'photographer', label: 'Photographer', icon: 'camera' },
];

const CUISINE_OPTIONS = [
  'North Indian',
  'South Indian',
  'Chinese',
  'Continental',
  'Italian',
  'Coastal / Seafood',
  'Mughlai',
  'Pan-Asian',
  'Bakery / Desserts',
  'Beverages / Bar',
  'Multi-Cuisine',
];

const DIETARY_OPTIONS = [
  { key: 'veg', label: '🟢 Veg' },
  { key: 'non_veg', label: '🔴 Non-Veg' },
  { key: 'vegan', label: '🌱 Vegan' },
  { key: 'none', label: 'Not Specified' },
];

const MEAL_PERIODS = ['Breakfast', 'Lunch', 'Dinner', 'All Day', 'Buffet'];

function extractCoordsFromUrl(url?: string): { lat?: number; lng?: number } {
  if (!url || typeof url !== 'string') return {};
  const trimmed = url.trim();

  // Pattern 1: /@15.2993,74.1240
  const atMatch = trimmed.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (atMatch) {
    const lat = parseFloat(atMatch[1]);
    const lng = parseFloat(atMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) return { lat, lng };
  }

  // Pattern 2: ?q=15.2993,74.1240 or &q=15.2993,74.1240
  const qMatch = trimmed.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (qMatch) {
    const lat = parseFloat(qMatch[1]);
    const lng = parseFloat(qMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) return { lat, lng };
  }

  // Pattern 3: ?ll=15.2993,74.1240 or &ll=15.2993,74.1240
  const llMatch = trimmed.match(/[?&]ll=(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (llMatch) {
    const lat = parseFloat(llMatch[1]);
    const lng = parseFloat(llMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) return { lat, lng };
  }

  // Pattern 4: !3d15.2993!4d74.1240
  const embedMatch = trimmed.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  if (embedMatch) {
    const lat = parseFloat(embedMatch[1]);
    const lng = parseFloat(embedMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) return { lat, lng };
  }

  return {};
}

export default function CreateBusinessScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const createBusiness = useCreateVendorBusiness();

  const [categories, setCategories] =
    useState<CategoryOption[]>(DEFAULT_CATEGORIES);
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState<BusinessCategory | null>(null);
  const [subcategory, setSubcategory] = useState('');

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
          const mapped: CategoryOption[] = items.map((item: any) => {
            const code = (
              item.slug ||
              item.code ||
              item.id ||
              ''
            ).toLowerCase();
            const fallbackIcon =
              DEFAULT_CATEGORIES.find(c => c.key === code)?.icon || 'store';
            return {
              key: code,
              label: item.name || item.title || code,
              icon: item.icon || item.metadata?.icon || fallbackIcon,
            };
          });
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
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('India');
  const [postalCode, setPostalCode] = useState('');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [coordsAutoDetected, setCoordsAutoDetected] = useState(false);
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [description, setDescription] = useState('');

  // Initial Cover Photo
  const [coverPhotoUrl, setCoverPhotoUrl] = useState('');
  const [isUploadingCover, setIsUploadingCover] = useState(false);

  const handlePickCoverPhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.85,
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        setIsUploadingCover(true);
        const res = await usersApi.uploadProfilePicture(result.assets[0].uri);
        const uploadedUrl = res.data?.photoURL || res.data?.url;
        if (uploadedUrl) {
          setCoverPhotoUrl(uploadedUrl);
        }
      }
    } catch (err: any) {
      Alert.alert(
        'Upload Error',
        err.message || 'Could not process selected image.',
      );
    } finally {
      setIsUploadingCover(false);
    }
  };

  // Initial Services to create alongside the business
  const [initialServices, setInitialServices] = useState<DraftService[]>([]);
  const [draftServiceName, setDraftServiceName] = useState('');
  const [draftServiceType, setDraftServiceType] = useState('other');
  const [draftCuisine, setDraftCuisine] = useState('');
  const [draftDietary, setDraftDietary] = useState<
    'veg' | 'non_veg' | 'vegan' | 'none'
  >('none');
  const [draftMealPeriod, setDraftMealPeriod] = useState('');
  const [draftServicePrice, setDraftServicePrice] = useState('');
  const [draftServiceUnit, setDraftServiceUnit] = useState('per person');
  const [draftServiceDesc, setDraftServiceDesc] = useState('');
  const [showAddServiceForm, setShowAddServiceForm] = useState(false);

  const handleAddDraftService = () => {
    if (!draftServiceName.trim()) {
      Alert.alert('Required', 'Please enter a name for this service/package.');
      return;
    }
    const p = parseFloat(draftServicePrice);
    if (isNaN(p) || p < 0) {
      Alert.alert('Invalid Price', 'Please enter a valid price in ₹ INR.');
      return;
    }
    const isVeg =
      draftDietary === 'veg'
        ? true
        : draftDietary === 'non_veg'
          ? false
          : undefined;
    const isVegan = draftDietary === 'vegan' ? true : undefined;

    const newService: DraftService = {
      id: Date.now().toString(),
      serviceName: draftServiceName.trim(),
      serviceType: draftServiceType || 'other',
      price: draftServicePrice.trim(),
      priceUnit: draftServiceUnit.trim() || 'per person',
      description: draftServiceDesc.trim(),
      cuisine: draftCuisine.trim() || undefined,
      isVeg,
      isVegan,
      mealPeriod: draftMealPeriod.trim() || undefined,
    };
    setInitialServices(prev => [...prev, newService]);
    setDraftServiceName('');
    setDraftServicePrice('');
    setDraftServiceDesc('');
    setDraftServiceType('other');
    setDraftServiceUnit('per person');
    setDraftCuisine('');
    setDraftDietary('none');
    setDraftMealPeriod('');
    setShowAddServiceForm(false);
  };

  const removeInitialService = (idToRemove: string) => {
    setInitialServices(prev => prev.filter(s => s.id !== idToRemove));
  };

  // Map Picker Modal State
  const [isMapModalVisible, setIsMapModalVisible] = useState(false);
  const [tempCoord, setTempCoord] = useState<{
    latitude: number;
    longitude: number;
  }>({
    latitude: 20.5937,
    longitude: 78.9629,
  });
  const [isLocating, setIsLocating] = useState(false);

  const inputStyle = [
    styles.input,
    {
      color: theme.colors.textPrimary,
      borderColor: theme.colors.borderLight,
      backgroundColor: theme.isDark
        ? 'rgba(255,255,255,0.05)'
        : 'rgba(0,0,0,0.04)',
    },
  ];

  const handleGoogleMapsUrlChange = (text: string) => {
    setGoogleMapsUrl(text);
    const coords = extractCoordsFromUrl(text);
    if (coords.lat != null && coords.lng != null) {
      setLatitude(coords.lat.toString());
      setLongitude(coords.lng.toString());
      setCoordsAutoDetected(true);
    } else {
      setCoordsAutoDetected(false);
    }
  };

  const handleOpenMapPicker = () => {
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    if (!isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
      setTempCoord({ latitude: lat, longitude: lng });
    } else {
      setTempCoord({ latitude: 20.5937, longitude: 78.9629 });
    }
    setIsMapModalVisible(true);
  };

  const handleConfirmMapLocation = () => {
    setLatitude(tempCoord.latitude.toFixed(6));
    setLongitude(tempCoord.longitude.toFixed(6));
    setCoordsAutoDetected(false);
    setIsMapModalVisible(false);
  };

  const handleGetCurrentLocation = () => {
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
        pos => {
          setIsLocating(false);
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setLatitude(lat.toFixed(6));
          setLongitude(lng.toFixed(6));
          setCoordsAutoDetected(false);
          Alert.alert(
            'GPS Location Detected',
            `Coordinates set to:\n${lat.toFixed(4)}, ${lng.toFixed(4)}`,
          );
        },
        err => {
          setIsLocating(false);
          Alert.alert(
            'GPS Unavailable',
            err.message ||
              'Could not fetch device location. Please pin location on map.',
          );
        },
        { enableHighAccuracy: true, timeout: 10000 },
      );
    } else {
      Alert.alert(
        'GPS Not Available',
        'Please use the "Pin on Map" feature to mark your business location.',
      );
    }
  };

  const handleSubmit = async () => {
    if (!businessName.trim() || businessName.trim().length < 2) {
      Alert.alert(
        'Missing Info',
        'Please enter a valid business name (at least 2 characters).',
      );
      return;
    }
    if (!category) {
      Alert.alert('Missing Info', 'Please select a business category.');
      return;
    }
    if (!city.trim()) {
      Alert.alert('Missing Info', 'Please enter your city.');
      return;
    }

    if (email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        Alert.alert(
          'Invalid Email',
          'Please enter a valid email address or leave it blank.',
        );
        return;
      }
    }

    let latVal = 0;
    let lngVal = 0;
    if (latitude.trim()) {
      latVal = parseFloat(latitude.trim());
      if (isNaN(latVal) || latVal < -90 || latVal > 90) {
        Alert.alert(
          'Invalid Latitude',
          'Latitude must be a valid number between -90 and 90.',
        );
        return;
      }
    }
    if (longitude.trim()) {
      lngVal = parseFloat(longitude.trim());
      if (isNaN(lngVal) || lngVal < -180 || lngVal > 180) {
        Alert.alert(
          'Invalid Longitude',
          'Longitude must be a valid number between -180 and 180.',
        );
        return;
      }
    }

    let formattedWebsite: string | undefined = undefined;
    if (websiteUrl.trim()) {
      let web = websiteUrl.trim();
      if (!/^https?:\/\//i.test(web)) {
        web = `https://${web}`;
      }
      formattedWebsite = web;
    }

    try {
      const payload: any = {
        businessName: businessName.trim(),
        category: String(category).toLowerCase(),
        city: city.trim(),
        country: country.trim() || 'India',
        address: address.trim() || city.trim(),
        latitude: latVal,
        longitude: lngVal,
      };

      if (googleMapsUrl.trim()) payload.googleMapsUrl = googleMapsUrl.trim();
      if (subcategory.trim()) payload.subcategory = subcategory.trim();
      if (state.trim()) payload.state = state.trim();
      if (postalCode.trim()) payload.postalCode = postalCode.trim();
      if (phone.trim()) payload.phone = phone.trim();
      if (whatsapp.trim()) payload.whatsappNumber = whatsapp.trim();
      if (email.trim()) payload.email = email.trim();
      if (formattedWebsite) payload.websiteUrl = formattedWebsite;
      if (description.trim()) payload.description = description.trim();

      const createdRes = await createBusiness.mutateAsync(payload);
      const newBizId =
        (createdRes as any)?.data?.id ||
        (createdRes as any)?.data?.business?.id ||
        (createdRes as any)?.id;

      if (newBizId && coverPhotoUrl.trim()) {
        try {
          await localVendorApi.uploadMedia(newBizId, {
            url: coverPhotoUrl.trim(),
            mediaType: 'cover',
            isCover: true,
            provider: 'url',
          });
        } catch (mediaErr) {
          console.warn('Could not auto-upload cover photo:', mediaErr);
        }
      }

      if (newBizId && initialServices.length > 0) {
        for (const s of initialServices) {
          try {
            await localVendorApi.createService(newBizId, {
              serviceName: s.serviceName,
              serviceType: s.serviceType,
              basePriceMinor: Math.round(parseFloat(s.price) * 100),
              priceUnit: s.priceUnit,
              description: s.description || undefined,
              currency: 'INR',
              attributes: {
                cuisine: s.cuisine,
                isVeg: s.isVeg,
                isVegan: s.isVegan,
                mealPeriod: s.mealPeriod,
              },
            });
          } catch (svcErr) {
            console.warn(
              'Could not auto-create service:',
              s.serviceName,
              svcErr,
            );
          }
        }
      }

      Alert.alert(
        '🎉 Business & Services Created!',
        initialServices.length > 0
          ? `Your business and ${initialServices.length} service(s) have been submitted for review.`
          : "Your listing is under review. We'll notify you once verified.",
        [{ text: 'OK', onPress: () => router.back() }],
      );
    } catch (e: any) {
      const details =
        e?.response?.data?.details || e?.response?.data?.error?.details;
      let serverMsg =
        'Failed to create business. Please check required fields.';
      if (Array.isArray(details) && details.length > 0) {
        serverMsg = details
          .map((d: any) => d.message || JSON.stringify(d))
          .join('\n');
      } else if (e?.response?.data?.message) {
        serverMsg = e.response.data.message;
      } else if (e?.message) {
        serverMsg = e.message;
      }
      Alert.alert('Submission Error', serverMsg);
    }
  };

  return (
    <GlobalBackground>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backBtn}
            >
              <AppIcon
                name="arrow-left"
                size={20}
                color={theme.colors.textPrimary}
              />
            </TouchableOpacity>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Typography
                variant="h2"
                weight="bold"
                style={{ color: theme.colors.textPrimary }}
              >
                Create Listing
              </Typography>
              <Typography
                variant="caption"
                style={{ color: theme.colors.textSecondary }}
              >
                Register your business or shop on Wakeru
              </Typography>
            </View>
          </View>

          <ScrollView
            style={styles.content}
            contentContainerStyle={[
              styles.scrollBody,
              { paddingBottom: insets.bottom + 60 },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Basic Info */}
            <GlassCard variant="prominent" padding="md" style={styles.section}>
              <Typography
                variant="body"
                weight="bold"
                style={{ color: theme.colors.textPrimary, marginBottom: 12 }}
              >
                Basic Information
              </Typography>

              <Typography
                variant="caption"
                style={[styles.label, { color: theme.colors.textSecondary }]}
              >
                BUSINESS NAME *
              </Typography>
              <TextInput
                style={inputStyle}
                placeholder="e.g. The Mountain Nest"
                placeholderTextColor={theme.colors.textTertiary}
                value={businessName}
                onChangeText={setBusinessName}
                autoCapitalize="words"
              />

              <Typography
                variant="caption"
                style={[
                  styles.label,
                  { color: theme.colors.textSecondary, marginTop: 12 },
                ]}
              >
                DESCRIPTION
              </Typography>
              <TextInput
                style={[inputStyle, styles.textarea]}
                placeholder="Tell travelers about your business, facilities, and uniqueness..."
                placeholderTextColor={theme.colors.textTertiary}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </GlassCard>

            {/* Category */}
            <GlassCard variant="subtle" padding="md" style={styles.section}>
              <Typography
                variant="body"
                weight="bold"
                style={{ color: theme.colors.textPrimary, marginBottom: 12 }}
              >
                Category *
              </Typography>
              <View style={styles.categoryGrid}>
                {categories.map(cat => {
                  const isSelected = category === cat.key;
                  return (
                    <TouchableOpacity
                      key={cat.key}
                      onPress={() => setCategory(cat.key)}
                      style={[
                        styles.categoryChip,
                        {
                          backgroundColor: isSelected
                            ? theme.colors.primary
                            : theme.isDark
                              ? 'rgba(255,255,255,0.06)'
                              : 'rgba(0,0,0,0.05)',
                          borderColor: isSelected
                            ? theme.colors.primary
                            : theme.colors.borderLight,
                        },
                      ]}
                    >
                      <AppIcon
                        name={cat.icon as any}
                        size={16}
                        color={
                          isSelected
                            ? theme.colors.textInverse
                            : theme.colors.textSecondary
                        }
                      />
                      <Typography
                        variant="caption"
                        weight={isSelected ? 'bold' : 'normal'}
                        style={{
                          color: isSelected
                            ? theme.colors.textInverse
                            : theme.colors.textSecondary,
                          marginLeft: 6,
                        }}
                      >
                        {cat.label}
                      </Typography>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Typography
                variant="caption"
                style={[
                  styles.label,
                  { color: theme.colors.textSecondary, marginTop: 12 },
                ]}
              >
                SPECIFIC BUSINESS TYPE / SUBCATEGORY
              </Typography>
              <TextInput
                style={inputStyle}
                placeholder="e.g. Boutique Resort, Italian Cafe, Bike Rental"
                placeholderTextColor={theme.colors.textTertiary}
                value={subcategory}
                onChangeText={setSubcategory}
              />
            </GlassCard>

            {/* Location & Maps Section */}
            <GlassCard variant="subtle" padding="md" style={styles.section}>
              <Typography
                variant="body"
                weight="bold"
                style={{ color: theme.colors.textPrimary, marginBottom: 12 }}
              >
                Location & Map Placement *
              </Typography>

              {/* Google Maps Link Field */}
              <Typography
                variant="caption"
                style={[styles.label, { color: theme.colors.textSecondary }]}
              >
                GOOGLE MAPS LINK (OPTIONAL)
              </Typography>
              <TextInput
                style={inputStyle}
                placeholder="https://maps.app.goo.gl/... or https://maps.google.com/?q=..."
                placeholderTextColor={theme.colors.textTertiary}
                value={googleMapsUrl}
                onChangeText={handleGoogleMapsUrlChange}
                autoCapitalize="none"
                keyboardType="url"
              />
              {coordsAutoDetected && (
                <View style={styles.autoDetectedBanner}>
                  <AppIcon
                    name="check-circle"
                    size={14}
                    color={theme.colors.success}
                  />
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.success, marginLeft: 6 }}
                  >
                    Coordinates auto-detected from Google Maps link!
                  </Typography>
                </View>
              )}

              {/* Coordinates & Map Picker Buttons */}
              <View style={{ marginTop: 14, marginBottom: 8 }}>
                <Typography
                  variant="caption"
                  style={[styles.label, { color: theme.colors.textSecondary }]}
                >
                  GPS COORDINATES (LATITUDE & LONGITUDE)
                </Typography>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <TextInput
                      style={inputStyle}
                      placeholder="Latitude (e.g. 15.4989)"
                      placeholderTextColor={theme.colors.textTertiary}
                      value={latitude}
                      onChangeText={setLatitude}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <TextInput
                      style={inputStyle}
                      placeholder="Longitude (e.g. 73.8278)"
                      placeholderTextColor={theme.colors.textTertiary}
                      value={longitude}
                      onChangeText={setLongitude}
                      keyboardType="numeric"
                    />
                  </View>
                </View>

                {/* Map Action Buttons */}
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                  <TouchableOpacity
                    onPress={handleOpenMapPicker}
                    style={[
                      styles.mapActionBtn,
                      {
                        backgroundColor: theme.colors.primary,
                        borderColor: theme.colors.primary,
                      },
                    ]}
                  >
                    <AppIcon
                      name="map-pin"
                      size={15}
                      color={theme.colors.textInverse}
                    />
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={{ color: theme.colors.textInverse, marginLeft: 6 }}
                    >
                      Pin on In-Built Map
                    </Typography>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={handleGetCurrentLocation}
                    style={[
                      styles.mapActionBtn,
                      {
                        borderColor: theme.colors.borderLight,
                        backgroundColor: theme.isDark
                          ? 'rgba(255,255,255,0.06)'
                          : 'rgba(0,0,0,0.04)',
                      },
                    ]}
                  >
                    <AppIcon
                      name="crosshair"
                      size={15}
                      color={theme.colors.textSecondary}
                    />
                    <Typography
                      variant="caption"
                      weight="semibold"
                      style={{
                        color: theme.colors.textSecondary,
                        marginLeft: 6,
                      }}
                    >
                      {isLocating ? 'Locating...' : 'Current GPS'}
                    </Typography>
                  </TouchableOpacity>
                </View>
              </View>

              <Typography
                variant="caption"
                style={[
                  styles.label,
                  { color: theme.colors.textSecondary, marginTop: 14 },
                ]}
              >
                CITY *
              </Typography>
              <TextInput
                style={inputStyle}
                placeholder="e.g. Panaji"
                placeholderTextColor={theme.colors.textTertiary}
                value={city}
                onChangeText={setCity}
                autoCapitalize="words"
              />

              <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                <View style={{ flex: 1 }}>
                  <Typography
                    variant="caption"
                    style={[
                      styles.label,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    STATE / PROVINCE
                  </Typography>
                  <TextInput
                    style={inputStyle}
                    placeholder="e.g. Goa"
                    placeholderTextColor={theme.colors.textTertiary}
                    value={state}
                    onChangeText={setState}
                    autoCapitalize="words"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Typography
                    variant="caption"
                    style={[
                      styles.label,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    PIN / POSTAL CODE
                  </Typography>
                  <TextInput
                    style={inputStyle}
                    placeholder="e.g. 403001"
                    placeholderTextColor={theme.colors.textTertiary}
                    value={postalCode}
                    onChangeText={setPostalCode}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <Typography
                variant="caption"
                style={[
                  styles.label,
                  { color: theme.colors.textSecondary, marginTop: 12 },
                ]}
              >
                COUNTRY
              </Typography>
              <TextInput
                style={inputStyle}
                placeholder="e.g. India"
                placeholderTextColor={theme.colors.textTertiary}
                value={country}
                onChangeText={setCountry}
                autoCapitalize="words"
              />

              <Typography
                variant="caption"
                style={[
                  styles.label,
                  { color: theme.colors.textSecondary, marginTop: 12 },
                ]}
              >
                ADDRESS / STREET / LANDMARK
              </Typography>
              <TextInput
                style={inputStyle}
                placeholder="Street address or nearest landmark"
                placeholderTextColor={theme.colors.textTertiary}
                value={address}
                onChangeText={setAddress}
              />
            </GlassCard>

            {/* Contact */}
            <GlassCard variant="subtle" padding="md" style={styles.section}>
              <Typography
                variant="body"
                weight="bold"
                style={{ color: theme.colors.textPrimary, marginBottom: 12 }}
              >
                Contact & Online Info (Optional)
              </Typography>

              <Typography
                variant="caption"
                style={[styles.label, { color: theme.colors.textSecondary }]}
              >
                PHONE
              </Typography>
              <TextInput
                style={inputStyle}
                placeholder="+91 98765 43210"
                placeholderTextColor={theme.colors.textTertiary}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />

              <Typography
                variant="caption"
                style={[
                  styles.label,
                  { color: theme.colors.textSecondary, marginTop: 12 },
                ]}
              >
                WHATSAPP NUMBER
              </Typography>
              <TextInput
                style={inputStyle}
                placeholder="+91 98765 43210"
                placeholderTextColor={theme.colors.textTertiary}
                value={whatsapp}
                onChangeText={setWhatsapp}
                keyboardType="phone-pad"
              />

              <Typography
                variant="caption"
                style={[
                  styles.label,
                  { color: theme.colors.textSecondary, marginTop: 12 },
                ]}
              >
                BUSINESS EMAIL
              </Typography>
              <TextInput
                style={inputStyle}
                placeholder="contact@mybusiness.com"
                placeholderTextColor={theme.colors.textTertiary}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Typography
                variant="caption"
                style={[
                  styles.label,
                  { color: theme.colors.textSecondary, marginTop: 12 },
                ]}
              >
                WEBSITE URL
              </Typography>
              <TextInput
                style={inputStyle}
                placeholder="https://mybusiness.com"
                placeholderTextColor={theme.colors.textTertiary}
                value={websiteUrl}
                onChangeText={setWebsiteUrl}
                keyboardType="url"
                autoCapitalize="none"
              />
            </GlassCard>

            {/* Storefront / Cover Photo Section */}
            <GlassCard variant="subtle" padding="md" style={styles.section}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Typography
                    variant="body"
                    weight="bold"
                    style={{ color: theme.colors.textPrimary }}
                  >
                    Storefront Photo / Cover (Optional)
                  </Typography>
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textSecondary, marginTop: 2 }}
                  >
                    Add a storefront or banner image to attract travelers
                  </Typography>
                </View>
                <Button
                  title={isUploadingCover ? 'Picking...' : 'Pick Photo'}
                  variant="secondary"
                  size="sm"
                  onPress={handlePickCoverPhoto}
                  disabled={isUploadingCover}
                />
              </View>

              <Typography
                variant="caption"
                style={[
                  styles.label,
                  { color: theme.colors.textSecondary, marginTop: 12 },
                ]}
              >
                OR ENTER PHOTO URL
              </Typography>
              <TextInput
                style={inputStyle}
                placeholder="https://images.unsplash.com/... or image link"
                placeholderTextColor={theme.colors.textTertiary}
                value={coverPhotoUrl}
                onChangeText={setCoverPhotoUrl}
                keyboardType="url"
                autoCapitalize="none"
              />

              {coverPhotoUrl.trim().length > 0 && (
                <View style={{ marginTop: 10 }}>
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={{
                      color: theme.colors.textSecondary,
                      marginBottom: 4,
                    }}
                  >
                    PREVIEW
                  </Typography>
                  <View
                    style={{
                      height: 120,
                      borderRadius: 12,
                      overflow: 'hidden',
                      borderWidth: 1,
                      borderColor: theme.colors.borderLight,
                    }}
                  >
                    <Image
                      source={{ uri: coverPhotoUrl.trim() }}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode="cover"
                    />
                  </View>
                </View>
              )}
            </GlassCard>

            {/* Services You Provide Section */}
            <GlassCard variant="subtle" padding="md" style={styles.section}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Typography
                    variant="body"
                    weight="bold"
                    style={{ color: theme.colors.textPrimary }}
                  >
                    Services You Provide (Optional)
                  </Typography>
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textSecondary, marginTop: 2 }}
                  >
                    Add rooms, meals, rentals, tours, or activities
                  </Typography>
                </View>
                {!showAddServiceForm && (
                  <Button
                    title="+ Add Service"
                    variant="secondary"
                    size="sm"
                    onPress={() => setShowAddServiceForm(true)}
                  />
                )}
              </View>

              {/* Added Services List */}
              {initialServices.length > 0 && (
                <View style={{ gap: 8, marginTop: 12 }}>
                  {initialServices.map(svc => (
                    <View
                      key={svc.id}
                      style={{
                        padding: 12,
                        borderRadius: 12,
                        borderWidth: 1,
                        borderColor: theme.colors.borderLight,
                        backgroundColor: theme.isDark
                          ? 'rgba(255,255,255,0.04)'
                          : 'rgba(0,0,0,0.03)',
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <View style={{ flex: 1, marginRight: 8 }}>
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 6,
                          }}
                        >
                          <Typography
                            variant="body"
                            weight="bold"
                            style={{ color: theme.colors.textPrimary }}
                          >
                            {svc.serviceName}
                          </Typography>
                          <Badge
                            label={svc.serviceType
                              .replace('_', ' ')
                              .toUpperCase()}
                            variant="info"
                          />
                          {svc.cuisine ? (
                            <Badge
                              label={`🍽️ ${svc.cuisine}`}
                              variant="neutral"
                            />
                          ) : null}
                          {svc.isVeg === true ? (
                            <Badge label="🟢 VEG" variant="success" />
                          ) : null}
                          {svc.isVeg === false ? (
                            <Badge label="🔴 NON-VEG" variant="danger" />
                          ) : null}
                          {svc.isVegan === true ? (
                            <Badge label="🌱 VEGAN" variant="success" />
                          ) : null}
                          {svc.mealPeriod ? (
                            <Badge label={svc.mealPeriod} variant="warning" />
                          ) : null}
                        </View>
                        {svc.description ? (
                          <Typography
                            variant="caption"
                            style={{
                              color: theme.colors.textSecondary,
                              marginTop: 2,
                            }}
                            numberOfLines={1}
                          >
                            {svc.description}
                          </Typography>
                        ) : null}
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Typography
                          variant="body"
                          weight="bold"
                          style={{ color: theme.colors.primary }}
                        >
                          ₹{parseFloat(svc.price).toLocaleString('en-IN')}
                        </Typography>
                        <Typography
                          variant="caption"
                          style={{ color: theme.colors.textTertiary }}
                        >
                          {svc.priceUnit}
                        </Typography>
                        <TouchableOpacity
                          onPress={() => removeInitialService(svc.id)}
                          style={{ marginTop: 4 }}
                        >
                          <Typography
                            variant="caption"
                            style={{ color: '#EF4444' }}
                          >
                            Remove
                          </Typography>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              )}

              {/* In-Line Add Service Sub-Form */}
              {showAddServiceForm && (
                <View
                  style={{
                    marginTop: 14,
                    padding: 12,
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: theme.colors.primary + '50',
                    backgroundColor: theme.isDark
                      ? 'rgba(255,255,255,0.03)'
                      : 'rgba(0,0,0,0.02)',
                  }}
                >
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={[
                      styles.label,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    SERVICE / PACKAGE NAME *
                  </Typography>
                  <TextInput
                    style={inputStyle}
                    placeholder="e.g. Deluxe Room, Sunset Cruise, Bike Rental"
                    placeholderTextColor={theme.colors.textTertiary}
                    value={draftServiceName}
                    onChangeText={setDraftServiceName}
                  />

                  <Typography
                    variant="caption"
                    weight="bold"
                    style={[
                      styles.label,
                      { color: theme.colors.textSecondary, marginTop: 10 },
                    ]}
                  >
                    SERVICE TYPE
                  </Typography>
                  <View
                    style={{
                      flexDirection: 'row',
                      flexWrap: 'wrap',
                      gap: 6,
                      marginVertical: 6,
                    }}
                  >
                    {[
                      {
                        label: 'Room / Stay',
                        value: 'room',
                        defaultUnit: 'per night',
                      },
                      {
                        label: 'Dining / Meal Plan',
                        value: 'table',
                        defaultUnit: 'per person',
                      },
                      {
                        label: 'Cuisine / Dish',
                        value: 'menu_item',
                        defaultUnit: 'per plate',
                      },
                      {
                        label: 'Buffet / Package',
                        value: 'package',
                        defaultUnit: 'per person',
                      },
                      {
                        label: 'Activity',
                        value: 'activity',
                        defaultUnit: 'per person',
                      },
                      {
                        label: 'Tour',
                        value: 'tour',
                        defaultUnit: 'per person',
                      },
                      {
                        label: 'Rental',
                        value: 'rental_unit',
                        defaultUnit: 'per day',
                      },
                      {
                        label: 'Other',
                        value: 'other',
                        defaultUnit: 'per item',
                      },
                    ].map(type => {
                      const isSel = draftServiceType === type.value;
                      return (
                        <TouchableOpacity
                          key={type.value}
                          onPress={() => {
                            setDraftServiceType(type.value);
                            if (
                              !draftServiceUnit ||
                              draftServiceUnit === 'per night' ||
                              draftServiceUnit === 'per person'
                            ) {
                              setDraftServiceUnit(type.defaultUnit);
                            }
                          }}
                          style={{
                            paddingHorizontal: 10,
                            paddingVertical: 5,
                            borderRadius: 12,
                            borderWidth: 1,
                            borderColor: isSel
                              ? theme.colors.primary
                              : theme.colors.borderLight,
                            backgroundColor: isSel
                              ? theme.colors.primary
                              : 'transparent',
                          }}
                        >
                          <Typography
                            variant="caption"
                            style={{
                              color: isSel
                                ? theme.colors.textInverse
                                : theme.colors.textSecondary,
                            }}
                          >
                            {type.label}
                          </Typography>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {/* Cuisine & Food Details (Active for Dining, Menu Items, Packages) */}
                  {(draftServiceType === 'table' ||
                    draftServiceType === 'menu_item' ||
                    draftServiceType === 'package') && (
                    <View
                      style={{
                        marginTop: 10,
                        marginBottom: 12,
                        padding: 10,
                        borderRadius: 12,
                        backgroundColor: theme.isDark
                          ? 'rgba(255,255,255,0.04)'
                          : 'rgba(0,0,0,0.02)',
                        borderWidth: 1,
                        borderColor: theme.colors.borderLight,
                      }}
                    >
                      <Typography
                        variant="caption"
                        weight="bold"
                        style={{ color: theme.colors.primary, marginBottom: 8 }}
                      >
                        CUISINE & DIETARY DETAILS
                      </Typography>

                      <Typography
                        variant="caption"
                        style={{
                          color: theme.colors.textSecondary,
                          marginBottom: 6,
                        }}
                      >
                        Cuisine Type
                      </Typography>
                      <View
                        style={{
                          flexDirection: 'row',
                          flexWrap: 'wrap',
                          gap: 6,
                          marginBottom: 10,
                        }}
                      >
                        {CUISINE_OPTIONS.map(c => {
                          const isSel = draftCuisine === c;
                          return (
                            <TouchableOpacity
                              key={c}
                              onPress={() => setDraftCuisine(isSel ? '' : c)}
                              style={{
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                                borderRadius: 8,
                                borderWidth: 1,
                                borderColor: isSel
                                  ? theme.colors.primary
                                  : theme.colors.borderLight,
                                backgroundColor: isSel
                                  ? theme.colors.primary
                                  : 'transparent',
                              }}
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
                          marginBottom: 6,
                        }}
                      >
                        Dietary Preference
                      </Typography>
                      <View
                        style={{
                          flexDirection: 'row',
                          gap: 6,
                          marginBottom: 10,
                        }}
                      >
                        {DIETARY_OPTIONS.map(d => {
                          const isSel = draftDietary === d.key;
                          return (
                            <TouchableOpacity
                              key={d.key}
                              onPress={() => setDraftDietary(d.key as any)}
                              style={{
                                flex: 1,
                                paddingVertical: 6,
                                borderRadius: 8,
                                alignItems: 'center',
                                borderWidth: 1,
                                borderColor: isSel
                                  ? theme.colors.primary
                                  : theme.colors.borderLight,
                                backgroundColor: isSel
                                  ? theme.isDark
                                    ? 'rgba(99,102,241,0.2)'
                                    : 'rgba(99,102,241,0.1)'
                                  : 'transparent',
                              }}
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
                          marginBottom: 6,
                        }}
                      >
                        Meal Period
                      </Typography>
                      <View
                        style={{
                          flexDirection: 'row',
                          flexWrap: 'wrap',
                          gap: 6,
                        }}
                      >
                        {MEAL_PERIODS.map(m => {
                          const isSel = draftMealPeriod === m;
                          return (
                            <TouchableOpacity
                              key={m}
                              onPress={() => setDraftMealPeriod(isSel ? '' : m)}
                              style={{
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                                borderRadius: 8,
                                borderWidth: 1,
                                borderColor: isSel
                                  ? theme.colors.primary
                                  : theme.colors.borderLight,
                                backgroundColor: isSel
                                  ? theme.colors.primary
                                  : 'transparent',
                              }}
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
                  )}

                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
                    <View style={{ flex: 1 }}>
                      <Typography
                        variant="caption"
                        weight="bold"
                        style={[
                          styles.label,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        PRICE (₹ INR) *
                      </Typography>
                      <TextInput
                        style={inputStyle}
                        placeholder="e.g. 1500"
                        placeholderTextColor={theme.colors.textTertiary}
                        value={draftServicePrice}
                        onChangeText={setDraftServicePrice}
                        keyboardType="numeric"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Typography
                        variant="caption"
                        weight="bold"
                        style={[
                          styles.label,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        UNIT
                      </Typography>
                      <TextInput
                        style={inputStyle}
                        placeholder="e.g. per night"
                        placeholderTextColor={theme.colors.textTertiary}
                        value={draftServiceUnit}
                        onChangeText={setDraftServiceUnit}
                      />
                    </View>
                  </View>

                  <Typography
                    variant="caption"
                    weight="bold"
                    style={[
                      styles.label,
                      { color: theme.colors.textSecondary, marginTop: 10 },
                    ]}
                  >
                    DESCRIPTION
                  </Typography>
                  <TextInput
                    style={[inputStyle, { height: 60 }]}
                    placeholder="Short description of this service"
                    placeholderTextColor={theme.colors.textTertiary}
                    value={draftServiceDesc}
                    onChangeText={setDraftServiceDesc}
                    multiline
                  />

                  <View
                    style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}
                  >
                    <Button
                      title="Cancel"
                      variant="secondary"
                      size="sm"
                      onPress={() => setShowAddServiceForm(false)}
                      style={{ flex: 1 }}
                    />
                    <Button
                      title="Add to Listing"
                      variant="primary"
                      size="sm"
                      onPress={handleAddDraftService}
                      style={{ flex: 1 }}
                    />
                  </View>
                </View>
              )}
            </GlassCard>

            <Button
              title={
                createBusiness.isPending ? 'Submitting...' : 'Submit for Review'
              }
              onPress={handleSubmit}
              variant="primary"
              loading={createBusiness.isPending}
              style={{ marginTop: 8 }}
            />
          </ScrollView>
        </View>

        {/* In-Built Leaflet Map Picker Modal */}
        <Modal
          visible={isMapModalVisible}
          animationType="slide"
          presentationStyle="fullScreen"
          onRequestClose={() => setIsMapModalVisible(false)}
        >
          <GlobalBackground>
            <View
              style={[styles.modalContainer, { paddingTop: insets.top + 8 }]}
            >
              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Typography
                    variant="h3"
                    weight="bold"
                    style={{ color: theme.colors.textPrimary }}
                  >
                    Pin Shop Location
                  </Typography>
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textSecondary, marginTop: 2 }}
                  >
                    Tap anywhere on the map to pinpoint your location
                  </Typography>
                </View>
                <TouchableOpacity
                  onPress={() => setIsMapModalVisible(false)}
                  style={styles.modalCloseBtn}
                >
                  <AppIcon
                    name="x"
                    size={22}
                    color={theme.colors.textPrimary}
                  />
                </TouchableOpacity>
              </View>

              {/* Map Container */}
              <View style={styles.mapWrapper}>
                <LeafletMap
                  interactive={true}
                  initialRegion={{
                    latitude: tempCoord.latitude,
                    longitude: tempCoord.longitude,
                  }}
                  markers={[
                    {
                      id: 'selected-location-pin',
                      latitude: tempCoord.latitude,
                      longitude: tempCoord.longitude,
                      name: businessName.trim() || 'My Business',
                      emoji: '📍',
                      subtitle: 'Selected Shop Location',
                    },
                  ]}
                  onMapPress={coord => {
                    setTempCoord({
                      latitude: coord.latitude,
                      longitude: coord.longitude,
                    });
                  }}
                  showControls={true}
                />
              </View>

              {/* Modal Bottom Controls */}
              <GlassCard
                variant="prominent"
                padding="md"
                style={[
                  styles.modalFooterCard,
                  { paddingBottom: Math.max(insets.bottom, 16) },
                ]}
              >
                <View style={styles.coordDisplayRow}>
                  <View style={{ flex: 1 }}>
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={{ color: theme.colors.textSecondary }}
                    >
                      SELECTED COORDINATES
                    </Typography>
                    <Typography
                      variant="body"
                      weight="bold"
                      style={{ color: theme.colors.primary, marginTop: 2 }}
                    >
                      {tempCoord.latitude.toFixed(6)},{' '}
                      {tempCoord.longitude.toFixed(6)}
                    </Typography>
                  </View>
                  <Badge label="Interactive Pin" variant="primary" />
                </View>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                  <Button
                    title="Cancel"
                    variant="outline"
                    onPress={() => setIsMapModalVisible(false)}
                    style={{ flex: 1 }}
                  />
                  <Button
                    title="Confirm Location"
                    variant="primary"
                    onPress={handleConfirmMapLocation}
                    style={{ flex: 1 }}
                  />
                </View>
              </GlassCard>
            </View>
          </GlobalBackground>
        </Modal>
      </KeyboardAvoidingView>
    </GlobalBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  backBtn: { padding: 6 },
  content: { flex: 1 },
  scrollBody: { paddingHorizontal: 16 },
  section: { borderRadius: 20, marginBottom: 12 },
  label: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  input: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14,
  },
  textarea: {
    height: 80,
    paddingTop: 10,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  autoDetectedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    paddingHorizontal: 4,
  },
  mapActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 8,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  modalCloseBtn: {
    padding: 8,
    borderRadius: 20,
  },
  mapWrapper: {
    flex: 1,
    width: '100%',
  },
  modalFooterCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    marginTop: -20,
  },
  coordDisplayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
