import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useResponsive } from '../theme/useResponsive';

export function SocialMemorySection() {
  const { isDesktop, isTablet } = useResponsive();

  return (
    <View style={styles.sectionOuter}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: '/landing/social-memory.jpg' }}
          style={styles.image}
          resizeMode="cover"
          accessibilityLabel="Friends exploring mountain lake together with joy and freedom"
        />
        <View style={styles.overlay} />

        <View style={styles.contentWrap}>
          <Text style={styles.eyebrow}>THE TRIPSPLIT PROMISE</Text>
          <Text
            style={[
              styles.quoteText,
              isDesktop || isTablet
                ? styles.quoteTextDesktop
                : styles.quoteTextMobile,
            ]}
          >
            "Less calculating.{'\n'}More travelling."
          </Text>
          <Text style={styles.subtext}>
            Travel memories should be about the trip, not who owes ₹842.
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionOuter: {
    width: '100%',
    paddingVertical: 32,
    backgroundColor: '#FFFFFF',
  },
  imageContainer: {
    maxWidth: 1360,
    width: '100%',
    height: 380,
    alignSelf: 'center',
    borderRadius: 28,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0F172A',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  contentWrap: {
    position: 'absolute',
    inset: 0,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    textAlign: 'center',
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    color: '#60A5FA',
    letterSpacing: 1.5,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  quoteText: {
    color: '#FFFFFF',
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -1,
  },
  quoteTextMobile: {
    fontSize: 32,
    lineHeight: 38,
  },
  quoteTextDesktop: {
    fontSize: 48,
    lineHeight: 54,
  },
  subtext: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 14,
    textAlign: 'center',
    maxWidth: 500,
  },
});
