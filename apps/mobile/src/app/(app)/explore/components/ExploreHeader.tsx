import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import AppIcon from '../../../../components/common/AppIcon';
import { RegionSwitcherButton } from '../../../../components/local/RegionSwitcherModal';
import { haptics } from '../../../../utils/haptics';

interface ExploreHeaderProps {
  activeMode: 'nearby' | 'destination';
  onSelectMode: (mode: 'nearby' | 'destination') => void;
  isLiveGPS: boolean;
  onRefreshGPS: () => void;
  isLocating: boolean;
}

export function ExploreHeader({
  activeMode,
  onSelectMode,
  isLiveGPS,
  onRefreshGPS,
  isLocating,
}: ExploreHeaderProps) {
  const theme = useTheme();

  return (
    <View style={styles.headerContainer}>
      {/* Top Nav Row */}
      <View style={styles.topNavRow}>
        <View style={styles.titleCol}>
          <Text
            style={[
              styles.kicker,
              { color: theme.colors.primary, fontWeight: '800' },
            ]}
          >
            DISCOVER · SANCTUARIES
          </Text>
          <Text
            style={[
              styles.headline,
              {
                color: theme.isDark ? '#F8FAFC' : '#0F172A',
                fontWeight: '800',
              },
            ]}
          >
            Find your quiet path.
          </Text>
          <Text
            style={[
              styles.subtitle,
              { color: theme.isDark ? '#94A3B8' : '#64748B' },
            ]}
          >
            Curated stays, boutique retreats, and authentic rentals.
          </Text>
        </View>

        {/* Quick Nav Actions */}
        <View style={styles.actionsRow}>
          <RegionSwitcherButton compact />
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              haptics.light();
              router.push('/(app)/bookings' as any);
            }}
            style={[
              styles.iconBtn,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.borderLight,
              },
            ]}
            accessibilityLabel="My Reservations"
          >
            <AppIcon
              name="calendar"
              size={18}
              color={theme.colors.textPrimary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              haptics.light();
              router.push('/(app)/explore/compare' as any);
            }}
            style={[
              styles.iconBtn,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.borderLight,
              },
            ]}
            accessibilityLabel="Compare Spots"
          >
            <AppIcon
              name="columns"
              size={18}
              color={theme.colors.textPrimary}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Mode Switcher (Near Me vs Top Destinations) */}
      <View
        style={[
          styles.segmentedBar,
          {
            backgroundColor: theme.isDark
              ? 'rgba(255,255,255,0.06)'
              : 'rgba(0,0,0,0.04)',
            borderColor: theme.colors.borderLight,
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            haptics.selection();
            onSelectMode('nearby');
          }}
          style={[
            styles.segmentTab,
            activeMode === 'nearby' && [
              styles.segmentTabActive,
              {
                backgroundColor: theme.colors.primary,
                shadowColor: theme.colors.primary,
              },
            ],
          ]}
        >
          <AppIcon
            name="navigation"
            size={13}
            color={
              activeMode === 'nearby'
                ? '#FFFFFF'
                : theme.isDark
                  ? '#94A3B8'
                  : '#64748B'
            }
            style={{ marginRight: 6 }}
          />
          <Text
            style={{
              color:
                activeMode === 'nearby'
                  ? '#FFFFFF'
                  : theme.isDark
                    ? '#94A3B8'
                    : '#64748B',
              fontSize: 12,
              fontWeight: '700',
            }}
          >
            Near Me (GPS)
          </Text>
          {isLiveGPS && activeMode === 'nearby' && (
            <View style={styles.liveDot} />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            haptics.selection();
            onSelectMode('destination');
          }}
          style={[
            styles.segmentTab,
            activeMode === 'destination' && [
              styles.segmentTabActive,
              {
                backgroundColor: theme.colors.primary,
                shadowColor: theme.colors.primary,
              },
            ],
          ]}
        >
          <AppIcon
            name="map-pin"
            size={13}
            color={
              activeMode === 'destination'
                ? '#FFFFFF'
                : theme.isDark
                  ? '#94A3B8'
                  : '#64748B'
            }
            style={{ marginRight: 6 }}
          />
          <Text
            style={{
              color:
                activeMode === 'destination'
                  ? '#FFFFFF'
                  : theme.isDark
                    ? '#94A3B8'
                    : '#64748B',
              fontSize: 12,
              fontWeight: '700',
            }}
          >
            Top Destinations
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
  },
  topNavRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleCol: {
    flex: 1,
    paddingRight: 12,
  },
  kicker: {
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  headline: {
    fontSize: 22,
    letterSpacing: -0.4,
    lineHeight: 28,
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 4,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentedBar: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 3,
    borderWidth: 1,
  },
  segmentTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 13,
  },
  segmentTabActive: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginLeft: 6,
  },
});
