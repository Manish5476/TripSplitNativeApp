import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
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

  const tiles = useMemo(() => {
    const out: Array<{ icon: string; label: string }> = [];
    const cat = String(business?.category || 'hotel').toLowerCase();
    const amenities: string[] = Array.isArray((business as any)?.amenities)
      ? (business as any).amenities
      : [];

    if (['cab', 'taxi', 'transport'].some(k => cat.includes(k))) {
      out.push({ icon: 'car', label: 'AC Class' });
      out.push({ icon: 'navigation', label: 'GPS Tracked' });
      out.push({ icon: 'shield', label: 'OTP Ride' });
    } else if (['tour', 'activity', 'guide'].some(k => cat.includes(k))) {
      out.push({ icon: 'compass', label: 'Curated Guide' });
      out.push({ icon: 'clock', label: 'Timed Slots' });
      out.push({ icon: 'users', label: 'Small Group' });
    } else if (['rental', 'bike', 'car_rental'].some(k => cat.includes(k))) {
      out.push({ icon: 'shield', label: 'Gear Incl.' });
      out.push({ icon: 'navigation', label: 'Unlimited Km' });
      out.push({ icon: 'clock', label: 'Instant Pickup' });
    } else {
      for (const a of amenities.slice(0, 3)) {
        if (typeof a === 'string' && a.trim()) {
          const lower = a.toLowerCase();
          const icon = lower.includes('wifi')
            ? 'wifi'
            : lower.includes('breakfast') || lower.includes('coffee')
              ? 'coffee'
              : lower.includes('pool')
                ? 'sun'
                : 'check';
          out.push({ icon, label: a.trim() });
        }
      }
      if (out.length === 0) out.push({ icon: 'wifi', label: 'Free Wi-Fi' });
      if (out.length === 1) out.push({ icon: 'coffee', label: 'Breakfast' });
      if (out.length === 2)
        out.push({ icon: 'calendar', label: 'Free Cancel' });
    }

    if (out.length < 4) {
      out.push({
        icon:
          business?.verificationStatus?.toUpperCase() === 'VERIFIED'
            ? 'check-circle'
            : 'shield',
        label:
          business?.verificationStatus?.toUpperCase() === 'VERIFIED'
            ? 'Verified Host'
            : 'Escrow Safe',
      });
    }

    while (out.length < 4) {
      out.push({ icon: 'message-circle', label: '24/7 Support' });
    }

    return out.slice(0, 4);
  }, [business]);

  if (!business) return null;

  return (
    <View style={styles.container}>
      <View style={styles.gridRow}>
        {tiles.map((tile, idx) => (
          <View
            key={`${tile.label}-${idx}`}
            style={[
              styles.tile,
              {
                backgroundColor: theme.colors.surfaceMuted,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.iconCircle,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              <AppIcon
                name={tile.icon}
                size={15}
                color={theme.colors.primary}
              />
            </View>
            <Text
              style={[styles.label, { color: theme.colors.textPrimary }]}
              numberOfLines={2}
            >
              {tile.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 4,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tile: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  iconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 14,
  },
});
