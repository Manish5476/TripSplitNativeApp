import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../providers/ThemeProvider';

interface ServiceCardSkeletonProps {
  variant?: 'editorial' | 'immersive' | 'bento';
  width?: number;
}

export function ServiceCardSkeleton({
  variant = 'editorial',
  width = 286,
}: ServiceCardSkeletonProps) {
  const theme = useTheme();
  const pulse = useSharedValue(0.45);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(0.88, { duration: 750 }),
        withTiming(0.45, { duration: 750 }),
      ),
      -1,
      false,
    );
  }, [pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
  }));

  const blockStyle = { backgroundColor: theme.colors.surfaceMuted };

  if (variant === 'bento') {
    return (
      <View
        style={[
          styles.bentoCard,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <View style={styles.bentoHeaderSkeleton}>
          <Animated.View
            style={[styles.bentoHeadingSkeleton, blockStyle, pulseStyle]}
          />
          <Animated.View
            style={[styles.bentoRegionSkeleton, blockStyle, pulseStyle]}
          />
        </View>
        <Animated.View style={[styles.bentoInput, blockStyle, pulseStyle]} />
        <View style={styles.bentoRow}>
          <Animated.View style={[styles.bentoTile, blockStyle, pulseStyle]} />
          <Animated.View style={[styles.bentoTile, blockStyle, pulseStyle]} />
          <Animated.View style={[styles.bentoTile, blockStyle, pulseStyle]} />
          <Animated.View
            style={[styles.bentoSearchTile, blockStyle, pulseStyle]}
          />
        </View>
      </View>
    );
  }

  if (variant === 'immersive') {
    return (
      <View
        style={[
          styles.immersiveCard,
          {
            width,
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <View style={styles.topRow}>
          <View style={{ flex: 1, gap: 6 }}>
            <Animated.View style={[styles.lineLg, blockStyle, pulseStyle]} />
            <Animated.View style={[styles.lineSm, blockStyle, pulseStyle]} />
          </View>
          <Animated.View style={[styles.circle, blockStyle, pulseStyle]} />
        </View>
        <Animated.View style={[styles.frostedBox, blockStyle, pulseStyle]} />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.editorialCard,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
        },
      ]}
    >
      <Animated.View style={[styles.photoBox, blockStyle, pulseStyle]} />
      <View style={styles.body}>
        <Animated.View style={[styles.lineLg, blockStyle, pulseStyle]} />
        <Animated.View style={[styles.lineSm, blockStyle, pulseStyle]} />
        <View style={styles.grid}>
          <Animated.View style={[styles.specLine, blockStyle, pulseStyle]} />
          <Animated.View style={[styles.specLine, blockStyle, pulseStyle]} />
          <Animated.View style={[styles.specLine, blockStyle, pulseStyle]} />
          <Animated.View style={[styles.specLine, blockStyle, pulseStyle]} />
        </View>
        <View style={styles.footerRow}>
          <Animated.View style={[styles.priceLine, blockStyle, pulseStyle]} />
          <Animated.View style={[styles.ctaPill, blockStyle, pulseStyle]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bentoCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  bentoHeaderSkeleton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 30,
  },
  bentoHeadingSkeleton: {
    height: 22,
    width: 112,
    borderRadius: 8,
  },
  bentoRegionSkeleton: {
    height: 28,
    width: 78,
    borderRadius: 999,
  },
  bentoInput: {
    height: 46,
    borderRadius: 14,
  },
  bentoRow: {
    flexDirection: 'row',
    gap: 8,
  },
  bentoTile: {
    flex: 1,
    height: 64,
    borderRadius: 14,
  },
  bentoSearchTile: {
    width: 66,
    height: 64,
    borderRadius: 14,
  },
  editorialCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 12,
    marginBottom: 14,
  },
  photoBox: {
    height: 176,
    borderRadius: 16,
  },
  body: {
    paddingTop: 12,
    gap: 10,
  },
  lineLg: {
    height: 18,
    width: '68%',
    borderRadius: 8,
  },
  lineSm: {
    height: 13,
    width: '42%',
    borderRadius: 6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  specLine: {
    height: 12,
    width: '47%',
    borderRadius: 6,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  priceLine: {
    height: 24,
    width: 82,
    borderRadius: 8,
  },
  ctaPill: {
    height: 40,
    width: 136,
    borderRadius: 999,
  },
  immersiveCard: {
    height: 312,
    borderRadius: 24,
    borderWidth: 1,
    padding: 14,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  circle: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  frostedBox: {
    height: 112,
    borderRadius: 16,
  },
});
