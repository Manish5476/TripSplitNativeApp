// src/components/trips/GroupMatchDeck.tsx
import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  Platform,
  Modal,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../providers/ThemeProvider';
import AppIcon from '../common/AppIcon';
import { Card } from '../ui/Card';
import { Typography } from '../ui/Typography';
import { Badge } from '../ui/Badge';
import { haptics } from '../../utils/haptics';
import { formatAmount } from '../../utils/formatters';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.32;
const CARD_WIDTH = Math.min(SCREEN_WIDTH - 32, 420);
const CARD_HEIGHT = Math.min(SCREEN_HEIGHT * 0.52, 440);

const SPRING_CONFIG = {
  damping: 20,
  stiffness: 220,
  mass: 0.8,
};

const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  stay: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1000&auto=format&fit=crop&q=80',
  hotel:
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1000&auto=format&fit=crop&q=80',
  resort:
    'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1000&auto=format&fit=crop&q=80',
  homestay:
    'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1000&auto=format&fit=crop&q=80',
  dining:
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&auto=format&fit=crop&q=80',
  restaurant:
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1000&auto=format&fit=crop&q=80',
  cafe: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1000&auto=format&fit=crop&q=80',
  rental:
    'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1000&auto=format&fit=crop&q=80',
  bike: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=1000&auto=format&fit=crop&q=80',
  activity:
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&auto=format&fit=crop&q=80',
  trek: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1000&auto=format&fit=crop&q=80',
};

const CATEGORY_EMOJIS: Record<string, string> = {
  stay: '🏨',
  hotel: '🏨',
  resort: '🌴',
  homestay: '🏡',
  dining: '🍽️',
  restaurant: '🍽️',
  cafe: '☕',
  rental: '🛵',
  bike: '🛵',
  activity: '🏄',
  trek: '🏔️',
};

export interface GroupMatchBusiness {
  _id: string;
  businessName: string;
  category: string;
  description?: string;
  rating?: number;
  reviewCount?: number;
  priceMinor?: number;
  currency?: string;
  media?: Array<{ url: string; mediaType?: string; moderationStatus?: string }>;
  location?: { address?: string; city?: string; country?: string };
  distanceKm?: number;
  verified?: boolean;
  amenities?: string[];
  tags?: string[];
}

export interface GroupMatchDeckProps {
  businesses: GroupMatchBusiness[];
  tripMemberCount?: number;
  memberNames?: string[];
  onSelectBusiness?: (business: GroupMatchBusiness) => void;
  onReserve?: (business: GroupMatchBusiness) => void;
  onMatchesCountChange?: (count: number) => void;
}

export function GroupMatchDeck({
  businesses,
  tripMemberCount = 4,
  memberNames = ['Alex', 'Priya', 'Rahul'],
  onSelectBusiness,
  onReserve,
  onMatchesCountChange,
}: GroupMatchDeckProps) {
  const theme = useTheme();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [matchedBusinesses, setMatchedBusinesses] = useState<
    GroupMatchBusiness[]
  >([]);
  const [activeMatch, setActiveMatch] = useState<GroupMatchBusiness | null>(
    null,
  );

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const currentBiz = businesses[currentIndex] || null;
  const nextBiz = businesses[currentIndex + 1] || null;
  const thirdBiz = businesses[currentIndex + 2] || null;

  const handleSwipeComplete = useCallback(
    (direction: 'left' | 'right') => {
      if (!currentBiz) return;

      setHistory(prev => [...prev, currentIndex]);

      if (direction === 'right') {
        haptics.success();
        // Simulate a group match probability (e.g. 50% chance of triggering group consensus celebration)
        const isGroupMatch = currentIndex % 2 === 0 || businesses.length <= 3;
        const updated = [...matchedBusinesses, currentBiz];
        setMatchedBusinesses(updated);
        onMatchesCountChange?.(updated.length);

        if (isGroupMatch) {
          setActiveMatch(currentBiz);
        }
      } else {
        haptics.light();
      }

      setCurrentIndex(prev => prev + 1);
      translateX.value = 0;
      translateY.value = 0;
    },
    [
      currentBiz,
      currentIndex,
      matchedBusinesses,
      businesses.length,
      onMatchesCountChange,
      translateX,
      translateY,
    ],
  );

  const swipeLeft = useCallback(() => {
    'worklet';
    translateX.value = withTiming(
      -SCREEN_WIDTH * 1.4,
      { duration: 250 },
      () => {
        runOnJS(handleSwipeComplete)('left');
      },
    );
  }, [handleSwipeComplete, translateX]);

  const swipeRight = useCallback(() => {
    'worklet';
    translateX.value = withTiming(SCREEN_WIDTH * 1.4, { duration: 250 }, () => {
      runOnJS(handleSwipeComplete)('right');
    });
  }, [handleSwipeComplete, translateX]);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    haptics.selection();
    const prevIdx = history[history.length - 1];
    setHistory(prev => prev.slice(0, -1));
    setCurrentIndex(prevIdx);
    translateX.value = 0;
    translateY.value = 0;
  }, [history, translateX, translateY]);

  // Gesture handling for the top card (permits effortless vertical page scroll)
  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-15, 15])
        .failOffsetY([-12, 12])
        .onUpdate(event => {
          'worklet';
          translateX.value = event.translationX;
          translateY.value = event.translationY * 0.35;
        })
        .onEnd(event => {
          'worklet';
          const vx = event.velocityX;
          const tx = translateX.value;

          if (tx > SWIPE_THRESHOLD || vx > 800) {
            translateX.value = withTiming(
              SCREEN_WIDTH * 1.4,
              { duration: 250 },
              () => {
                runOnJS(handleSwipeComplete)('right');
              },
            );
          } else if (tx < -SWIPE_THRESHOLD || vx < -800) {
            translateX.value = withTiming(
              -SCREEN_WIDTH * 1.4,
              { duration: 250 },
              () => {
                runOnJS(handleSwipeComplete)('left');
              },
            );
          } else {
            translateX.value = withSpring(0, SPRING_CONFIG);
            translateY.value = withSpring(0, SPRING_CONFIG);
          }
        }),
    [handleSwipeComplete, translateX, translateY],
  );

  // Animated styles for Top Card
  const topCardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
      [-14, 0, 14],
    );
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  // Animated styles for Next Card in stack
  const nextCardStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      Math.abs(translateX.value),
      [0, SWIPE_THRESHOLD],
      [0.93, 1.0],
    );
    const ty = interpolate(
      Math.abs(translateX.value),
      [0, SWIPE_THRESHOLD],
      [16, 0],
    );
    const opacity = interpolate(
      Math.abs(translateX.value),
      [0, SWIPE_THRESHOLD],
      [0.85, 1.0],
    );
    return {
      transform: [{ scale }, { translateY: ty }],
      opacity,
    };
  });

  // "LIKE" stamp indicator style
  const likeStampStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [15, SWIPE_THRESHOLD * 0.7],
      [0, 1],
    );
    const scale = interpolate(
      translateX.value,
      [15, SWIPE_THRESHOLD * 0.7],
      [0.75, 1.05],
    );
    return {
      opacity,
      transform: [{ scale }, { rotate: '-12deg' }],
    };
  });

  // "NOPE" stamp indicator style
  const nopeStampStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [-SWIPE_THRESHOLD * 0.7, -15],
      [1, 0],
    );
    const scale = interpolate(
      translateX.value,
      [-SWIPE_THRESHOLD * 0.7, -15],
      [1.05, 0.75],
    );
    return {
      opacity,
      transform: [{ scale }, { rotate: '12deg' }],
    };
  });

  const getBusinessImage = (biz: GroupMatchBusiness | null) => {
    if (!biz) return CATEGORY_FALLBACK_IMAGES.stay;
    const coverMedia = biz.media?.find(
      m => m.mediaType === 'cover' || m.moderationStatus === 'APPROVED',
    );
    if (coverMedia?.url) return coverMedia.url;
    if (biz.media?.[0]?.url) return biz.media[0].url;

    const catKey = (biz.category || '').toLowerCase();
    for (const [k, url] of Object.entries(CATEGORY_FALLBACK_IMAGES)) {
      if (catKey.includes(k)) return url;
    }
    return CATEGORY_FALLBACK_IMAGES.stay;
  };

  const getEmoji = (category: string) => {
    const catKey = (category || '').toLowerCase();
    for (const [k, em] of Object.entries(CATEGORY_EMOJIS)) {
      if (catKey.includes(k)) return em;
    }
    return '📍';
  };

  // Empty deck state
  if (!currentBiz) {
    return (
      <View style={styles.emptyContainer}>
        <Card variant="outlined" padding={20} style={styles.emptyCard}>
          <View style={styles.emptyIconWrap}>
            <Text style={{ fontSize: 44 }}>🌴</Text>
          </View>
          <Typography variant="h3" weight="bold" style={styles.emptyTitle}>
            You're All Caught Up!
          </Typography>
          <Typography variant="body" style={styles.emptySubtitle}>
            You've explored all spots around this stop.
          </Typography>

          {matchedBusinesses.length > 0 && (
            <View style={styles.matchPillContainer}>
              <View
                style={[
                  styles.matchPill,
                  { backgroundColor: theme.colors.positive },
                ]}
              >
                <Text style={{ fontSize: 16 }}>🎉</Text>
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{ color: theme.colors.accentOn, marginLeft: 6 }}
                >
                  {matchedBusinesses.length} Group Match
                  {matchedBusinesses.length !== 1 ? 'es' : ''} Saved
                </Typography>
              </View>
            </View>
          )}

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              haptics.selection();
              setCurrentIndex(0);
              setHistory([]);
            }}
            style={[styles.resetBtn, { backgroundColor: theme.colors.accent }]}
          >
            <AppIcon
              name="rotate-ccw"
              size={16}
              color={theme.colors.accentOn}
            />
            <Typography
              variant="body"
              weight="bold"
              style={{ color: theme.colors.accentOn, marginLeft: 8 }}
            >
              Explore Deck Again
            </Typography>
          </TouchableOpacity>
        </Card>
      </View>
    );
  }

  // Calculate split math
  const totalAmount = currentBiz.priceMinor
    ? currentBiz.priceMinor / 100
    : 2400;
  const splitPerPerson = Math.round(totalAmount / Math.max(1, tripMemberCount));
  const currency = currentBiz.currency || 'INR';

  return (
    <View style={styles.container}>
      {/* Header Deck Stats */}
      <View style={styles.deckStatsRow}>
        <View style={styles.progressPill}>
          <Typography
            variant="caption"
            weight="bold"
            style={{ color: theme.colors.textSecondary }}
          >
            {currentIndex + 1} of {businesses.length}
          </Typography>
        </View>

        {matchedBusinesses.length > 0 && (
          <View
            style={[
              styles.savedMatchesPill,
              { backgroundColor: theme.colors.successBg },
            ]}
          >
            <Text style={{ fontSize: 12 }}>❤️</Text>
            <Typography
              variant="caption"
              weight="bold"
              style={{ color: theme.colors.success, marginLeft: 4 }}
            >
              {matchedBusinesses.length} Saved
            </Typography>
          </View>
        )}
      </View>

      {/* Card Deck Area */}
      <View style={styles.deckArea}>
        {/* Third Card Placeholder (Visual Depth) */}
        {thirdBiz && (
          <View
            style={[
              styles.cardWrapper,
              styles.thirdCardWrapper,
              { backgroundColor: theme.colors.card },
            ]}
          />
        )}

        {/* Second Card (Background) */}
        {nextBiz && (
          <Animated.View
            style={[
              styles.cardWrapper,
              nextCardStyle,
              { backgroundColor: theme.colors.card },
            ]}
          >
            <Image
              source={{ uri: getBusinessImage(nextBiz) }}
              style={styles.cardImage}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0.92)']}
              style={styles.gradientScrim}
            />
            <View style={styles.cardBottomContent}>
              <Typography
                variant="h3"
                weight="bold"
                style={{ color: '#fff' }}
                numberOfLines={1}
              >
                {nextBiz.businessName}
              </Typography>
            </View>
          </Animated.View>
        )}

        {/* Top Active Card (Swipable) */}
        <GestureDetector gesture={panGesture}>
          <Animated.View
            style={[
              styles.cardWrapper,
              topCardStyle,
              { backgroundColor: theme.colors.card },
            ]}
          >
            <Image
              source={{ uri: getBusinessImage(currentBiz) }}
              style={styles.cardImage}
              resizeMode="cover"
            />

            {/* Gradient Scrim */}
            <LinearGradient
              colors={[
                'rgba(0,0,0,0.22)',
                'transparent',
                'rgba(0,0,0,0.6)',
                'rgba(0,0,0,0.94)',
              ]}
              locations={[0, 0.25, 0.65, 1]}
              style={styles.gradientScrim}
            />

            {/* Floating Category & Verified Badges */}
            <View style={styles.cardTopRow}>
              <View style={styles.categoryPill}>
                <Text style={{ fontSize: 13, marginRight: 4 }}>
                  {getEmoji(currentBiz.category)}
                </Text>
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{ color: '#fff', textTransform: 'capitalize' }}
                >
                  {currentBiz.category || 'Spot'}
                </Typography>
              </View>

              <View style={styles.verifiedPill}>
                <AppIcon name="check-circle" size={13} color="#10B981" />
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{ color: '#10B981', marginLeft: 4 }}
                >
                  Verified Host
                </Typography>
              </View>
            </View>

            {/* Swipe Action Stamps */}
            <Animated.View
              style={[styles.stampBox, styles.likeStamp, likeStampStyle]}
            >
              <Typography variant="h2" weight="bold" style={styles.likeText}>
                MATCH ❤️
              </Typography>
            </Animated.View>

            <Animated.View
              style={[styles.stampBox, styles.nopeStamp, nopeStampStyle]}
            >
              <Typography variant="h2" weight="bold" style={styles.nopeText}>
                PASS ✕
              </Typography>
            </Animated.View>

            {/* Bottom Card Content */}
            <View style={styles.cardBottomContent}>
              {/* Rating and Distance */}
              <View style={styles.metaRow}>
                {currentBiz.rating !== undefined && (
                  <View style={styles.ratingBadge}>
                    <Text style={{ fontSize: 13, color: '#F59E0B' }}>★</Text>
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={{ color: '#fff', marginLeft: 3 }}
                    >
                      {currentBiz.rating.toFixed(1)}
                    </Typography>
                    {currentBiz.reviewCount ? (
                      <Typography
                        variant="caption"
                        style={{ color: '#94A3B8', marginLeft: 2 }}
                      >
                        ({currentBiz.reviewCount})
                      </Typography>
                    ) : null}
                  </View>
                )}

                {currentBiz.distanceKm !== undefined && (
                  <View style={styles.distanceBadge}>
                    <AppIcon name="map-pin" size={11} color="#38BDF8" />
                    <Typography
                      variant="caption"
                      style={{ color: '#38BDF8', marginLeft: 3 }}
                    >
                      {currentBiz.distanceKm.toFixed(1)} km away
                    </Typography>
                  </View>
                )}
              </View>

              {/* Business Name */}
              <Typography
                variant="h2"
                weight="bold"
                style={styles.venueName}
                numberOfLines={1}
              >
                {currentBiz.businessName}
              </Typography>

              {/* Address / Location */}
              {currentBiz.location?.city ? (
                <Typography
                  variant="caption"
                  style={styles.locationText}
                  numberOfLines={1}
                >
                  📍 {currentBiz.location.address || currentBiz.location.city}
                </Typography>
              ) : null}

              {/* Group Split Feature Box */}
              <View style={styles.splitBox}>
                <View style={styles.splitLeft}>
                  <Typography variant="caption" style={{ color: '#94A3B8' }}>
                    Total Rate
                  </Typography>
                  <Typography
                    variant="body"
                    weight="bold"
                    style={{ color: '#fff' }}
                  >
                    {formatAmount(totalAmount, currency)}
                  </Typography>
                </View>

                <View style={styles.splitDivider} />

                <View style={styles.splitRight}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ fontSize: 12 }}>✨</Text>
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={{ color: '#34D399', marginLeft: 4 }}
                    >
                      Group Split ({tripMemberCount} people)
                    </Typography>
                  </View>
                  <Typography
                    variant="h3"
                    weight="bold"
                    style={{ color: '#34D399' }}
                  >
                    {formatAmount(splitPerPerson, currency)}{' '}
                    <Typography variant="caption" style={{ color: '#A7F3D0' }}>
                      / person
                    </Typography>
                  </Typography>
                </View>
              </View>
            </View>
          </Animated.View>
        </GestureDetector>
      </View>

      {/* Floating Action Controls */}
      <View style={styles.actionDock}>
        {/* Undo Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleUndo}
          disabled={history.length === 0}
          style={[
            styles.dockBtn,
            styles.undoBtn,
            history.length === 0 && { opacity: 0.35 },
          ]}
        >
          <AppIcon name="rotate-ccw" size={18} color="#94A3B8" />
        </TouchableOpacity>

        {/* Pass Button (Red) */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => runOnJS(swipeLeft)()}
          style={[styles.dockBtn, styles.passBtn]}
        >
          <AppIcon name="x" size={26} color="#EF4444" />
        </TouchableOpacity>

        {/* Details Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onSelectBusiness?.(currentBiz)}
          style={[styles.dockBtn, styles.infoBtn]}
        >
          <AppIcon name="info" size={20} color="#38BDF8" />
        </TouchableOpacity>

        {/* Love / Match Button (Emerald) */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => runOnJS(swipeRight)()}
          style={[styles.dockBtn, styles.loveBtn]}
        >
          <AppIcon name="heart" size={26} color="#10B981" />
        </TouchableOpacity>
      </View>

      {/* GROUP MATCH CELEBRATION MODAL */}
      <Modal visible={!!activeMatch} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <Card variant="outlined" padding={0} style={styles.matchModalCard}>
            <View
              style={[
                styles.matchModalContent,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              {/* Confetti & Sparkles Header */}
              <View style={styles.matchSparkleWrap}>
                <Text style={{ fontSize: 48 }}>🎉</Text>
              </View>

              <Typography
                variant="h2"
                weight="bold"
                style={[
                  styles.matchHeaderTitle,
                  { color: theme.colors.textPrimary },
                ]}
              >
                IT'S A GROUP MATCH!
              </Typography>
              <Typography
                variant="body"
                style={[
                  styles.matchHeaderSubtitle,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {memberNames.slice(0, 2).join(' & ')} also voted for this spot!
              </Typography>

              {/* Matched Venue Preview Card */}
              {activeMatch && (
                <View
                  style={[
                    styles.matchedVenueBox,
                    {
                      backgroundColor: theme.colors.surfaceElevated,
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <Image
                    source={{ uri: getBusinessImage(activeMatch) }}
                    style={styles.matchedVenueImg}
                    resizeMode="cover"
                  />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Badge label={activeMatch.category} variant="accent" />
                    <Typography
                      variant="body"
                      weight="bold"
                      style={{ color: theme.colors.textPrimary, marginTop: 4 }}
                      numberOfLines={1}
                    >
                      {activeMatch.businessName}
                    </Typography>
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={{ color: theme.colors.positive, marginTop: 2 }}
                    >
                      {formatAmount(splitPerPerson, currency)} / person
                    </Typography>
                  </View>
                </View>
              )}

              {/* Action Buttons */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  haptics.success();
                  const target = activeMatch;
                  setActiveMatch(null);
                  if (target) onReserve?.(target);
                }}
                style={[
                  styles.reserveMatchBtn,
                  { backgroundColor: theme.colors.accent },
                ]}
              >
                <AppIcon
                  name="calendar-check"
                  size={18}
                  color={theme.colors.accentOn}
                />
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: theme.colors.accentOn, marginLeft: 8 }}
                >
                  Reserve & Split with Group
                </Typography>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  haptics.selection();
                  setActiveMatch(null);
                }}
                style={styles.keepSwipingBtn}
              >
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{ color: theme.colors.textSecondary }}
                >
                  Keep Swiping Deck
                </Typography>
              </TouchableOpacity>
            </View>
          </Card>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 8,
  },
  deckStatsRow: {
    width: CARD_WIDTH,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: 'rgba(148, 163, 184, 0.12)',
  },
  savedMatchesPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  deckArea: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardWrapper: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 26,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 8,
  },
  thirdCardWrapper: {
    transform: [{ scale: 0.88 }, { translateY: 28 }],
    opacity: 0.45,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  gradientScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  cardTopRow: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  stampBox: {
    position: 'absolute',
    top: 80,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 3,
    zIndex: 20,
  },
  likeStamp: {
    left: 24,
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
  },
  likeText: {
    color: '#10B981',
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  nopeStamp: {
    right: 24,
    borderColor: '#EF4444',
    backgroundColor: 'rgba(239, 68, 68, 0.18)',
  },
  nopeText: {
    color: '#EF4444',
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  cardBottomContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
  },
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: 'rgba(56, 189, 248, 0.18)',
  },
  venueName: {
    color: '#FFFFFF',
    fontSize: 24,
    marginBottom: 4,
  },
  locationText: {
    color: '#CBD5E1',
    marginBottom: 12,
  },
  splitBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    borderRadius: 16,
    padding: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  splitLeft: {
    paddingRight: 14,
  },
  splitDivider: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    marginRight: 14,
  },
  splitRight: {
    flex: 1,
  },
  actionDock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginTop: 20,
  },
  dockBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  undoBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
  },
  passBtn: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(239, 68, 68, 0.35)',
  },
  infoBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
  },
  loveBtn: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1.5,
    borderColor: 'rgba(16, 185, 129, 0.45)',
  },
  emptyContainer: {
    width: CARD_WIDTH,
    paddingVertical: 32,
    alignItems: 'center',
  },
  emptyCard: {
    width: '100%',
    alignItems: 'center',
    borderRadius: 24,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtitle: {
    textAlign: 'center',
    color: '#94A3B8',
    marginBottom: 20,
  },
  matchPillContainer: {
    marginBottom: 20,
  },
  matchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  matchModalCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 28,
    overflow: 'hidden',
  },
  matchModalContent: {
    padding: 24,
    alignItems: 'center',
  },
  matchSparkleWrap: {
    marginBottom: 12,
  },
  matchHeaderTitle: {
    color: '#FFFFFF',
    letterSpacing: 1.2,
    textAlign: 'center',
    marginBottom: 6,
  },
  matchHeaderSubtitle: {
    color: '#A7F3D0',
    textAlign: 'center',
    fontSize: 14,
    marginBottom: 20,
  },
  matchedVenueBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    borderRadius: 16,
    padding: 12,
    width: '100%',
    marginBottom: 20,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  matchedVenueImg: {
    width: 60,
    height: 60,
    borderRadius: 12,
  },
  reserveMatchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#34D399',
    width: '100%',
    paddingVertical: 14,
    borderRadius: 16,
    marginBottom: 12,
  },
  keepSwipingBtn: {
    paddingVertical: 8,
  },
});
