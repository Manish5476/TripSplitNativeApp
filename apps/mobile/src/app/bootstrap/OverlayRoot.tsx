import React from 'react';
import { AppErrorBoundary } from '../../core/errors/AppErrorBoundary';
import { AuthSessionProvider } from '@/features/authentication/presentation/hooks/AuthSessionProvider';
import { RootNavigator } from '@/navigation';
import { AppDialogHost } from '../../components/ui/AppDialogHost';
import Toast from 'react-native-toast-message';

export function OverlayRoot() {
  return (
    <AppErrorBoundary>
      <AuthSessionProvider>
        <RootNavigator />
        <AppDialogHost />
      </AuthSessionProvider>
      <Toast />
    </AppErrorBoundary>
  );
}
