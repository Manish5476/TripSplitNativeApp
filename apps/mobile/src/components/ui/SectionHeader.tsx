import React from 'react';
import { View, Text, Pressable, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { typeScale, resolveFontStyle } from '@tripsplit/design-system';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onActionPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onActionPress,
  style,
}: SectionHeaderProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
        },
        style,
      ]}
    >
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          style={[
            typeScale.heading,
            resolveFontStyle(
              theme.typography.fontFamily.preset ?? 'system',
              'display',
              '700',
            ),
            { color: theme.colors.textPrimary },
          ]}
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={[
              typeScale.caption,
              resolveFontStyle(
                theme.typography.fontFamily.preset ?? 'system',
                'sans',
                '400',
              ),
              { color: theme.colors.textSecondary, marginTop: 2 },
            ]}
            numberOfLines={1}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
      {actionLabel && onActionPress && (
        <Pressable
          onPress={onActionPress}
          hitSlop={10}
          accessibilityRole="button"
          style={{ minHeight: 44, justifyContent: 'center', paddingLeft: 12 }}
        >
          <Text
            style={[
              typeScale.caption,
              { color: theme.colors.accent, fontWeight: '600' },
            ]}
          >
            {actionLabel}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
