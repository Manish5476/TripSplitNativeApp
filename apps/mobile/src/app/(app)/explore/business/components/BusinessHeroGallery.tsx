import React, { useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  Share,
  Platform,
  ScrollView,
  useWindowDimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../../../../providers/ThemeProvider';
import { Typography } from '../../../../../components/ui/Typography';
import AppIcon from '../../../../../components/common/AppIcon';
import { Business } from '../../../../../types/local.types';
import { useWishlistStore } from '../../../../../stores/wishlist.store';
import { haptics } from '../../../../../utils/haptics';

interface BusinessHeroGalleryProps {
  business: Business;
  media?: any[];
  insetsTop?: number;
  onBack: () => void;
  onCompare: () => void;
  onReport: () => void;
}

const DEFAULT_HERO =
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=85';

export function BusinessHeroGallery({
  business,
  media,
  onBack,
  onCompare,
  onReport,
}: BusinessHeroGalleryProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedIndices, setFailedIndices] = useState<Record<number, boolean>>(
    {},
  );
  const favoriteIds = useWishlistStore(s => s.favoriteIds);
  const toggleFavorite = useWishlistStore(s => s.toggleFavorite);
  const isFavorite = business?.id ? favoriteIds.includes(business.id) : false;

  const photos = useMemo(() => {
    const list = Array.isArray(media) ? [...media] : [];
    list.sort((a: any, b: any) => {
      if (a.mediaType === 'cover' && b.mediaType !== 'cover') return -1;
      if (b.mediaType === 'cover' && a.mediaType !== 'cover') return 1;
      return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
    });
    const urls = list
      .map((m: any) => m?.url)
      .filter((u): u is string => typeof u === 'string' && u.trim().length > 0);
    if (urls.length === 0 && (business as any).coverImageUrl) {
      urls.push((business as any).coverImageUrl);
    }
    if (urls.length === 0) {
      urls.push(DEFAULT_HERO);
    }
    return urls;
  }, [media, business]);

  const handleMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width <= 0) return;
    const idx = Math.round(e.nativeEvent.contentOffset.x / width);
    setActiveIndex(Math.max(0, Math.min(idx, photos.length - 1)));
  };

  const handleShare = async () => {
    haptics.selection();
    try {
      await Share.share({
        title: business.businessName,
        message: `Check out ${business.businessName}${business.city ? ` in ${business.city}` : ''}`,
      });
    } catch {
      // Ignore share dismissal
    }
  };

  const topOffset =
    Math.max(insets.top, Platform.OS === 'android' ? 40 : 18) +
    (Platform.OS === 'web' ? 14 : 6);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumEnd}
        scrollEventThrottle={16}
      >
        {photos.map((uri, idx) => (
          <Image
            key={`${uri}-${idx}`}
            source={{ uri: failedIndices[idx] ? DEFAULT_HERO : uri }}
            style={[styles.heroImage, { width }]}
            resizeMode="cover"
            onError={() => setFailedIndices(prev => ({ ...prev, [idx]: true }))}
          />
        ))}
      </ScrollView>

      {/* Top Safe Area Gradient Scrim */}
      <LinearGradient
        colors={['rgba(0,0,0,0.6)', 'transparent']}
        style={styles.topGradient}
        pointerEvents="none"
      />

      {/* Bottom Contrast Gradient Scrim */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.55)']}
        style={styles.bottomGradient}
        pointerEvents="none"
      />

      {/* Top Floating Controls with High Contrast */}
      <View style={[styles.topFloatingBar, { top: topOffset }]}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.light();
            onBack();
          }}
          style={styles.circleBtn}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <AppIcon name="arrow-left" size={18} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.topRightActions}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              if (!business?.id) return;
              haptics.selection();
              toggleFavorite(business.id);
            }}
            style={styles.circleBtn}
            accessibilityRole="button"
            accessibilityLabel="Favorite business"
          >
            <AppIcon
              name="heart"
              size={16}
              color={isFavorite ? theme.colors.danger : theme.colors.white}
            />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              haptics.light();
              onCompare();
            }}
            style={styles.circleBtn}
            accessibilityRole="button"
            accessibilityLabel="Compare business"
          >
            <AppIcon name="columns" size={16} color={theme.colors.white} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleShare}
            style={styles.circleBtn}
            accessibilityRole="button"
            accessibilityLabel="Share business"
          >
            <AppIcon name="share-2" size={16} color={theme.colors.white} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              haptics.light();
              onReport();
            }}
            style={styles.circleBtn}
            accessibilityRole="button"
            accessibilityLabel="Report business"
          >
            <AppIcon name="flag" size={16} color={theme.colors.warning} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Bottom Carousel Dots & Photo Counter */}
      <View style={styles.bottomRow} pointerEvents="none">
        {photos.length > 1 ? (
          <View style={styles.dotsRow}>
            {photos.slice(0, 6).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i === activeIndex ? styles.dotActive : styles.dotInactive,
                ]}
              />
            ))}
          </View>
        ) : (
          <View />
        )}

        <View style={styles.photoCountBadge}>
          <AppIcon name="image" size={12} color="#FFFFFF" />
          <Typography
            variant="caption"
            weight="semibold"
            style={{ color: '#FFFFFF', fontSize: 11 }}
          >
            {activeIndex + 1} / {photos.length}
          </Typography>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 280,
    position: 'relative',
  },
  heroImage: {
    height: 280,
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
    zIndex: 1,
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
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
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.56)',
    borderColor: 'rgba(255, 255, 255, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomRow: {
    position: 'absolute',
    bottom: 14,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 2,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 999,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 14,
    backgroundColor: '#FFFFFF',
  },
  dotInactive: {
    width: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
  },
  photoCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
});
