import React, { useState } from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';

const AVATAR_PALETTE = [
  '#0EA5E9',
  '#7C3AED',
  '#059669',
  '#D97706',
  '#EC4899',
  '#0891B2',
];

interface AvatarGroupProps {
  urls: string[];
  names?: string[];
  max?: number;
  size?: number;
  heroRing?: boolean;
}

export function AvatarGroup({
  urls,
  names = [],
  max = 3,
  size = 32,
  heroRing = false,
}: AvatarGroupProps) {
  const theme = useTheme();
  const [failedIndices, setFailedIndices] = useState<Record<number, boolean>>(
    {},
  );
  const visibleAvatars = urls.slice(0, max);
  const extraCount = urls.length - max;
  const ringBorderColor = heroRing
    ? 'rgba(255, 255, 255, 0.72)'
    : theme.colors.surface;

  return (
    <View style={styles.container}>
      {visibleAvatars.map((url, index) => {
        const displayName = names[index] || '';
        const initial = displayName.trim().charAt(0).toUpperCase() || 'T';
        const bg = AVATAR_PALETTE[index % AVATAR_PALETTE.length];
        const showImage = Boolean(url) && !failedIndices[index];

        return (
          <View
            key={index}
            style={[
              styles.avatarCircle,
              {
                width: size,
                height: size,
                borderRadius: size / 2,
                marginLeft: index === 0 ? 0 : -size * 0.35,
                borderColor: ringBorderColor,
                borderWidth: 2,
                backgroundColor: bg,
              },
            ]}
          >
            <Text style={[styles.initialText, { fontSize: size * 0.42 }]}>
              {initial}
            </Text>
            {showImage ? (
              <Image
                source={{ uri: url }}
                resizeMode="cover"
                onError={() =>
                  setFailedIndices(prev => ({ ...prev, [index]: true }))
                }
                style={StyleSheet.absoluteFill}
              />
            ) : null}
          </View>
        );
      })}
      {extraCount > 0 && (
        <View
          style={[
            styles.extraBadge,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              marginLeft: -size * 0.35,
              borderColor: ringBorderColor,
              backgroundColor: heroRing
                ? 'rgba(15, 23, 42, 0.85)'
                : theme.colors.borderLight,
            },
          ]}
        >
          <Text
            style={[
              styles.extraText,
              {
                fontSize: size * 0.35,
                color: heroRing ? '#FFFFFF' : theme.colors.textPrimary,
              },
            ]}
          >
            +{extraCount}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  initialText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  extraBadge: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  extraText: {
    fontWeight: 'bold',
  },
});
