import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '@tripsplit/design-system';
import { useThemeStore } from '../../state/theme.store';
import { FeatureFlagProvider } from '../../core/feature-flags';
import { DIContainer } from '../../core/di';
import { NavigationRoot } from './NavigationRoot';
import { AppServicesProvider } from './AppServices';
import { QueryProvider } from '../../providers/QueryProvider';

export function ProviderComposer() {
  const mode = useThemeStore(s => s.mode) || 'system';
  const preset = useThemeStore(s => s.preset);
  const fontColor = useThemeStore(s => s.fontColor);
  const fontPreset = useThemeStore(s => s.fontPreset);
  const cardStyle = useThemeStore(s => s.cardStyle);
  const backgroundBlur = useThemeStore(s => s.backgroundBlur);

  return (
    <SafeAreaProvider>
      <ThemeProvider
        mode={mode as any}
        preset={preset || undefined}
        fontColor={fontColor || undefined}
        fontPreset={fontPreset}
        cardStyle={cardStyle}
        backgroundBlur={backgroundBlur}
      >
        <QueryProvider>
          <AppServicesProvider>
            <FeatureFlagProvider
              service={DIContainer.resolve('FeatureFlagService')}
            >
              <NavigationRoot />
            </FeatureFlagProvider>
          </AppServicesProvider>
        </QueryProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
