import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@tripsplit/design-system';
import { useThemeStore } from '../../state/theme.store';
import { AppErrorBoundary } from '@/core/errors/AppErrorBoundary';
import { AppServicesProvider } from './AppServices';
import { AppBootstrap } from './AppBootstrap';

export function AppRoot() {
  const currentMode = useThemeStore(s => s.mode) || 'system';
  const currentPreset = useThemeStore(s => s.preset);
  const currentFontPreset = useThemeStore(s => s.fontPreset);
  const currentCardStyle = useThemeStore(s => s.cardStyle);
  const currentBackgroundBlur = useThemeStore(s => s.backgroundBlur);
  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 2,
            retryDelay: attempt => Math.min(1000 * 2 ** attempt, 8000),
          },
          mutations: { retry: 0 },
        },
      }),
    [],
  );

  return (
    <GestureHandlerRootView style={styles.root}>
      <AppErrorBoundary>
        <SafeAreaProvider>
          <ThemeProvider
            mode={currentMode as any}
            preset={currentPreset || undefined}
            fontPreset={currentFontPreset}
            cardStyle={currentCardStyle}
            backgroundBlur={currentBackgroundBlur}
          >
            <QueryClientProvider client={queryClient}>
              <AppServicesProvider>
                <AppBootstrap />
              </AppServicesProvider>
            </QueryClientProvider>
          </ThemeProvider>
        </SafeAreaProvider>
      </AppErrorBoundary>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
