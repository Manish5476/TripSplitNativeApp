import React from 'react';
import {
  AppState,
  PermissionsAndroid,
  Platform,
  Text,
  TextInput,
} from 'react-native';
import { act, render } from '@testing-library/react-native';

const mockMessagingInstance = {
  requestPermission: jest.fn().mockResolvedValue(1),
  registerDeviceForRemoteMessages: jest.fn().mockResolvedValue(undefined),
  getToken: jest.fn().mockResolvedValue('fcm-token-xyz'),
  onTokenRefresh: jest.fn(() => jest.fn()),
  onMessage: jest.fn(() => jest.fn()),
  onNotificationOpenedApp: jest.fn(() => jest.fn()),
  getInitialNotification: jest.fn().mockResolvedValue(null),
  setBackgroundMessageHandler: jest.fn(),
};

jest.mock('@react-native-firebase/messaging', () => {
  const fn: any = jest.fn(() => mockMessagingInstance);
  fn.AuthorizationStatus = { AUTHORIZED: 1, PROVISIONAL: 2, DENIED: 0 };
  return { __esModule: true, default: fn };
});

jest.mock('@notifee/react-native', () => ({
  __esModule: true,
  default: {
    createChannel: jest.fn().mockResolvedValue('default'),
    requestPermission: jest.fn().mockResolvedValue({ authorizationStatus: 1 }),
    displayNotification: jest.fn().mockResolvedValue('notif-id'),
    onForegroundEvent: jest.fn(() => jest.fn()),
    onBackgroundEvent: jest.fn(),
    getInitialNotification: jest.fn().mockResolvedValue(null),
  },
  AndroidImportance: { HIGH: 4, DEFAULT: 3 },
  AndroidVisibility: { PUBLIC: 1 },
  AuthorizationStatus: { AUTHORIZED: 1, PROVISIONAL: 2, DENIED: 0 },
  EventType: { PRESS: 1 },
}));

jest.mock('@react-native-firebase/auth', () => {
  const fn = jest.fn(() => ({ currentUser: null }));
  return { __esModule: true, default: fn };
});

jest.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: {
    configure: jest.fn(),
    hasPlayServices: jest.fn(),
    signIn: jest.fn(),
  },
  statusCodes: { SIGN_IN_CANCELLED: 'SIGN_IN_CANCELLED' },
}));

jest.mock('../../src/shims/expo-router', () => ({
  router: {
    push: jest.fn(),
    back: jest.fn(),
    replace: jest.fn(),
  },
  useRouter: jest.fn(() => ({
    push: jest.fn(),
    back: jest.fn(),
    replace: jest.fn(),
  })),
}));

jest.mock('react-native-reanimated', () => {
  const { View: RNView, Text: RNText } = require('react-native');
  return {
    __esModule: true,
    default: {
      View: RNView,
      Text: RNText,
      createAnimatedComponent: <T extends React.ComponentType<any>>(Comp: T) =>
        Comp,
    },
    View: RNView,
    Text: RNText,
    useSharedValue: (v: number) => ({ value: v }),
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => true,
    withTiming: (v: number) => v,
  };
});

import messaging from '@react-native-firebase/messaging';
import notifee from '@notifee/react-native';
import {
  ThemeProvider,
  buildFontFamilyTokens,
  inferTypographyRole,
  resolveFontStyle,
} from '@tripsplit/design-system';
import { Typography } from '../../src/components/ui/Typography';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import {
  ThemedRNText,
  ThemedRNTextInput,
} from '../../src/components/ui/ThemedPrimitives';
import {
  cancelThemePreferenceSync,
  useThemeStore,
} from '../../src/state/theme.store';
import {
  DEFAULT_PUSH_CHANNEL_ID,
  PushNotificationService,
} from '../../src/services/notifications/PushService';
import apiClient from '../../src/services/api/client';
import { useAuthStore } from '../../src/stores/auth.store';
import { router } from '../../src/shims/expo-router';

jest.mock('../../src/utils/storage', () => {
  const store = new Map<string, unknown>();
  const mockStorage = {
    getBoolean: jest.fn((k: string) => {
      const val = store.get(k);
      return typeof val === 'boolean' ? val : undefined;
    }),
    setBoolean: jest.fn((k: string, v: boolean) => {
      store.set(k, v);
    }),
    getNumber: jest.fn((k: string) => {
      const val = store.get(k);
      return typeof val === 'number' ? val : undefined;
    }),
    setNumber: jest.fn((k: string, v: number) => {
      store.set(k, v);
    }),
    getString: jest.fn((k: string) => {
      const val = store.get(k);
      return typeof val === 'string' ? val : undefined;
    }),
    setString: jest.fn((k: string, v: string) => {
      store.set(k, v);
    }),
    delete: jest.fn((k: string) => {
      store.delete(k);
    }),
  };
  return { storage: mockStorage };
});

jest.mock('../../src/core/storage', () => {
  const mem = new Map<string, any>();
  return {
    storage: {
      getString: jest.fn((k: string) => mem.get(k)),
      setString: jest.fn((k: string, v: string) => mem.set(k, v)),
      getObject: jest.fn((k: string) => mem.get(k)),
      setObject: jest.fn((k: string, v: any) => mem.set(k, v)),
      delete: jest.fn((k: string) => mem.delete(k)),
      saveTokens: jest.fn(async () => undefined),
      clearTokens: jest.fn(async () => undefined),
      clearCachedData: jest.fn(async () => undefined),
      getAccessToken: jest.fn(async () => null),
      getRefreshToken: jest.fn(async () => null),
    },
  };
});

jest.mock('../../src/services/api/client', () => ({
  __esModule: true,
  default: {
    get: jest.fn().mockResolvedValue({ success: true }),
    post: jest.fn().mockResolvedValue({ success: true }),
    put: jest.fn().mockResolvedValue({ success: true }),
  },
}));

jest.mock('../../src/services/api', () => ({
  authApi: {
    updatePreferences: jest.fn().mockResolvedValue({ success: true }),
  },
  usersApi: {
    getPreferences: jest.fn().mockResolvedValue({ success: false }),
    registerFCMToken: jest.fn().mockResolvedValue({ success: true }),
  },
}));

describe('Typography System & Live Font Switching', () => {
  afterEach(() => {
    act(() => {
      useThemeStore.getState().setFontPreset('system');
    });
    cancelThemePreferenceSync();
  });

  it('transforms RN Text/TextInput imports inside src/ app screens via babel-themed-text', () => {
    const babel = require('@babel/core');
    const pluginPath = require.resolve('../../scripts/babel-themed-text.js');

    const transformedApp = babel.transformSync(
      `import React from 'react';
import { View, Text, TextInput } from 'react-native';
import type { TextProps } from 'react-native';
export const Demo = (p: TextProps) => <View><Text /><TextInput /></View>;`,
      {
        filename:
          'D:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/analytics.tsx',
        plugins: [
          ['@babel/plugin-syntax-typescript', { isTSX: true }],
          pluginPath,
        ],
        configFile: false,
        babelrc: false,
      },
    );

    expect(transformedApp?.code).toContain('ThemedRNText as Text');
    expect(transformedApp?.code).toContain('ThemedRNTextInput as TextInput');
    expect(transformedApp?.code).toContain('components/ui/ThemedPrimitives');
    expect(transformedApp?.code).toContain(
      "import type { TextProps } from 'react-native'",
    );

    const skippedTest = babel.transformSync(
      `import { Text } from 'react-native';`,
      {
        filename:
          'D:/Split/New/TripSplitNative/apps/mobile/__tests__/ui/sample.test.tsx',
        plugins: [pluginPath],
        configFile: false,
        babelrc: false,
      },
    );
    expect(skippedTest?.code).not.toContain('ThemedPrimitives');
  });

  it('never emits broken Inter_400Regular native names and maps roles accurately', () => {
    const interTokens = buildFontFamilyTokens('inter');
    expect(interTokens.sans).toBe('Inter-Regular');
    expect(interTokens.display).not.toContain('Inter_400Regular');

    const editorialTokens = buildFontFamilyTokens('serif');
    expect(editorialTokens.display).toBe('PlayfairDisplay-Bold');
    expect(editorialTokens.sans).toBe('Inter-Regular');
    expect(editorialTokens.label).toBe('SpaceGrotesk-SemiBold');
    expect(editorialTokens.mono).toBe('JetBrainsMono-Regular');

    const loraTokens = buildFontFamilyTokens('editorial');
    expect(loraTokens.display).toBe('Lora-Bold');
    expect(loraTokens.sans).toBe('DMSans-Regular');
    expect(loraTokens.label).toBe('JetBrainsMono-Medium');
  });

  it('resolves static TTF family names without synthetic bold fontWeight on native', () => {
    const heading = resolveFontStyle('serif', 'display', '700');
    expect(heading.fontFamily).toBe('PlayfairDisplay-Bold');
    expect(heading.fontWeight).toBeUndefined();

    const body = resolveFontStyle('serif', 'sans', '500');
    expect(body.fontFamily).toBe('Inter-Medium');
    expect(body.fontWeight).toBeUndefined();

    const kicker = resolveFontStyle('serif', 'label', '600');
    expect(kicker.fontFamily).toBe('SpaceGrotesk-SemiBold');
    expect(kicker.fontWeight).toBeUndefined();

    expect(inferTypographyRole({ fontSize: 24, fontWeight: '700' })).toBe(
      'display',
    );
    expect(
      inferTypographyRole({
        fontSize: 11,
        textTransform: 'uppercase',
        letterSpacing: 1.4,
      }),
    ).toBe('label');
    expect(inferTypographyRole({ fontSize: 14, fontWeight: '400' })).toBe(
      'sans',
    );
  });

  it('updates Typography, UI primitives, and ThemedRNText/ThemedRNTextInput live when fontPreset changes', () => {
    function SampleHarness() {
      const fontPreset = useThemeStore(s => s.fontPreset);
      return (
        <ThemeProvider mode="dark" fontPreset={fontPreset}>
          <Typography testID="heading-typo" variant="h1">
            Kyoto Itinerary
          </Typography>
          <Typography testID="overline-typo" variant="overline">
            TOTAL BALANCE
          </Typography>
          <SectionHeader title="Recent Expenses" subtitle="4 items" />
          <Button title="Add Expense" onPress={() => {}} />
          <Input label="Notes" testID="themed-field" />
          <ThemedRNText
            testID="raw-heading"
            style={{ fontSize: 22, fontWeight: '700' }}
          >
            Raw Header
          </ThemedRNText>
          <ThemedRNText
            testID="raw-body"
            style={{ fontSize: 14, fontWeight: '400' }}
          >
            Raw Body
          </ThemedRNText>
          <ThemedRNTextInput testID="raw-input" placeholder="Search..." />
        </ThemeProvider>
      );
    }

    const screen = render(<SampleHarness />);

    act(() => {
      useThemeStore.getState().setFontPreset('serif');
    });

    const flattenStyle = (node: any) =>
      Object.assign({}, ...[].concat(node.props.style || []).filter(Boolean));

    expect(flattenStyle(screen.getByTestId('heading-typo')).fontFamily).toBe(
      'PlayfairDisplay-Bold',
    );
    expect(flattenStyle(screen.getByTestId('overline-typo')).fontFamily).toBe(
      'SpaceGrotesk-Bold',
    );
    expect(
      flattenStyle(screen.getByTestId('overline-typo')).textTransform,
    ).toBe('uppercase');

    expect(flattenStyle(screen.getByTestId('raw-heading')).fontFamily).toBe(
      'PlayfairDisplay-Bold',
    );
    expect(flattenStyle(screen.getByTestId('raw-body')).fontFamily).toBe(
      'Inter-Regular',
    );
    expect(flattenStyle(screen.getByTestId('raw-input')).fontFamily).toBe(
      'Inter-Regular',
    );
    expect(flattenStyle(screen.getByText('Recent Expenses')).fontFamily).toBe(
      'PlayfairDisplay-Bold',
    );
    expect(flattenStyle(screen.getByText('Add Expense')).fontFamily).toBe(
      'Inter-SemiBold',
    );

    act(() => {
      useThemeStore.getState().setFontPreset('editorial');
    });

    expect(flattenStyle(screen.getByTestId('raw-heading')).fontFamily).toBe(
      'Lora-Bold',
    );
    expect(flattenStyle(screen.getByTestId('raw-body')).fontFamily).toBe(
      'DMSans-Regular',
    );
  });
});

describe('Push Notifications Lifecycle & Background Delivery', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    PushNotificationService.resetSessionState();
    (PushNotificationService as any).channelsInitialized = false;
    (PushNotificationService as any).backgroundRegistered = false;

    useAuthStore.setState({
      user: { _id: 'user-123', id: 'user-123' } as any,
      tokens: { accessToken: 'jwt-abc', refreshToken: 'ref-abc' },
      isAuthenticated: true,
    });
  });

  it('requests Android 13+ POST_NOTIFICATIONS, creates high-importance channels, and registers FCM token', async () => {
    const origOs = Platform.OS;
    const origVersion = Platform.Version;
    Object.defineProperty(Platform, 'OS', {
      value: 'android',
      configurable: true,
    });
    Object.defineProperty(Platform, 'Version', {
      value: 34,
      configurable: true,
    });

    const permSpy = jest
      .spyOn(PermissionsAndroid, 'request')
      .mockResolvedValue('granted' as any);
    (notifee.requestPermission as jest.Mock).mockResolvedValue({
      authorizationStatus: 1,
    });
    (messaging().getToken as jest.Mock).mockResolvedValue('fcm-token-xyz');

    const token = await PushNotificationService.syncToken();

    expect(permSpy).toHaveBeenCalledWith(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
    expect(notifee.createChannel).toHaveBeenCalledWith(
      expect.objectContaining({
        id: DEFAULT_PUSH_CHANNEL_ID,
      }),
    );
    expect(apiClient.post).toHaveBeenCalledWith('/users/fcm-token', {
      token: 'fcm-token-xyz',
      platform: 'android',
      deviceId: 'native-app',
    });
    expect(token).toBe('fcm-token-xyz');

    Object.defineProperty(Platform, 'OS', {
      value: origOs,
      configurable: true,
    });
    Object.defineProperty(Platform, 'Version', {
      value: origVersion,
      configurable: true,
    });
  });

  it('displays data-only pushes in background without duplicating OS-rendered notification pushes', async () => {
    await PushNotificationService.handleBackgroundMessage({
      messageId: 'msg-with-notification',
      notification: { title: 'Hello', body: 'OS displays this' },
      data: { tripId: 'trip-1' },
    } as any);
    expect(notifee.displayNotification).not.toHaveBeenCalled();

    await PushNotificationService.handleBackgroundMessage({
      messageId: 'msg-data-only',
      data: { title: 'Expense Added', body: 'Alice added Dinner ₹800' },
    } as any);
    expect(notifee.displayNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'msg-data-only',
        title: 'Expense Added',
        body: 'Alice added Dinner ₹800',
        android: expect.objectContaining({
          channelId: DEFAULT_PUSH_CHANNEL_ID,
        }),
      }),
    );
  });

  it('deep-links cleanly when user opens notification from background or quit state', async () => {
    const pushSpy = jest.spyOn(router, 'push').mockImplementation(() => {});
    const addEventSpy = jest
      .spyOn(AppState, 'addEventListener')
      .mockReturnValue({ remove: jest.fn() } as any);

    (messaging().getInitialNotification as jest.Mock).mockResolvedValueOnce({
      data: { tripId: 'trip-99' },
    });

    const cleanup = PushNotificationService.startListeners();
    await new Promise(r => setTimeout(r, 20));

    expect(pushSpy).toHaveBeenCalledWith('/(app)/trips/trip-99');
    cleanup();
    addEventSpy.mockRestore();
  });
});
