import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { radius, shadow } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';

export function TripWrappedShowcase() {
  const { isDesktop, isTablet, isWide } = useResponsive();
  const isRowLayout = isDesktop || isTablet || isWide;

  return (
    <View style={styles.sectionOuter}>
      {/* Ambient Celestial Glows */}
      <View style={styles.ambientGlowTop} />
      <View style={styles.ambientGlowBottom} />

      <View style={styles.sectionInner}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.eyebrowPill}>
            <Text style={styles.eyebrow}>TRIP WRAPPED & STORIES</Text>
          </View>
          <Text
            style={[
              styles.headline,
              isDesktop ? styles.headlineDesktop : styles.headlineMobile,
            ]}
          >
            The vacation ends.{'\n'}
            <Text style={styles.headlineAccent}>
              The memories & stats stay forever.
            </Text>
          </Text>
          <Text style={styles.subheadline}>
            Relive your journey with an interactive Spotify-Wrapped style recap.
            Celebrate crew superlatives, total kilometers explored, and
            collectible travel trophies.
          </Text>
        </View>

        {/* 3 Story Cards Composition */}
        <View
          style={[styles.storiesRow, isRowLayout && styles.storiesRowDesktop]}
        >
          {/* Card 1: Journey Stats */}
          <View
            style={[
              styles.storyCard,
              {
                backgroundColor: '#13192F',
                borderColor: 'rgba(56, 189, 248, 0.25)',
              },
            ]}
          >
            <View style={styles.cardHeaderRow}>
              <Text style={styles.storyCardTag}>JOURNEY STATS</Text>
              <Text style={styles.cardHeaderEmoji}>🗺️</Text>
            </View>
            <Text style={styles.storyCardHero}>4,280 km</Text>
            <Text style={styles.storyCardSub}>
              Across 3 Countries & 8 Cities
            </Text>
            <View style={styles.miniStatsRow}>
              <View style={styles.miniStat}>
                <Text style={styles.miniStatVal}>14</Text>
                <Text style={styles.miniStatLbl}>Stops</Text>
              </View>
              <View style={styles.miniStat}>
                <Text style={styles.miniStatVal}>42</Text>
                <Text style={styles.miniStatLbl}>Expenses</Text>
              </View>
              <View style={styles.miniStat}>
                <Text style={[styles.miniStatVal, { color: '#34D399' }]}>
                  100%
                </Text>
                <Text style={styles.miniStatLbl}>Settled</Text>
              </View>
            </View>
          </View>

          {/* Card 2: Crew Superlatives */}
          <View
            style={[
              styles.storyCard,
              {
                backgroundColor: '#0B261D',
                borderColor: 'rgba(52, 211, 153, 0.25)',
              },
            ]}
          >
            <View style={styles.cardHeaderRow}>
              <Text style={styles.storyCardTag}>CREW SUPERLATIVES</Text>
              <Text style={styles.cardHeaderEmoji}>🏆</Text>
            </View>
            <View style={styles.superlativeItem}>
              <Text style={{ fontSize: 22 }}>👑</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.superlativeTitle}>The Bank</Text>
                <Text style={styles.superlativeName}>
                  Rahul · Paid 68% upfront
                </Text>
              </View>
            </View>
            <View style={styles.superlativeItem}>
              <Text style={{ fontSize: 22 }}>⚡</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.superlativeTitle}>Speed Settler</Text>
                <Text style={styles.superlativeName}>
                  Sarah · Settled in 4 minutes
                </Text>
              </View>
            </View>
          </View>

          {/* Card 3: Collectible Badges */}
          <View
            style={[
              styles.storyCard,
              {
                backgroundColor: '#2B1A0A',
                borderColor: 'rgba(251, 191, 36, 0.25)',
              },
            ]}
          >
            <View style={styles.cardHeaderRow}>
              <Text style={styles.storyCardTag}>UNLOCKED ACHIEVEMENTS</Text>
              <Text style={styles.cardHeaderEmoji}>🎖️</Text>
            </View>
            <View style={styles.badgesCluster}>
              <View style={styles.badgePill}>
                <Text style={styles.badgeEmoji}>🥐</Text>
                <View>
                  <Text style={styles.badgeName}>Croissant Aficionado</Text>
                  <Text style={styles.badgeSub}>12 bakery stops in Paris</Text>
                </View>
              </View>
              <View style={styles.badgePill}>
                <Text style={styles.badgeEmoji}>🚲</Text>
                <View>
                  <Text style={styles.badgeName}>Canal Navigator</Text>
                  <Text style={styles.badgeSub}>
                    Rode 34 km through Jordaan
                  </Text>
                </View>
              </View>
              <View style={styles.badgePill}>
                <Text style={styles.badgeEmoji}>🧭</Text>
                <View>
                  <Text style={styles.badgeName}>Master Explorer</Text>
                  <Text style={styles.badgeSub}>100% itinerary completed</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionOuter: {
    width: '100%',
    backgroundColor: '#070C18',
    paddingVertical: 96,
    position: 'relative',
    overflow: 'hidden',
  },
  ambientGlowTop: {
    position: 'absolute',
    width: 420,
    height: 420,
    borderRadius: 210,
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
    top: -80,
    left: '20%',
  },
  ambientGlowBottom: {
    position: 'absolute',
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: 'rgba(168, 85, 247, 0.07)',
    bottom: -60,
    right: '15%',
  },
  sectionInner: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 24,
    alignItems: 'center',
    zIndex: 5,
  },
  header: {
    alignItems: 'center',
    textAlign: 'center',
    maxWidth: 760,
    marginBottom: 48,
  },
  eyebrowPill: {
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.pill,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '800',
    color: '#38BDF8',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  headline: {
    color: '#FFFFFF',
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -1,
  },
  headlineDesktop: {
    fontSize: 44,
    lineHeight: 52,
  },
  headlineMobile: {
    fontSize: 32,
    lineHeight: 38,
  },
  headlineAccent: {
    color: '#38BDF8',
  },
  subheadline: {
    fontSize: 16,
    lineHeight: 26,
    color: '#94A3B8',
    marginTop: 16,
    textAlign: 'center',
    maxWidth: 620,
  },

  storiesRow: {
    width: '100%',
    flexDirection: 'column',
    gap: 24,
  },
  storiesRowDesktop: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  storyCard: {
    flex: 1,
    borderRadius: 24,
    padding: 30,
    borderWidth: 1.5,
    justifyContent: 'space-between',
    minHeight: 280,
    ...shadow.xl,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  storyCardTag: {
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.65)',
    letterSpacing: 1,
  },
  cardHeaderEmoji: {
    fontSize: 16,
  },
  storyCardHero: {
    fontSize: 38,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  storyCardSub: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 4,
  },
  miniStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.12)',
  },
  miniStat: {
    alignItems: 'center',
  },
  miniStatVal: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  miniStatLbl: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: 2,
  },

  superlativeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    padding: 14,
    borderRadius: 14,
    marginVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  superlativeTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  superlativeName: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },

  badgesCluster: {
    gap: 10,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  badgeEmoji: {
    fontSize: 18,
  },
  badgeName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  badgeSub: {
    fontSize: 10.5,
    color: 'rgba(255, 255, 255, 0.65)',
    marginTop: 1,
  },
});
