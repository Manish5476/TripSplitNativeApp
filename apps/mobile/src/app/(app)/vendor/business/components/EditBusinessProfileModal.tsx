import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Text,
  TextInput,
  Platform,
} from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import AppIcon from '../../../../../components/common/AppIcon';
import { Button } from '../../../../../components/ui/Button';
import { Business } from '../../../../../types/local.types';
import {
  businessProfileUpdateSchema,
  extractZodFieldErrors,
} from '../../../../../utils/businessValidation';
import { haptics } from '../../../../../utils/haptics';

interface EditBusinessProfileModalProps {
  visible: boolean;
  business: Business;
  onClose: () => void;
  onSave: (data: Partial<Business>) => Promise<void>;
  isSaving: boolean;
}

const CATEGORIES = [
  { key: 'hotel', label: 'Hotel' },
  { key: 'resort', label: 'Resort' },
  { key: 'homestay', label: 'Homestay' },
  { key: 'hostel', label: 'Hostel' },
  { key: 'restaurant', label: 'Restaurant' },
  { key: 'cafe', label: 'Cafe' },
  { key: 'bakery', label: 'Bakery' },
  { key: 'cab', label: 'Cab / Taxi' },
  { key: 'bike_rental', label: 'Bike Rental' },
  { key: 'car_rental', label: 'Car Rental' },
  { key: 'tour_guide', label: 'Tour Guide' },
  { key: 'tour_operator', label: 'Tour Operator' },
  { key: 'activity_provider', label: 'Activity Provider' },
  { key: 'shop', label: 'Retail & Craft' },
];

export function EditBusinessProfileModal({
  visible,
  business,
  onClose,
  onSave,
  isSaving,
}: EditBusinessProfileModalProps) {
  const theme = useTheme();

  const [businessName, setBusinessName] = useState(business.businessName || '');
  const [category, setCategory] = useState(business.category || 'hotel');
  const [description, setDescription] = useState(business.description || '');
  const [phone, setPhone] = useState(business.phone || '');
  const [whatsapp, setWhatsapp] = useState(business.whatsapp || '');
  const [address, setAddress] = useState(business.address || '');
  const [city, setCity] = useState(business.city || '');
  const [state, setState] = useState(business.state || '');
  const [postalCode, setPostalCode] = useState(business.postalCode || '');
  const [googleMapsUrl, setGoogleMapsUrl] = useState(
    business.googleMapsUrl || '',
  );
  const [videoUrl, setVideoUrl] = useState(
    business.videoUrl || (business as any)?.attributes?.youtubeUrl || '',
  );
  const [latitude, setLatitude] = useState(
    business.latitude != null ? String(business.latitude) : '',
  );
  const [longitude, setLongitude] = useState(
    business.longitude != null ? String(business.longitude) : '',
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleAutoExtractGPS = () => {
    if (!googleMapsUrl) return;
    const match = googleMapsUrl.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (match) {
      setLatitude(match[1]);
      setLongitude(match[2]);
    }
  };

  const handleSave = async () => {
    haptics.selection();
    setValidationError(null);
    const parsed = businessProfileUpdateSchema.safeParse({
      businessName,
      category,
      description,
      phone,
      whatsapp,
      address,
      city,
      state,
      postalCode,
      googleMapsUrl,
      latitude: latitude.trim() || undefined,
      longitude: longitude.trim() || undefined,
    });
    if (!parsed.success) {
      const errs = extractZodFieldErrors(parsed);
      const firstMsg =
        Object.values(errs)[0] ||
        'Please check the highlighted business details.';
      setValidationError(firstMsg);
      return;
    }

    await onSave({
      ...parsed.data,
      videoUrl: videoUrl.trim() || undefined,
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View
          style={[styles.modalCard, { backgroundColor: theme.colors.card }]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text
                style={[styles.modalTitle, { color: theme.colors.textPrimary }]}
              >
                Edit Business Details
              </Text>
              <Text
                style={[
                  styles.modalSubtitle,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Update business name, category, contact channels and location
              </Text>
            </View>

            <TouchableOpacity
              onPress={onClose}
              style={[
                styles.closeBtn,
                { backgroundColor: theme.colors.primaryBg },
              ]}
            >
              <AppIcon name="x" size={18} color={theme.colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {validationError ? (
            <View
              style={{
                backgroundColor: theme.colors.dangerBg,
                borderColor: theme.colors.danger,
                borderWidth: 1,
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 8,
                marginBottom: 10,
              }}
            >
              <Text
                style={{
                  color: theme.colors.danger,
                  fontSize: 12,
                  fontWeight: '600',
                }}
              >
                {validationError}
              </Text>
            </View>
          ) : null}

          {/* Form Scroll Body */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.formContent}
          >
            {/* Business Name */}
            <View>
              <Text
                style={[styles.label, { color: theme.colors.textSecondary }]}
              >
                BUSINESS NAME *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    color: theme.colors.textPrimary,
                    borderColor: theme.colors.borderLight,
                    backgroundColor: theme.colors.surface,
                  },
                ]}
                value={businessName}
                onChangeText={setBusinessName}
                placeholder="e.g. Royal Heritage Villa"
                placeholderTextColor={theme.colors.textTertiary}
              />
            </View>

            {/* Category Selector */}
            <View>
              <Text
                style={[styles.label, { color: theme.colors.textSecondary }]}
              >
                CATEGORY
              </Text>
              <View style={styles.categoryWrap}>
                {CATEGORIES.map(cat => {
                  const isSel =
                    category.toLowerCase() === cat.key.toLowerCase();
                  return (
                    <TouchableOpacity
                      key={cat.key}
                      onPress={() => setCategory(cat.key)}
                      style={[
                        styles.catChip,
                        {
                          backgroundColor: isSel
                            ? theme.colors.primary
                            : theme.colors.surface,
                          borderColor: isSel
                            ? theme.colors.primary
                            : theme.colors.borderLight,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.catChipText,
                          {
                            color: isSel
                              ? theme.colors.textInverse
                              : theme.colors.textPrimary,
                            fontWeight: isSel ? '700' : '500',
                          },
                        ]}
                      >
                        {cat.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Description */}
            <View>
              <Text
                style={[styles.label, { color: theme.colors.textSecondary }]}
              >
                ABOUT & OVERVIEW
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    color: theme.colors.textPrimary,
                    borderColor: theme.colors.borderLight,
                    backgroundColor: theme.colors.surface,
                    height: 80,
                    textAlignVertical: 'top',
                  },
                ]}
                value={description}
                onChangeText={setDescription}
                placeholder="Describe your hospitality experience..."
                placeholderTextColor={theme.colors.textTertiary}
                multiline
              />
            </View>

            {/* Contact Channels: Phone & WhatsApp */}
            <View style={styles.twoCol}>
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.label, { color: theme.colors.textSecondary }]}
                >
                  PHONE NUMBER
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: theme.colors.textPrimary,
                      borderColor: theme.colors.borderLight,
                      backgroundColor: theme.colors.surface,
                    },
                  ]}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="+91 98765 43210"
                  placeholderTextColor={theme.colors.textTertiary}
                  keyboardType="phone-pad"
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.label, { color: theme.colors.textSecondary }]}
                >
                  WHATSAPP NUMBER
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: theme.colors.textPrimary,
                      borderColor: theme.colors.borderLight,
                      backgroundColor: theme.colors.surface,
                    },
                  ]}
                  value={whatsapp}
                  onChangeText={setWhatsapp}
                  placeholder="+91 98765 43210"
                  placeholderTextColor={theme.colors.textTertiary}
                  keyboardType="phone-pad"
                />
              </View>
            </View>

            {/* Location: Address, City, State, Postal */}
            <View>
              <Text
                style={[styles.label, { color: theme.colors.textSecondary }]}
              >
                STREET ADDRESS
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    color: theme.colors.textPrimary,
                    borderColor: theme.colors.borderLight,
                    backgroundColor: theme.colors.surface,
                  },
                ]}
                value={address}
                onChangeText={setAddress}
                placeholder="Plot 12, Lake Palace Road"
                placeholderTextColor={theme.colors.textTertiary}
              />
            </View>

            <View style={styles.twoCol}>
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.label, { color: theme.colors.textSecondary }]}
                >
                  CITY *
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: theme.colors.textPrimary,
                      borderColor: theme.colors.borderLight,
                      backgroundColor: theme.colors.surface,
                    },
                  ]}
                  value={city}
                  onChangeText={setCity}
                  placeholder="Surat"
                  placeholderTextColor={theme.colors.textTertiary}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.label, { color: theme.colors.textSecondary }]}
                >
                  STATE
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: theme.colors.textPrimary,
                      borderColor: theme.colors.borderLight,
                      backgroundColor: theme.colors.surface,
                    },
                  ]}
                  value={state}
                  onChangeText={setState}
                  placeholder="Gujarat"
                  placeholderTextColor={theme.colors.textTertiary}
                />
              </View>
            </View>

            {/* Google Maps Link & GPS Pin */}
            <View>
              <View style={styles.rowBetween}>
                <Text
                  style={[styles.label, { color: theme.colors.textSecondary }]}
                >
                  GOOGLE MAPS URL
                </Text>
                {googleMapsUrl.length > 0 && (
                  <TouchableOpacity
                    onPress={handleAutoExtractGPS}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <AppIcon
                      name="map-pin"
                      size={11}
                      color={theme.colors.primary}
                    />
                    <Text
                      style={[
                        styles.autoExtractText,
                        { color: theme.colors.primary },
                      ]}
                    >
                      Extract GPS
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
              <TextInput
                style={[
                  styles.input,
                  {
                    color: theme.colors.textPrimary,
                    borderColor: theme.colors.borderLight,
                    backgroundColor: theme.colors.surface,
                  },
                ]}
                value={googleMapsUrl}
                onChangeText={setGoogleMapsUrl}
                placeholder="https://maps.google.com/?q=..."
                placeholderTextColor={theme.colors.textTertiary}
                autoCapitalize="none"
              />
            </View>

            {/* YouTube Video Showcase Link */}
            <View>
              <View style={styles.rowBetween}>
                <View
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
                >
                  <AppIcon name="video" size={13} color="#EF4444" />
                  <Text
                    style={[
                      styles.label,
                      { color: theme.colors.textSecondary, marginBottom: 0 },
                    ]}
                  >
                    SHOWCASE VIDEO / VIRTUAL TOUR (YOUTUBE URL)
                  </Text>
                </View>
              </View>
              <TextInput
                style={[
                  styles.input,
                  {
                    color: theme.colors.textPrimary,
                    borderColor: theme.colors.borderLight,
                    backgroundColor: theme.colors.surface,
                    marginTop: 6,
                  },
                ]}
                value={videoUrl}
                onChangeText={setVideoUrl}
                placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                placeholderTextColor={theme.colors.textTertiary}
                autoCapitalize="none"
              />
              <Text
                style={{
                  fontSize: 10,
                  color: theme.colors.textTertiary,
                  marginTop: 4,
                }}
              >
                Showcases an interactive HD video walk-through on your public
                business profile.
              </Text>
            </View>

            {/* Modal Actions */}
            <View style={styles.buttonRow}>
              <Button
                title="Cancel"
                variant="secondary"
                size="md"
                onPress={onClose}
                style={{ flex: 1 }}
              />
              <Button
                title={isSaving ? 'Saving...' : 'Save Profile'}
                variant="primary"
                size="md"
                onPress={handleSave}
                loading={isSaving}
                style={{ flex: 1 }}
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 34,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  modalSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formContent: {
    gap: 14,
    paddingBottom: 20,
  },
  label: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  categoryWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  catChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
  },
  catChipText: {
    fontSize: 11,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  autoExtractText: {
    fontSize: 11,
    fontWeight: '700',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
  },
});
