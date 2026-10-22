import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import AppIcon from '../../../../../components/common/AppIcon';
import { GlassCard } from '../../../../../components/ui/GlassCard';

interface HighlightItem {
  icon: string;
  title: string;
  subtitle: string;
}

export function BusinessHighlightsStrip() {
  const theme = useTheme();

  const highlights: HighlightItem[] = [
    {
      icon: 'shield-check',
      title: 'Verified Sanctuary',
      subtitle: 'Strict hospitality standards',
    },
    {
      icon: 'sparkles',
      title: 'Tailored Concierge',
      subtitle: '24/7 guest assistance',
    },
    {
      icon: 'coffee',
      title: 'Gourmet Perks',
      subtitle: 'Artisanal culinary options',
    },
    {
      icon: 'wifi',
      title: 'High-Speed Wi-Fi',
      subtitle: 'Complimentary broadband',
    },
    {
      icon: 'refresh-cw',
      title: 'Flexible Stay',
      subtitle: 'Worry-free reservation',
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {highlights.map((item, index) => (
          <GlassCard
            key={index}
            variant="subtle"
            padding="none"
            style={[
              styles.highlightCard,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.borderLight,
              },
            ]}
          >
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: theme.colors.surface,
                },
              ]}
            >
              <AppIcon name={item.icon} size={16} color="#059669" />
            </View>
            <View style={styles.textWrap}>
              <Text
                style={[
                  styles.title,
                  {
                    color: theme.isDark ? '#F8FAFC' : '#0F172A',
                    fontWeight: '700',
                  },
                ]}
                numberOfLines={1}
              >
                {item.title}
              </Text>
              <Text
                style={[
                  styles.subtitle,
                  { color: theme.isDark ? '#94A3B8' : '#64748B' },
                ]}
                numberOfLines={1}
              >
                {item.subtitle}
              </Text>
            </View>
          </GlassCard>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 14,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 10,
  },
  highlightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    minWidth: 170,
    gap: 10,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 10,
    marginTop: 2,
  },
});
