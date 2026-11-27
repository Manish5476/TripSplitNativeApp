import React from 'react';
import { router } from 'expo-router';
import PasswordForm from '../../components/security/PasswordForm';
import { useAuthStore } from '../../stores/auth.store';
import { storage } from '../../utils/storage';

export default function SetPasswordScreen() {
  const user = useAuthStore(s => s.user);
  const firebaseUser = useAuthStore(s => s.firebaseUser);
  const canGoBack = router.canGoBack();
  const mode = user?.hasPassword ? 'change' : 'set';

  const handleDone = () => {
    if (canGoBack) {
      router.back();
    } else {
      router.replace('/(app)/(tabs)/dashboard' as any);
    }
  };

  const handleSkip = () => {
    const keyId = user?._id || firebaseUser?.uid;
    if (keyId) {
      storage.setBoolean(`skipped_password_${keyId}`, true);
    }
    router.replace('/(app)/(tabs)/dashboard' as any);
  };

  return (
    <PasswordForm
      mode={mode}
      onBack={canGoBack ? handleDone : undefined}
      onSkip={!canGoBack && mode === 'set' ? handleSkip : undefined}
      onSuccess={handleDone}
    />
  );
}
