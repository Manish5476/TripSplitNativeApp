import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import AppIcon from '../../../../../components/common/AppIcon';
import { Business } from '../../../../../types/local.types';

interface BusinessHighlightsStripProps {
  business?: Business;
}

export function BusinessHighlightsStrip({
  business,
}: BusinessHighlightsStripProps) {
  const theme = useTheme();

  const items: Array<{ icon: string; label: string }> = [];

  if (business) {
    if (typeof (business as any).isOpen === 'boolean') {
      items.push({
        icon: 'clock',
        label: (business as any).isOpen ? 'Open Now' : 'Currently Closed',
      });
    }
    if (business.verificationStatus?.toUpperCase() === 'VERIFIED') {
      items.push({ icon: 'check-circle', label: 'Verified Business' });
    }
    if (business.phone) {
      items.push({ icon: 'phone', label: 'Phone Available' });
    }
    if (business.whatsapp) {
      items.push({ icon: 'message-circle', label: 'WhatsApp Support' });
    }
    const amenities: string[] = Array.isArray((business as any).amenities)
      ? (business as any).amenities
      : [];
    amenities.slice(0, 6).forEach(a => {
      if (typeof a === 'string' && a.trim()) {
        items.push({ icon: 'check', label: a.trim() });
      }
    });
  }

  if (items.length === 0) return null;

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {items.map((item, idx) => (
          <View
            key={`${item.label}-${idx}`}
            style={[
              styles.chip,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <AppIcon name={item.icon} size={14} color={theme.colors.accent} />
            <Text style={[styles.label, { color: theme.colors.textPrimary }]}>
              {item.label}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 12,
    paddingBottom: 4,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
});
