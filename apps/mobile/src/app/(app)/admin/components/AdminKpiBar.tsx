import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import { GlassCard } from '../../../../components/ui/GlassCard';
import AppIcon from '../../../../components/common/AppIcon';
import type { AdminTab } from './AdminTabBar';

interface AdminKpiBarProps {
  pendingCount: number;
  mediaCount: number;
  verifiedCount: number;
  vendorCount: number;
  activeTab: AdminTab;
  bizFilter: 'ALL' | 'PENDING' | 'VERIFIED' | 'REJECTED';
  onSelectPending: () => void;
  onSelectMedia: () => void;
  onSelectVerified: () => void;
  onSelectVendors: () => void;
}

interface KpiItemConfig {
  key: string;
  label: string;
  count: number;
  icon: string;
  isActive: boolean;
  hasAlert: boolean;
  accentColor: string;
  accentSoftBg: string;
  accentBorder: string;
  onPress: () => void;
}

export function AdminKpiBar({
  pendingCount,
  mediaCount,
  verifiedCount,
  vendorCount,
  activeTab,
  bizFilter,
  onSelectPending,
  onSelectMedia,
  onSelectVerified,
  onSelectVendors,
}: AdminKpiBarProps) {
  useTheme();

  const pulseAnim = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    if (pendingCount === 0 && mediaCount === 0) return;

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.35,
          duration: 900,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pendingCount, mediaCount, pulseAnim]);

  const kpiItems: KpiItemConfig[] = [
    {
      key: 'PENDING',
      label: 'Pending Audit',
      count: pendingCount,
      icon: 'clock',
      isActive: activeTab === 'VERIFY' && bizFilter === 'PENDING',
      hasAlert: pendingCount > 0,
      accentColor: '#F59E0B',
      accentSoftBg: 'rgba(245, 158, 11, 0.14)',
      accentBorder: 'rgba(245, 158, 11, 0.42)',
      onPress: onSelectPending,
    },
    {
      key: 'MEDIA',
      label: 'Media Queue',
      count: mediaCount,
      icon: 'image',
      isActive: activeTab === 'MEDIA',
      hasAlert: mediaCount > 0,
      accentColor: '#38BDF8',
      accentSoftBg: 'rgba(56, 189, 248, 0.14)',
      accentBorder: 'rgba(56, 189, 248, 0.42)',
      onPress: onSelectMedia,
    },
    {
      key: 'VERIFIED',
      label: 'Verified Live',
      count: verifiedCount,
      icon: 'check-circle',
      isActive: activeTab === 'VERIFY' && bizFilter === 'VERIFIED',
      hasAlert: false,
      accentColor: '#10B981',
      accentSoftBg: 'rgba(16, 185, 129, 0.14)',
      accentBorder: 'rgba(16, 185, 129, 0.42)',
      onPress: onSelectVerified,
    },
    {
      key: 'VENDORS',
      label: 'Merchants',
      count: vendorCount,
      icon: 'users',
      isActive: activeTab === 'VENDORS',
      hasAlert: false,
      accentColor: '#818CF8',
      accentSoftBg: 'rgba(129, 140, 248, 0.14)',
      accentBorder: 'rgba(129, 140, 248, 0.42)',
      onPress: onSelectVendors,
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.kpiScrollContent}
        style={styles.kpiScrollView}
      >
        {kpiItems.map(item => {
          const valueColor =
            item.isActive || item.hasAlert || item.key === 'VERIFIED'
              ? item.accentColor
              : '#F8FAFC';

          return (
            <TouchableOpacity
              key={item.key}
              activeOpacity={0.82}
              onPress={item.onPress}
              style={styles.kpiWrapper}
            >
              <GlassCard
                variant={item.isActive ? 'medium' : 'subtle'}
                padding="none"
                style={[
                  styles.kpiCard,
                  {
                    backgroundColor: item.isActive
                      ? '#131F30'
                      : 'rgba(15, 24, 36, 0.88)',
                    borderColor: item.isActive
                      ? item.accentBorder
                      : 'rgba(255, 255, 255, 0.08)',
                  },
                ]}
              >
                {/* Left Side: Icon Bubble */}
                <View style={styles.leftCol}>
                  <View
                    style={[
                      styles.iconBubble,
                      {
                        backgroundColor: item.accentSoftBg,
                        borderColor: item.isActive
                          ? item.accentBorder
                          : 'transparent',
                      },
                    ]}
                  >
                    <AppIcon
                      name={item.icon as any}
                      size={14}
                      color={item.accentColor}
                    />
                  </View>

                  {item.hasAlert && (
                    <View style={styles.alertBadgeWrap}>
                      <Animated.View
                        style={[
                          styles.alertPulseHalo,
                          {
                            backgroundColor: item.accentColor,
                            opacity: pulseAnim,
                          },
                        ]}
                      />
                      <View
                        style={[
                          styles.attentionDot,
                          { backgroundColor: item.accentColor },
                        ]}
                      />
                    </View>
                  )}
                </View>

                {/* Right Side: Value & Label Stack */}
                <View style={styles.rightCol}>
                  <Typography
                    variant="h2"
                    weight="black"
                    numberOfLines={1}
                    style={[styles.metricValue, { color: valueColor }]}
                  >
                    {item.count}
                  </Typography>
                  <Typography
                    variant="caption"
                    weight={item.isActive ? 'bold' : 'medium'}
                    numberOfLines={1}
                    style={[
                      styles.metricLabel,
                      {
                        color: item.isActive ? '#F1F5F9' : '#94A3B8',
                      },
                    ]}
                  >
                    {item.label}
                  </Typography>
                </View>

                {/* Active Bottom Accent Pill */}
                {item.isActive && (
                  <View
                    style={[
                      styles.activeIndicatorBar,
                      { backgroundColor: item.accentColor },
                    ]}
                  />
                )}
              </GlassCard>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 70,
    marginBottom: 8,
  },
  kpiScrollView: {
    flex: 1,
  },
  kpiScrollContent: {
    paddingHorizontal: 16,
    gap: 10,
    alignItems: 'center',
  },
  kpiWrapper: {
    width: 142,
  },
  kpiCard: {
    borderRadius: 14,
    height: 64,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  leftCol: {
    position: 'relative',
    marginRight: 10,
  },
  iconBubble: {
    width: 32,
    height: 32,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertBadgeWrap: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 10,
    height: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertPulseHalo: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  attentionDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  rightCol: {
    flex: 1,
    justifyContent: 'center',
  },
  metricValue: {
    fontSize: 18,
    lineHeight: 21,
    letterSpacing: -0.3,
    fontVariant: ['tabular-nums'],
  },
  metricLabel: {
    fontSize: 10.5,
    letterSpacing: 0.1,
    marginTop: 1,
  },
  activeIndicatorBar: {
    position: 'absolute',
    bottom: 0,
    left: 10,
    right: 10,
    height: 2,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
});
