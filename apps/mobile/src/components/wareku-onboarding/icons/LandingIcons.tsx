import React from 'react';
import { View, Text, Platform } from 'react-native';
import { colors } from '../theme/tokens';
import AppIcon from '../../common/AppIcon';
import AppLogo from '../../common/AppLogo';
import { APP_NAME, APP_TAGLINE } from '../../../config/branding';

export const IconArrowRight = ({
  size = 16,
  color = '#fff',
}: {
  size?: number;
  color?: string;
}) => <AppIcon name="arrow-right" size={size} color={color} />;

export const IconCheck = ({
  size = 16,
  color = '#fff',
}: {
  size?: number;
  color?: string;
}) => <AppIcon name="check" size={size} color={color} />;

export const IconPin = ({
  size = 16,
  color = '#fff',
}: {
  size?: number;
  color?: string;
}) => <AppIcon name="map-pin" size={size} color={color} />;

export const IconWallet = ({
  size = 16,
  color = '#fff',
}: {
  size?: number;
  color?: string;
}) => <AppIcon name="wallet" size={size} color={color} />;

export const IconCamera = ({
  size = 16,
  color = '#fff',
}: {
  size?: number;
  color?: string;
}) => <AppIcon name="camera" size={size} color={color} />;

export const IconSplit = ({
  size = 16,
  color = '#fff',
}: {
  size?: number;
  color?: string;
}) => <AppIcon name="split" size={size} color={color} />;

export const IconPlane = ({
  size = 16,
  color = '#fff',
}: {
  size?: number;
  color?: string;
}) => <AppIcon name="plane" size={size} color={color} />;

export const IconHotel = ({
  size = 16,
  color = '#fff',
}: {
  size?: number;
  color?: string;
}) => <AppIcon name="hotel" size={size} color={color} />;

export const IconTrophy = ({
  size = 16,
  color = '#fff',
}: {
  size?: number;
  color?: string;
}) => <AppIcon name="trophy" size={size} color={color} />;

export const IconMusic = ({
  size = 16,
  color = '#fff',
}: {
  size?: number;
  color?: string;
}) => <AppIcon name="music" size={size} color={color} />;

export const IconQrCode = ({
  size = 16,
  color = '#fff',
}: {
  size?: number;
  color?: string;
}) => <AppIcon name="qr-code" size={size} color={color} />;

export const IconGlobe = ({
  size = 16,
  color = '#fff',
}: {
  size?: number;
  color?: string;
}) => <AppIcon name="globe" size={size} color={color} />;

export const IconShield = ({
  size = 16,
  color = '#fff',
}: {
  size?: number;
  color?: string;
}) => <AppIcon name="shield-check" size={size} color={color} />;

export const IconBell = ({
  size = 16,
  color = '#fff',
}: {
  size?: number;
  color?: string;
}) => <AppIcon name="bell" size={size} color={color} />;

export const IconSparkles = ({
  size = 16,
  color = '#fff',
}: {
  size?: number;
  color?: string;
}) => <AppIcon name="sparkles" size={size} color={color} />;

export const IconRefresh = ({
  size = 16,
  color = '#fff',
}: {
  size?: number;
  color?: string;
}) => <AppIcon name="refresh-cw" size={size} color={color} />;

export const IconWifiOff = ({
  size = 16,
  color = '#fff',
}: {
  size?: number;
  color?: string;
}) => <AppIcon name="wifi-off" size={size} color={color} />;

interface TripSplitLogoProps {
  size?: number;
  showWordmark?: boolean;
  brandName?: string;
  subtitle?: string;
}

export const TripSplitLogo = ({
  size = 40,
  showWordmark = false,
  brandName = APP_NAME,
  subtitle = APP_TAGLINE,
}: TripSplitLogoProps) => {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
      }}
    >
      <AppLogo size={size} borderRadius={Math.round(size * 0.22)} />

      {showWordmark && (
        <View style={{ marginLeft: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <Text
              style={{
                color: '#0F172A',
                fontSize: Math.max(18, Math.round(size * 0.52)),
                fontWeight: '900',
                letterSpacing: -0.6,
              }}
            >
              {brandName}
            </Text>
            <View
              style={{
                backgroundColor: '#EFF6FF',
                paddingHorizontal: 6,
                paddingVertical: 2,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: 'rgba(37, 99, 235, 0.15)',
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: '700',
                  color: '#2563EB',
                  letterSpacing: -0.2,
                }}
              >
                2.0
              </Text>
            </View>
          </View>
          {subtitle ? (
            <Text
              style={{
                fontSize: 10,
                fontWeight: '600',
                color: '#64748B',
                letterSpacing: 0.2,
                marginTop: -1,
              }}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      )}
    </View>
  );
};
