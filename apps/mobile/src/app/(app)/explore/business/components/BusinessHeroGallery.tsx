import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  Share,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../../../../providers/ThemeProvider';
import { Typography } from '../../../../../components/ui/Typography';
import AppIcon from '../../../../../components/common/AppIcon';
import { Business } from '../../../../../types/local.types';
import { haptics } from '../../../../../utils/haptics';

interface BusinessHeroGalleryProps {
  business: Business;
  media?: any[];
  insetsTop?: number;
  onBack: () => void;
  onCompare: () => void;
  onReport: () => void;
}

export function BusinessHeroGallery({
  business,
  media,
  insetsTop,
  onBack,
  onCompare,
  onReport,
}: BusinessHeroGalleryProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [imageError, setImageError] = useState(false);

  const defaultHero =
    'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=85';
  const mediaList = media || [];
  const coverMedia =
    mediaList.find((m: any) => m.mediaType === 'cover') || mediaList[0];
  const coverUrl =
    !imageError && (coverMedia?.url || (business as any).coverImageUrl)
      ? coverMedia?.url || (business as any).coverImageUrl
      : defaultHero;

  const mediaCount = mediaList.length > 0 ? mediaList.length : 1;

  const handleShare = async () => {
    haptics.selection();
    try {
      await Share.share({
        title: business.businessName,
        message: `Experience ${business.businessName} - ${business.description?.slice(0, 100) || 'Verified Sanctuary'}`,
      });
    } catch {
      // Ignore share dismissal
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.card }]}>
      {/* Hero Image */}
      <Image
        source={{ uri: coverUrl }}
        style={styles.heroImage}
        resizeMode="cover"
        onError={() => setImageError(true)}
      />

      {/* Top Safe Area Vignette */}
      <LinearGradient
        colors={['rgba(0,0,0,0.65)', 'transparent']}
        style={styles.topGradient}
      />

      {/* Bottom Contrast Vignette */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.75)']}
        style={styles.bottomGradient}
      />

      {/* Floating Top Controls */}
      <View
        style={[
          styles.topFloatingBar,
          {
            top:
              Math.max(insets.top, Platform.OS === 'android' ? 44 : 20) +
              (Platform.OS === 'web' ? 16 : 8),
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.light();
            onBack();
          }}
          style={[
            styles.glassCircleBtn,
            {
              backgroundColor: theme.colors.overlay,
              borderColor: theme.colors.borderLight,
            },
          ]}
          accessibilityLabel="Go back"
        >
          <AppIcon
            name="arrow-left"
            size={18}
            color={theme.colors.textInverse}
          />
        </TouchableOpacity>

        <View style={styles.topRightActions}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              haptics.light();
              onCompare();
            }}
            style={[
              styles.glassCircleBtn,
              {
                backgroundColor: theme.colors.overlay,
                borderColor: theme.colors.borderLight,
              },
            ]}
            accessibilityLabel="Compare business"
          >
            <AppIcon
              name="columns"
              size={16}
              color={theme.colors.textInverse}
            />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleShare}
            style={[
              styles.glassCircleBtn,
              {
                backgroundColor: theme.colors.overlay,
                borderColor: theme.colors.borderLight,
              },
            ]}
            accessibilityLabel="Share destination"
          >
            <AppIcon
              name="share-2"
              size={16}
              color={theme.colors.textInverse}
            />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              haptics.light();
              onReport();
            }}
            style={[
              styles.glassCircleBtn,
              {
                backgroundColor: theme.colors.overlay,
                borderColor: theme.colors.borderLight,
              },
            ]}
            accessibilityLabel="Report business"
          >
            <AppIcon name="flag" size={16} color={theme.colors.danger} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Bottom Gallery Overlays */}
      <View style={styles.bottomOverlayRow}>
        <View
          style={[
            styles.luxuryPill,
            {
              backgroundColor: theme.colors.overlay,
              borderColor: theme.colors.borderLight,
            },
          ]}
        >
          <AppIcon name="shield" size={12} color={theme.colors.warning} />
          <Typography
            variant="caption"
            weight="bold"
            style={{
              color: theme.colors.textInverse,
              fontSize: 11,
              letterSpacing: 0.8,
            }}
          >
            LUXURY SANCTUARY
          </Typography>
        </View>

        <View
          style={[
            styles.photoCountBadge,
            {
              backgroundColor: theme.colors.overlay,
              borderColor: theme.colors.borderLight,
            },
          ]}
        >
          <AppIcon name="image" size={12} color={theme.colors.textInverse} />
          <Typography
            variant="caption"
            weight="semibold"
            style={{
              color: theme.colors.textInverse,
              fontSize: 11,
            }}
          >
            {mediaCount} {mediaCount === 1 ? 'Photo' : 'Photos'}
          </Typography>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 300,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 110,
    zIndex: 1,
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 90,
    zIndex: 1,
  },
  topFloatingBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  topRightActions: {
    flexDirection: 'row',
    gap: 8,
  },
  glassCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  bottomOverlayRow: {
    position: 'absolute',
    bottom: 14,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 2,
  },
  luxuryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  photoCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
});
