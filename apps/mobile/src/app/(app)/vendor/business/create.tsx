// src/app/(app)/vendor/business/create.tsx
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import { GlassCard } from '../../../../components/ui/GlassCard';
import { Button } from '../../../../components/ui/Button';
import { GlobalBackground } from '../../../../components/ui/GlobalBackground';
import AppIcon from '../../../../components/common/AppIcon';
import { useCreateVendorBusiness } from '../../../../hooks/useLocal';
import type { BusinessCategory } from '../../../../types/local.types';

const CATEGORIES: { key: BusinessCategory; label: string; icon: string }[] = [
  { key: 'STAY', label: 'Stay / Hotel', icon: 'hotel' },
  { key: 'DINING', label: 'Dining / Café', icon: 'utensils' },
  { key: 'TRANSPORT', label: 'Transport', icon: 'car' },
  { key: 'RENTAL', label: 'Rental', icon: 'key' },
  { key: 'ACTIVITY', label: 'Activity', icon: 'compass' },
];

export default function CreateBusinessScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const createBusiness = useCreateVendorBusiness();

  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState<BusinessCategory | null>(null);
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('India');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [description, setDescription] = useState('');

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

  const handleSubmit = async () => {
    if (!businessName.trim()) {
      Alert.alert('Missing Info', 'Please enter your business name.');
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
    try {
      const payload: any = {
        businessName: businessName.trim(),
        category: String(category).toLowerCase(),
        city: city.trim(),
        country: country.trim() || 'India',
        address: address.trim() || city.trim(),
        latitude: 0,
        longitude: 0,
      };
      if (phone.trim()) payload.phone = phone.trim();
      if (whatsapp.trim()) payload.whatsappNumber = whatsapp.trim();
      if (description.trim()) payload.description = description.trim();

      await createBusiness.mutateAsync(payload);
      Alert.alert(
        '🎉 Business Created!',
        "Your listing is under review. We'll notify you once verified.",
        [{ text: 'OK', onPress: () => router.back() }],
      );
    } catch (e: any) {
      const serverMsg =
        e?.response?.data?.error?.details?.[0]?.message ||
        e?.response?.data?.message ||
        e?.message ||
        'Failed to create business. Please try again.';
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
                Register your business on Wakeru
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
                placeholder="Tell travelers about your business..."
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
                {CATEGORIES.map(cat => {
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
            </GlassCard>

            {/* Location */}
            <GlassCard variant="subtle" padding="md" style={styles.section}>
              <Typography
                variant="body"
                weight="bold"
                style={{ color: theme.colors.textPrimary, marginBottom: 12 }}
              >
                Location *
              </Typography>

              <Typography
                variant="caption"
                style={[styles.label, { color: theme.colors.textSecondary }]}
              >
                CITY *
              </Typography>
              <TextInput
                style={inputStyle}
                placeholder="e.g. Manali"
                placeholderTextColor={theme.colors.textTertiary}
                value={city}
                onChangeText={setCity}
                autoCapitalize="words"
              />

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
                ADDRESS
              </Typography>
              <TextInput
                style={inputStyle}
                placeholder="Street address or landmark"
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
                Contact (Optional)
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
                WHATSAPP
              </Typography>
              <TextInput
                style={inputStyle}
                placeholder="+91 98765 43210"
                placeholderTextColor={theme.colors.textTertiary}
                value={whatsapp}
                onChangeText={setWhatsapp}
                keyboardType="phone-pad"
              />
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
});
