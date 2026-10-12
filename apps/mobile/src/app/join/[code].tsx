import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import GlobalLoader from '../../components/common/GlobalLoader';
import { colors } from '../../theme';
import { GlobalBackground } from '../../components/ui/GlobalBackground';
import { SEOHead } from '../../components/seo/SEOHead';

export default function JoinDeepLinkRedirect() {
  const { code } = useLocalSearchParams<{ code?: string }>();

  useEffect(() => {
    if (code) {
      router.replace(`/(app)/trips/join?code=${code}` as any);
    } else {
      router.replace('/(app)/trips/join' as any);
    }
  }, [code]);

  return (
    <GlobalBackground>
      <SEOHead title="Join Trip | Wakeru" noindex nofollow />
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <GlobalLoader variant="inline" size="large" color={colors.primary} />
      </View>
    </GlobalBackground>
  );
}
