import React, { useMemo } from 'react';
import { StyleSheet, View, ImageBackground } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useTheme } from '../../providers/ThemeProvider';
import { useThemeStore } from '../../stores/theme.store';
import { useShellMode } from '@tripsplit/design-system';

function GeometricOrbitOverlay({ isDark }: { isDark: boolean }) {
  const strokePrimary = isDark
    ? 'rgba(45, 212, 191, 0.14)'
    : 'rgba(13, 148, 136, 0.12)';
  const strokeSecondary = isDark
    ? 'rgba(56, 189, 248, 0.10)'
    : 'rgba(6, 182, 212, 0.10)';
  const dotFill = isDark
    ? 'rgba(94, 234, 212, 0.22)'
    : 'rgba(20, 184, 166, 0.20)';

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <Circle
          cx="340"
          cy="110"
          r="150"
          fill={
            isDark ? 'rgba(20, 184, 166, 0.05)' : 'rgba(153, 246, 228, 0.22)'
          }
          stroke={strokePrimary}
          strokeWidth="1"
        />
        <Circle
          cx="340"
          cy="110"
          r="210"
          fill="none"
          stroke={strokeSecondary}
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <Circle
          cx="55"
          cy="680"
          r="135"
          fill={
            isDark ? 'rgba(56, 189, 248, 0.04)' : 'rgba(165, 243, 252, 0.18)'
          }
          stroke={strokeSecondary}
          strokeWidth="1"
        />
        <Circle
          cx="55"
          cy="680"
          r="185"
          fill="none"
          stroke={strokePrimary}
          strokeWidth="1"
          strokeDasharray="3 7"
        />
        <Path
          d="M -20 340 Q 180 260 420 390"
          fill="none"
          stroke={strokeSecondary}
          strokeWidth="1"
        />
        <Circle cx="205" cy="195" r="4" fill={dotFill} />
        <Circle cx="132" cy="542" r="3.5" fill={dotFill} />
        <Circle cx="305" cy="495" r="3" fill={dotFill} />
      </Svg>
    </View>
  );
}

export const imageMap: Record<string, string> = {
  cover_1:
    'https://i.pinimg.com/1200x/9e/f5/5f/9ef55f04aeae4fedfb720cc428659782.jpg',
  cover_2:
    'https://i.pinimg.com/736x/da/d0/be/dad0be0a43fd47d48dc52b0a9b3adf3c.jpg',
  cover_3:
    'https://i.pinimg.com/736x/64/ab/11/64ab1199a3ef6815b1cd1b7b58859f5a.jpg',
  cover_4:
    'https://i.pinimg.com/736x/68/11/6b/68116be5b8fcd754b7f811625bd51223.jpg',
  cover_5:
    'https://i.pinimg.com/1200x/45/13/c2/4513c2e7cf4cbbc2577d0eb6785e1fe9.jpg',
  cover_6:
    'https://i.pinimg.com/1200x/2d/87/79/2d87790b9d4f16396c9bed95bf1343f8.jpg',
  cover_7:
    'https://i.pinimg.com/736x/39/c8/06/39c8063590b212a1e8c27f35eb6b2c7f0.jpg',
  cover_8:
    'https://i.pinimg.com/736x/01/d4/40/01d440614ae962bbe5b54da051dfc27d.jpg',
  cover_9:
    'https://i.pinimg.com/1200x/a3/02/d4/a302d4d027b7e43c2635bea8d9680607.jpg',
  cover_10:
    'https://i.pinimg.com/736x/12/7c/71/127c714a1c719f2680db43dd98e6748a.jpg',
  cover_11:
    'https://i.pinimg.com/736x/ae/ac/d9/aeacd9027fce6b19afb3e9fe9bb097c3.jpg',
  cover_12:
    'https://i.pinimg.com/736x/52/d3/54/52d35492cf45b6266e2c24fcdd5713db.jpg',
  cover_13:
    'https://i.pinimg.com/1200x/88/29/54/8829546ef2f649a4c4beb9a0bab9382d.jpg',
  cover_14:
    'https://i.pinimg.com/1200x/ae/1b/a7/ae1ba70eaaccbb87ecd9129aabc05e79.jpg',
  cover_15:
    'https://i.pinimg.com/1200x/ab/bb/c6/abbbc619d00d81b41cea7b2f17ef73e2.jpg',
  cover_16:
    'https://i.pinimg.com/736x/b3/47/5a/b3475ab7398470689b53ce400f97a1bd.jpg',
  cover_17:
    'https://i.pinimg.com/1200x/f5/96/80/f596803dc858121168946e738f531f3f.jpg',
  cover_18:
    'https://i.pinimg.com/1200x/61/4b/b1/614bb112b2b5baef1c5c4c6e6bfefb7c.jpg',
  cover_19:
    'https://i.pinimg.com/1200x/f0/f2/4e/f0f24ec832d61ecdef06a1d77c10a2be.jpg',
  cover_20:
    'https://i.pinimg.com/736x/35/c5/6f/35c56fd79802890c1f6cda755d473f44.jpg',
  cover_21:
    'https://i.pinimg.com/1200x/5c/9a/bf/5c9abf8f69767e7e67c674a4e1826f02.jpg',
  cover_22:
    'https://i.pinimg.com/1200x/90/b6/1a/90b61a2aab1a2d671d2c39119f979dd9.jpg',
  cover_23:
    'https://i.pinimg.com/1200x/d1/49/fd/d149fd4f50afd64497f7035f94b3050e.jpg',
  cover_24:
    'https://images.pexels.com/photos/38436258/pexels-photo-38436258.jpeg',
  cover_25:
    'https://images.pexels.com/photos/27429860/pexels-photo-27429860.jpeg',
  cover_26:
    'https://images.pexels.com/photos/10781049/pexels-photo-10781049.jpeg',
  cover_27:
    'https://images.pexels.com/photos/5887039/pexels-photo-5887039.jpeg',
  cover_28:
    'https://images.pexels.com/photos/34939151/pexels-photo-34939151.jpeg',
  cover_29:
    'https://images.pexels.com/photos/38247462/pexels-photo-38247462.jpeg',
  cover_80:
    'https://images.pexels.com/photos/2832081/pexels-photo-2832081.jpeg?auto=compress&cs=tinysrgb&w=1200',
};

export const videoMap: Record<string, string> = {
  video_1:
    'https://videos.pexels.com/video-files/853879/853879-hd_1920_1080_25fps.mp4',
  video_2:
    'https://videos.pexels.com/video-files/3209828/3209828-hd_1920_1080_25fps.mp4',
  video_3:
    'https://videos.pexels.com/video-files/3831349/3831349-hd_1920_1080_25fps.mp4',
  video_4:
    'https://videos.pexels.com/video-files/853879/853879-hd_1920_1080_25fps.mp4',
  video_5:
    'https://videos.pexels.com/video-files/3209828/3209828-hd_1920_1080_25fps.mp4',
};

interface GlobalBackgroundProps {
  children?: React.ReactNode;
  intensity?: 'subtle' | 'medium' | 'strong';
  disableWallpaper?: boolean;
}

/**
 * Appearance-driven background:
 * - Business Mode (shellMode === 'business') or disableWallpaper: strictly Pure AMOLED #000000 / Pure White #FFFFFF
 * - Traveler Mode: 'color' solid bg, or user-selected 'image'/'video' wallpaper with contrast scrim
 */
export function GlobalBackground({
  children,
  disableWallpaper = false,
}: GlobalBackgroundProps) {
  const theme = useTheme();
  const shellMode = useShellMode();
  const isPureBusinessSurface = disableWallpaper || shellMode === 'business';
  const backgroundType = useThemeStore(s => s.backgroundType);
  const customBackgroundColor = useThemeStore(s => s.backgroundColor);
  const backgroundImage = useThemeStore(s => s.backgroundImage);
  const backgroundVideo = useThemeStore(s => s.backgroundVideo);
  const backgroundBlur = useThemeStore(s => s.backgroundBlur);
  const backgroundImagePosition = useThemeStore(s => s.backgroundImagePosition);
  const patternEnabled = useThemeStore(
    s => s.backgroundPattern?.enabled ?? false,
  );

  const resolvedImageUri = useMemo(() => {
    if (
      isPureBusinessSurface ||
      backgroundType !== 'image' ||
      !backgroundImage
    ) {
      return null;
    }
    return imageMap[backgroundImage] || backgroundImage;
  }, [isPureBusinessSurface, backgroundType, backgroundImage]);

  const resolvedVideoUri = useMemo(() => {
    if (
      isPureBusinessSurface ||
      backgroundType !== 'video' ||
      !backgroundVideo
    ) {
      return null;
    }
    return videoMap[backgroundVideo] || backgroundVideo;
  }, [isPureBusinessSurface, backgroundType, backgroundVideo]);

  const videoPlayer = useVideoPlayer(resolvedVideoUri, player => {
    player.loop = true;
    player.muted = true;
    player.play();
  });

  if (isPureBusinessSurface) {
    return (
      <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
        {children}
      </View>
    );
  }

  const solidBg =
    backgroundType === 'color' && customBackgroundColor
      ? customBackgroundColor
      : theme.colors.background;

  const scrimColor = theme.isDark
    ? 'rgba(0, 0, 0, 0.52)'
    : 'rgba(255, 255, 255, 0.55)';

  if (backgroundType === 'image' && resolvedImageUri) {
    const blurRadius = Math.max(
      0,
      Math.round(((backgroundBlur ?? 30) / 100) * 24),
    );
    const scale = backgroundImagePosition?.scale ?? 1;
    const translateX = backgroundImagePosition?.x ?? 0;
    const translateY = backgroundImagePosition?.y ?? 0;

    return (
      <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
        <ImageBackground
          source={{ uri: resolvedImageUri }}
          resizeMode="cover"
          blurRadius={blurRadius}
          style={[
            StyleSheet.absoluteFill,
            { transform: [{ scale }, { translateX }, { translateY }] },
          ]}
        />
        <View
          style={[StyleSheet.absoluteFill, { backgroundColor: scrimColor }]}
        />
        {children}
      </View>
    );
  }

  if (backgroundType === 'video' && resolvedVideoUri) {
    return (
      <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
        <VideoView
          player={videoPlayer}
          contentFit="cover"
          nativeControls={false}
          style={StyleSheet.absoluteFill}
        />
        <View
          style={[StyleSheet.absoluteFill, { backgroundColor: scrimColor }]}
        />
        {children}
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: solidBg }]}>
      {patternEnabled ? <GeometricOrbitOverlay isDark={theme.isDark} /> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

export default GlobalBackground;
