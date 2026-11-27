import React from 'react';
import { router } from 'expo-router';
import PasswordForm from '../../../components/security/PasswordForm';
import { useAuthStore } from '../../../stores/auth.store';

export default function ChangePasswordScreen() {
  const user = useAuthStore(s => s.user);
  const mode = user?.hasPassword === false ? 'set' : 'change';

  return (
    <PasswordForm
      mode={mode}
      onBack={() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/(app)/privacy' as any);
        }
      }}
      onSuccess={() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/(app)/privacy' as any);
        }
      }}
    />
  );
}
