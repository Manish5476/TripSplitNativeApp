import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import { Business } from '../../../../../types/local.types';
import {
  businessProfileUpdateSchema,
  extractZodFieldErrors,
} from '../../../../../utils/businessValidation';
import { Card, SectionHeader, StatusChip } from '../../../../../components/ui';
import AppIcon from '../../../../../components/common/AppIcon';
import { haptics } from '../../../../../utils/haptics';

interface ProfileTabProps {
  business: Business;
  onAutoSave: (data: Partial<Business>) => Promise<void>;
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
  { key: 'activity_provider', label: 'Activity' },
  { key: 'shop', label: 'Retail & Craft' },
];

type SaveState = 'saved' | 'dirty' | 'saving' | 'error';

export function ProfileTab({ business, onAutoSave }: ProfileTabProps) {
  const theme = useTheme();
  const existingHours = (business as any)?.openingHours || {};
  const existingPolicies = (business as any)?.policies || {};

  const [businessName, setBusinessName] = useState(business.businessName || '');
  const [category, setCategory] = useState(business.category || 'hotel');
  const [description, setDescription] = useState(business.description || '');
  const [phone, setPhone] = useState(business.phone || '');
  const [whatsapp, setWhatsapp] = useState(
    business.whatsapp || business.whatsappNumber || '',
  );
  const [address, setAddress] = useState(business.address || '');
  const [city, setCity] = useState(business.city || '');
  const [state, setState] = useState(business.state || '');
  const [postalCode, setPostalCode] = useState(business.postalCode || '');
  const [googleMapsUrl, setGoogleMapsUrl] = useState(
    business.googleMapsUrl || '',
  );
  const [latitude, setLatitude] = useState(
    business.latitude != null && business.latitude !== 0
      ? String(business.latitude)
      : '',
  );
  const [longitude, setLongitude] = useState(
    business.longitude != null && business.longitude !== 0
      ? String(business.longitude)
      : '',
  );
  const [hoursSummary, setHoursSummary] = useState(
    existingHours.summary || existingHours.daily || '',
  );
  const [checkInTime, setCheckInTime] = useState(existingHours.checkIn || '');
  const [checkOutTime, setCheckOutTime] = useState(
    existingHours.checkOut || '',
  );
  const [cancellationPolicy, setCancellationPolicy] = useState(
    existingPolicies.cancellation || '',
  );
  const [houseRules, setHouseRules] = useState(
    existingPolicies.houseRules || '',
  );

  const [saveState, setSaveState] = useState<SaveState>('saved');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(false);
  const onAutoSaveRef = useRef(onAutoSave);
  onAutoSaveRef.current = onAutoSave;

  const performSave = useCallback(async () => {
    setErrorMessage(null);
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
      setErrorMessage(
        Object.values(errs)[0] || 'Check highlighted business details.',
      );
      setSaveState('error');
      return;
    }

    const openingHours =
      hoursSummary.trim() || checkInTime.trim() || checkOutTime.trim()
        ? {
            summary: hoursSummary.trim() || undefined,
            checkIn: checkInTime.trim() || undefined,
            checkOut: checkOutTime.trim() || undefined,
          }
        : undefined;

    const policies =
      cancellationPolicy.trim() || houseRules.trim()
        ? {
            cancellation: cancellationPolicy.trim() || undefined,
            houseRules: houseRules.trim() || undefined,
          }
        : undefined;

    try {
      setSaveState('saving');
      await onAutoSaveRef.current({
        ...parsed.data,
        ...(openingHours ? { openingHours } : {}),
        ...(policies ? { policies } : {}),
      } as Partial<Business>);
      setSaveState('saved');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Could not save profile changes.');
      setSaveState('error');
    }
  }, [
    address,
    businessName,
    cancellationPolicy,
    category,
    checkInTime,
    checkOutTime,
    city,
    description,
    googleMapsUrl,
    hoursSummary,
    houseRules,
    latitude,
    longitude,
    phone,
    postalCode,
    state,
    whatsapp,
  ]);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }

    setSaveState('dirty');
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      void performSave();
    }, 850);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [performSave]);

  const handleExtractCoords = () => {
    haptics.light();
    const match = googleMapsUrl.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (match) {
      setLatitude(match[1]);
      setLongitude(match[2]);
    }
  };

  const inputStyle = [
    styles.input,
    {
      color: theme.colors.textPrimary,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surfaceElevated,
    },
  ];

  return (
    <View style={styles.container}>
      {/* Live Save State Bar */}
      <Card variant="outlined" padding={14}>
        <View style={styles.saveBarRow}>
          <View style={styles.saveStatusLeft}>
            {saveState === 'saving' ? (
              <ActivityIndicator size="small" color={theme.colors.accent} />
            ) : null}
            <StatusChip
              variant={
                saveState === 'saved'
                  ? 'verified'
                  : saveState === 'error'
                    ? 'needs_updates'
                    : saveState === 'saving'
                      ? 'under_review'
                      : 'neutral'
              }
              label={
                saveState === 'saving'
                  ? 'Saving...'
                  : saveState === 'saved'
                    ? 'All changes saved'
                    : saveState === 'error'
                      ? 'Save failed'
                      : 'Unsaved edits'
              }
            />
          </View>

          {(saveState === 'error' || saveState === 'dirty') && (
            <Pressable
              onPress={() => {
                haptics.selection();
                void performSave();
              }}
              style={[
                styles.saveNowBtn,
                { backgroundColor: theme.colors.accent },
              ]}
            >
              <Text
                style={[styles.saveNowText, { color: theme.colors.accentOn }]}
              >
                {saveState === 'error' ? 'Retry' : 'Save Now'}
              </Text>
            </Pressable>
          )}
        </View>
        {errorMessage ? (
          <Text style={[styles.errorText, { color: theme.colors.negative }]}>
            {errorMessage}
          </Text>
        ) : null}
      </Card>

      {/* 1. Core Identity */}
      <Card variant="outlined" padding={16}>
        <SectionHeader
          title="Business Identity"
          subtitle="Edits save automatically"
        />
        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
            BUSINESS NAME *
          </Text>
          <TextInput
            style={inputStyle}
            value={businessName}
            onChangeText={setBusinessName}
            placeholder="e.g. Royal Heritage Villa"
            placeholderTextColor={theme.colors.textTertiary}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
            CATEGORY
          </Text>
          <View style={styles.chipWrap}>
            {CATEGORIES.map(cat => {
              const selected = category.toLowerCase() === cat.key.toLowerCase();
              return (
                <Pressable
                  key={cat.key}
                  onPress={() => {
                    haptics.selection();
                    setCategory(cat.key);
                  }}
                  style={[
                    styles.catChip,
                    {
                      backgroundColor: selected
                        ? theme.colors.accent
                        : theme.colors.surfaceElevated,
                      borderColor: selected
                        ? theme.colors.accent
                        : theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      {
                        color: selected
                          ? theme.colors.accentOn
                          : theme.colors.textPrimary,
                      },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
            DESCRIPTION (20+ chars improves completeness)
          </Text>
          <TextInput
            style={[inputStyle, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Describe what makes your business special..."
            placeholderTextColor={theme.colors.textTertiary}
            multiline
          />
        </View>
      </Card>

      {/* 2. Contact Channels */}
      <Card variant="outlined" padding={16}>
        <SectionHeader title="Contact & Inquiries" />
        <View style={styles.twoCol}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              PHONE
            </Text>
            <TextInput
              style={inputStyle}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="+91 98765 43210"
              placeholderTextColor={theme.colors.textTertiary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              WHATSAPP
            </Text>
            <TextInput
              style={inputStyle}
              value={whatsapp}
              onChangeText={setWhatsapp}
              keyboardType="phone-pad"
              placeholder="+91 98765 43210"
              placeholderTextColor={theme.colors.textTertiary}
            />
          </View>
        </View>
      </Card>

      {/* 3. Location */}
      <Card variant="outlined" padding={16}>
        <SectionHeader title="Location & Coordinates" />
        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
            STREET ADDRESS
          </Text>
          <TextInput
            style={inputStyle}
            value={address}
            onChangeText={setAddress}
            placeholder="Street, area, landmark"
            placeholderTextColor={theme.colors.textTertiary}
          />
        </View>

        <View style={styles.twoCol}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              CITY
            </Text>
            <TextInput
              style={inputStyle}
              value={city}
              onChangeText={setCity}
              placeholder="City"
              placeholderTextColor={theme.colors.textTertiary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              POSTAL CODE
            </Text>
            <TextInput
              style={inputStyle}
              value={postalCode}
              onChangeText={setPostalCode}
              placeholder="400001"
              placeholderTextColor={theme.colors.textTertiary}
            />
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
            STATE / REGION
          </Text>
          <TextInput
            style={inputStyle}
            value={state}
            onChangeText={setState}
            placeholder="State"
            placeholderTextColor={theme.colors.textTertiary}
          />
        </View>

        <View style={styles.fieldGroup}>
          <View style={styles.labelRow}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              GOOGLE MAPS URL
            </Text>
            {googleMapsUrl ? (
              <Pressable onPress={handleExtractCoords}>
                <Text
                  style={[styles.inlineLink, { color: theme.colors.accent }]}
                >
                  Extract GPS
                </Text>
              </Pressable>
            ) : null}
          </View>
          <TextInput
            style={inputStyle}
            value={googleMapsUrl}
            onChangeText={setGoogleMapsUrl}
            autoCapitalize="none"
            placeholder="https://maps.google.com/?q=..."
            placeholderTextColor={theme.colors.textTertiary}
          />
        </View>

        <View style={styles.twoCol}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              LATITUDE
            </Text>
            <TextInput
              style={inputStyle}
              value={latitude}
              onChangeText={setLatitude}
              keyboardType="numeric"
              placeholder="32.2432"
              placeholderTextColor={theme.colors.textTertiary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              LONGITUDE
            </Text>
            <TextInput
              style={inputStyle}
              value={longitude}
              onChangeText={setLongitude}
              keyboardType="numeric"
              placeholder="77.1892"
              placeholderTextColor={theme.colors.textTertiary}
            />
          </View>
        </View>
      </Card>

      {/* 4. Business Hours & Policies */}
      <Card variant="outlined" padding={16}>
        <SectionHeader
          title="Hours & Policies"
          subtitle="Shown to travelers before booking"
        />
        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
            OPERATING HOURS
          </Text>
          <TextInput
            style={inputStyle}
            value={hoursSummary}
            onChangeText={setHoursSummary}
            placeholder="e.g. Daily 08:00 AM - 10:00 PM"
            placeholderTextColor={theme.colors.textTertiary}
          />
        </View>

        <View style={styles.twoCol}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              CHECK-IN / OPEN
            </Text>
            <TextInput
              style={inputStyle}
              value={checkInTime}
              onChangeText={setCheckInTime}
              placeholder="14:00"
              placeholderTextColor={theme.colors.textTertiary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              CHECK-OUT / CLOSE
            </Text>
            <TextInput
              style={inputStyle}
              value={checkOutTime}
              onChangeText={setCheckOutTime}
              placeholder="11:00"
              placeholderTextColor={theme.colors.textTertiary}
            />
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
            CANCELLATION POLICY
          </Text>
          <TextInput
            style={inputStyle}
            value={cancellationPolicy}
            onChangeText={setCancellationPolicy}
            placeholder="e.g. Free cancellation up to 24h before arrival"
            placeholderTextColor={theme.colors.textTertiary}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
            HOUSE RULES
          </Text>
          <TextInput
            style={[inputStyle, styles.textArea]}
            value={houseRules}
            onChangeText={setHouseRules}
            placeholder="e.g. ID required at check-in, quiet hours after 10 PM"
            placeholderTextColor={theme.colors.textTertiary}
            multiline
          />
        </View>
      </Card>

      <View style={styles.hintFooter}>
        <AppIcon name="check" size={13} color={theme.colors.positive} />
        <Text style={[styles.hintText, { color: theme.colors.textTertiary }]}>
          Profile Completeness recalculates automatically when changes save.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  saveBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  saveStatusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  saveNowBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  saveNowText: {
    fontSize: 12,
    fontWeight: '700',
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
  },
  fieldGroup: {
    marginTop: 12,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inlineLink: {
    fontSize: 11,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  textArea: {
    minHeight: 76,
    textAlignVertical: 'top',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  catChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  catChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  hintFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  hintText: {
    fontSize: 11,
  },
});
