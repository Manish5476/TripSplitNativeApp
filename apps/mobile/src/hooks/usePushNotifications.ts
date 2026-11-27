import { useState, useEffect } from 'react';
import messaging from '@react-native-firebase/messaging';
import { PushNotificationService } from '../services/notifications/PushService';
import { useAuthStore } from '../stores/auth.store';

export function usePushNotifications() {
  const [pushToken, setPushToken] = useState('');
  const [notification, setNotification] = useState<any>(null);
  const user = useAuthStore(state => state.user);

  const userId = user?._id || (user as any)?.id || null;

  useEffect(() => {
    if (!userId) return;
    let active = true;

    PushNotificationService.syncToken()
      .then(token => {
        if (active && token) setPushToken(token);
      })
      .catch(() => {});

    const unsub = messaging().onMessage(async remoteMessage => {
      if (active) setNotification(remoteMessage);
    });

    return () => {
      active = false;
      unsub();
    };
  }, [userId]);

  return { pushToken, notification };
}

export default usePushNotifications;
