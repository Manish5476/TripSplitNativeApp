import messaging, {
  FirebaseMessagingTypes,
} from '@react-native-firebase/messaging';
import notifee, {
  AndroidImportance,
  AndroidVisibility,
  AuthorizationStatus,
  EventType,
} from '@notifee/react-native';
import { AppState, PermissionsAndroid, Platform } from 'react-native';
import {
  registerSessionResetListener,
  useAuthStore,
} from '../../stores/auth.store';
import apiClient from '../api/client';
import { router } from '../../shims/expo-router';
import { appLogger } from '../logger/appLogger';

export const DEFAULT_PUSH_CHANNEL_ID = 'default';
export const BOOKINGS_PUSH_CHANNEL_ID = 'tripsplit_bookings';

function resolveDeepLinkRoute(data?: Record<string, any>): string | null {
  if (!data) return null;
  if (typeof data.expenseId === 'string' && data.expenseId.trim()) {
    return `/(app)/expenses/${data.expenseId.trim()}`;
  }
  if (typeof data.bookingId === 'string' && data.bookingId.trim()) {
    return `/(app)/bookings/${data.bookingId.trim()}`;
  }
  if (typeof data.tripId === 'string' && data.tripId.trim()) {
    return `/(app)/trips/${data.tripId.trim()}`;
  }
  if (typeof data.actionUrl === 'string' && data.actionUrl.startsWith('/')) {
    return data.actionUrl.startsWith('/(app)')
      ? data.actionUrl
      : `/(app)${data.actionUrl}`;
  }
  if (typeof data.deepLink === 'string' && data.deepLink.startsWith('/')) {
    return data.deepLink.startsWith('/(app)')
      ? data.deepLink
      : `/(app)${data.deepLink}`;
  }
  return null;
}

export class PushNotificationService {
  private static channelsInitialized = false;
  private static backgroundRegistered = false;
  private static resetListenerRegistered = false;
  private static foregroundUnsubscribes: Array<() => void> = [];
  private static tokenRefreshUnsubscribe: (() => void) | null = null;
  private static lastSyncedToken: string | null = null;
  private static lastSyncedUserId: string | null = null;
  private static syncInFlight: Promise<string | null> | null = null;
  private static lastSyncFailureAt = 0;
  private static pendingNavigationData: Record<string, any> | null = null;

  static setPendingNotificationData(data?: Record<string, any>) {
    if (data && Object.keys(data).length > 0) {
      this.pendingNavigationData = data;
    }
  }

  static handleNotificationNavigation(data?: Record<string, any>) {
    const target = resolveDeepLinkRoute(data);
    if (target) {
      try {
        router.push(target as any);
      } catch (err) {
        appLogger.warn('PUSH', `Failed to navigate to ${target}`, err as any);
      }
    }
  }

  static async ensureChannels(): Promise<void> {
    if (Platform.OS !== 'android' || this.channelsInitialized) return;
    try {
      await Promise.all([
        notifee.createChannel({
          id: DEFAULT_PUSH_CHANNEL_ID,
          name: 'TripSplit Notifications',
          importance: AndroidImportance.HIGH,
          visibility: AndroidVisibility.PUBLIC,
          vibration: true,
          sound: 'default',
        }),
        notifee.createChannel({
          id: BOOKINGS_PUSH_CHANNEL_ID,
          name: 'TripSplit Bookings & Alerts',
          importance: AndroidImportance.HIGH,
          visibility: AndroidVisibility.PUBLIC,
          vibration: true,
          sound: 'default',
        }),
      ]);
      this.channelsInitialized = true;
    } catch (error) {
      appLogger.warn('PUSH', 'Failed to create Android channels', error as any);
    }
  }

  static async requestPermission(): Promise<boolean> {
    try {
      if (Platform.OS === 'ios') {
        try {
          await messaging().registerDeviceForRemoteMessages();
        } catch {}
        const authStatus = await messaging().requestPermission();
        const notifeeSettings = await notifee
          .requestPermission()
          .catch(() => null);
        return (
          authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
          authStatus === messaging.AuthorizationStatus.PROVISIONAL ||
          notifeeSettings?.authorizationStatus ===
            AuthorizationStatus.AUTHORIZED ||
          notifeeSettings?.authorizationStatus ===
            AuthorizationStatus.PROVISIONAL
        );
      }

      if (Platform.OS === 'android') {
        const apiLevel =
          typeof Platform.Version === 'number'
            ? Platform.Version
            : parseInt(String(Platform.Version || '0'), 10);

        if (
          apiLevel >= 33 &&
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
        ) {
          const result = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          );
          if (result !== PermissionsAndroid.RESULTS.GRANTED) {
            return false;
          }
        }

        const settings = await notifee.requestPermission().catch(() => null);
        if (
          settings &&
          settings.authorizationStatus === AuthorizationStatus.DENIED
        ) {
          return false;
        }
        return true;
      }

      return true;
    } catch (error) {
      appLogger.warn('PUSH', 'Permission request failed', error as any);
      return false;
    }
  }

  private static async sendTokenToBackend(token: string): Promise<boolean> {
    const authState = useAuthStore.getState();
    const userId = authState.user?._id || (authState.user as any)?.id || null;
    if (!userId || !authState.tokens?.accessToken) {
      return false;
    }

    if (this.lastSyncedToken === token && this.lastSyncedUserId === userId) {
      return true;
    }

    if (
      this.lastSyncFailureAt > 0 &&
      Date.now() - this.lastSyncFailureAt < 60_000
    ) {
      return false;
    }

    try {
      await apiClient.post('/users/fcm-token', {
        token,
        platform: Platform.OS,
        deviceId: 'native-app',
      });
      this.lastSyncedToken = token;
      this.lastSyncedUserId = userId;
      this.lastSyncFailureAt = 0;
      return true;
    } catch (error) {
      this.lastSyncFailureAt = Date.now();
      appLogger.warn(
        'PUSH',
        'Failed to register FCM token with backend',
        error as any,
      );
      return false;
    }
  }

  static async syncToken(): Promise<string | null> {
    if (this.syncInFlight) {
      return this.syncInFlight;
    }

    this.syncInFlight = (async () => {
      await this.ensureChannels();
      const hasPermission = await this.requestPermission();
      if (!hasPermission) return null;

      try {
        const token = await messaging().getToken();
        if (token) {
          await this.sendTokenToBackend(token);
        }

        if (!this.tokenRefreshUnsubscribe) {
          this.tokenRefreshUnsubscribe = messaging().onTokenRefresh(
            async newToken => {
              this.lastSyncedToken = null;
              this.lastSyncFailureAt = 0;
              await this.sendTokenToBackend(newToken);
            },
          );
        }

        return token || null;
      } catch (error) {
        appLogger.warn('PUSH', 'FCM token retrieval/sync error', error as any);
        return null;
      } finally {
        this.syncInFlight = null;
      }
    })();

    return this.syncInFlight;
  }

  static async displayRemoteNotification(
    remoteMessage: FirebaseMessagingTypes.RemoteMessage,
    isBackground = false,
  ): Promise<void> {
    await this.ensureChannels();

    const title =
      remoteMessage.notification?.title ||
      (typeof remoteMessage.data?.title === 'string'
        ? remoteMessage.data.title
        : '');
    const body =
      remoteMessage.notification?.body ||
      (typeof remoteMessage.data?.body === 'string'
        ? remoteMessage.data.body
        : typeof remoteMessage.data?.message === 'string'
          ? remoteMessage.data.message
          : '');

    if (!title && !body) return;

    // When the app is in background or killed, Android/iOS OS already displays messages
    // containing a `notification` block; only display via Notifee in background for data-only pushes.
    if (isBackground && remoteMessage.notification) {
      return;
    }

    await notifee.displayNotification({
      id: remoteMessage.messageId || undefined,
      title: title || 'TripSplit',
      body,
      data: remoteMessage.data,
      android: {
        channelId: DEFAULT_PUSH_CHANNEL_ID,
        importance: AndroidImportance.HIGH,
        visibility: AndroidVisibility.PUBLIC,
        smallIcon: 'ic_launcher',
        sound: 'default',
        pressAction: {
          id: 'default',
        },
      },
      ios: {
        sound: 'default',
      },
    });
  }

  static startListeners(): () => void {
    this.stopListeners();
    if (!this.resetListenerRegistered) {
      this.resetListenerRegistered = true;
      registerSessionResetListener(() => {
        this.resetSessionState();
      });
    }
    this.ensureChannels().catch(() => {});
    this.syncToken().catch(() => {});

    if (this.pendingNavigationData) {
      const data = this.pendingNavigationData;
      this.pendingNavigationData = null;
      this.handleNotificationNavigation(data);
    }

    const unsubForegroundMessage = messaging().onMessage(
      async remoteMessage => {
        await this.displayRemoteNotification(remoteMessage, false);
      },
    );

    const unsubOpenedApp = messaging().onNotificationOpenedApp(
      remoteMessage => {
        this.handleNotificationNavigation(remoteMessage.data);
      },
    );

    const unsubNotifeeForeground = notifee.onForegroundEvent(
      ({ type, detail }) => {
        if (type === EventType.PRESS && detail.notification?.data) {
          this.handleNotificationNavigation(detail.notification.data as any);
        }
      },
    );

    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage?.data) {
          this.handleNotificationNavigation(remoteMessage.data);
        }
      })
      .catch(() => {});

    notifee
      .getInitialNotification()
      .then(initial => {
        if (initial?.notification?.data) {
          this.handleNotificationNavigation(initial.notification.data as any);
        }
      })
      .catch(() => {});

    const appStateSub = AppState.addEventListener('change', nextState => {
      if (nextState === 'active') {
        this.syncToken().catch(() => {});
      }
    });

    this.foregroundUnsubscribes = [
      unsubForegroundMessage,
      unsubOpenedApp,
      unsubNotifeeForeground,
      () => appStateSub.remove(),
    ];

    return () => this.stopListeners();
  }

  static stopListeners(): void {
    for (const unsub of this.foregroundUnsubscribes) {
      try {
        unsub();
      } catch {}
    }
    this.foregroundUnsubscribes = [];
  }

  static resetSessionState(): void {
    this.lastSyncedToken = null;
    this.lastSyncedUserId = null;
    this.lastSyncFailureAt = 0;
    this.syncInFlight = null;
    this.stopListeners();
    if (this.tokenRefreshUnsubscribe) {
      try {
        this.tokenRefreshUnsubscribe();
      } catch {}
      this.tokenRefreshUnsubscribe = null;
    }
  }

  static async handleBackgroundMessage(
    remoteMessage: FirebaseMessagingTypes.RemoteMessage,
  ): Promise<void> {
    try {
      await this.displayRemoteNotification(remoteMessage, true);
    } catch (error) {
      appLogger.warn('PUSH', 'Background push handling failed', error as any);
    }
  }

  static setupBackgroundHandlers(): void {
    if (this.backgroundRegistered) return;
    this.backgroundRegistered = true;

    registerSessionResetListener(() => {
      this.resetSessionState();
    });

    messaging().setBackgroundMessageHandler(async remoteMessage => {
      await this.handleBackgroundMessage(remoteMessage);
    });

    notifee.onBackgroundEvent(async ({ type, detail }) => {
      if (type === EventType.PRESS && detail.notification?.data) {
        this.setPendingNotificationData(detail.notification.data as any);
      }
    });
  }
}
