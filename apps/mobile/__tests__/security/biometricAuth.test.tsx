import React from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import * as Keychain from 'react-native-keychain';
import {
  act,
  fireEvent,
  render,
  renderHook,
  waitFor,
} from '@testing-library/react-native';
import { ThemeProvider } from '@tripsplit/design-system';

import BiometricLockOverlay from '../../src/components/security/BiometricLockOverlay';
import { useBiometricLock } from '../../src/hooks/useBiometricLock';
import {
  biometricAuth,
  classifyKeychainError,
  DEFAULT_BIOMETRIC_LOCK_TIMEOUT_MS,
} from '../../src/services/biometrics/biometricAuth';
import { useAuthStore } from '../../src/stores/auth.store';
import { storage } from '../../src/utils/storage';

const mockMmKVStore = new Map<string, unknown>();

jest.mock('../../src/utils/storage', () => ({
  storage: {
    getBoolean: jest.fn((k: string) => {
      const val = mockMmKVStore.get(k);
      return typeof val === 'boolean' ? val : undefined;
    }),
    setBoolean: jest.fn((k: string, v: boolean) => {
      mockMmKVStore.set(k, v);
    }),
    getNumber: jest.fn((k: string) => {
      const val = mockMmKVStore.get(k);
      return typeof val === 'number' ? val : undefined;
    }),
    setNumber: jest.fn((k: string, v: number) => {
      mockMmKVStore.set(k, v);
    }),
    getString: jest.fn((k: string) => {
      const val = mockMmKVStore.get(k);
      return typeof val === 'string' ? val : undefined;
    }),
    setString: jest.fn((k: string, v: string) => {
      mockMmKVStore.set(k, v);
    }),
    delete: jest.fn((k: string) => {
      mockMmKVStore.delete(k);
    }),
  },
}));

jest.mock('../../src/core/storage', () => ({
  SecureStorage: {
    getTokens: jest.fn(async () => ({
      accessToken: 'acc-1',
      refreshToken: 'ref-1',
    })),
    saveTokens: jest.fn(async () => undefined),
  },
}));

jest.mock('react-native-keychain', () => ({
  ACCESS_CONTROL: { BIOMETRY_CURRENT_SET: 'BiometryCurrentSet' },
  ACCESSIBLE: {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'AccessibleWhenUnlockedThisDeviceOnly',
  },
  AUTHENTICATION_TYPE: { BIOMETRICS: 'AuthenticationWithBiometrics' },
  BIOMETRY_TYPE: {
    FACE_ID: 'FaceID',
    TOUCH_ID: 'TouchID',
    FACE: 'Face',
    FINGERPRINT: 'Fingerprint',
    IRIS: 'Iris',
  },
  getSupportedBiometryType: jest.fn(async () => 'Fingerprint'),
  isPasscodeAuthAvailable: jest.fn(async () => true),
  canImplyAuthentication: jest.fn(async () => true),
  setGenericPassword: jest.fn(async () => ({
    service: 'com.tripsplit.biometric.session',
  })),
  getGenericPassword: jest.fn(async () => ({
    service: 'com.tripsplit.biometric.session',
    username: 'u1',
    password: JSON.stringify({
      accessToken: 'acc-1',
      refreshToken: 'ref-1',
      userId: 'u1',
    }),
  })),
  resetGenericPassword: jest.fn(async () => true),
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
    useReducedMotion: () => false,
    withTiming: (v: number) => v,
  };
});

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

jest.mock('../../src/stores/auth.store', () => {
  let state: Record<string, any> = {
    user: { _id: 'u1', email: 'alice@example.com', hasPassword: true },
    isAuthenticated: true,
    isInitialized: true,
    logout: jest.fn(async () => undefined),
  };
  const useAuthStoreMock: any = (selector?: (s: any) => any) =>
    selector ? selector(state) : state;
  useAuthStoreMock.getState = () => state;
  useAuthStoreMock.setState = (next: Record<string, any>) => {
    state = { ...state, ...next };
  };
  return {
    useAuthStore: useAuthStoreMock,
    default: useAuthStoreMock,
  };
});

jest.mock('@react-native-firebase/auth', () => {
  const signInWithEmailAndPassword = jest.fn();
  const fn: any = jest.fn(() => ({
    currentUser: null,
    signInWithEmailAndPassword,
  }));
  fn.EmailAuthProvider = { credential: jest.fn() };
  return { __esModule: true, default: fn };
});

jest.mock('../../src/components/common/AppIcon', () => {
  return function MockAppIcon({ name }: { name: string }) {
    const { Text: RNText } = require('react-native');
    return <RNText>{name}</RNText>;
  };
});

jest.mock('../../src/utils/haptics', () => ({
  haptics: { light: jest.fn(), medium: jest.fn() },
}));

jest.mock('../../src/utils/toast', () => ({
  showToast: {
    success: jest.fn(),
    error: jest.fn(),
    warning: jest.fn(),
    info: jest.fn(),
  },
}));

const mockedKeychain = Keychain as jest.Mocked<typeof Keychain>;

describe('P1b: biometricAuth service & Keychain classification', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockMmKVStore.clear();
  });

  it('classifies BIOMETRY_CURRENT_SET invalidation, cancellation, lockout, and non-enrollment', () => {
    expect(
      classifyKeychainError(
        { message: 'KeyPermanentlyInvalidatedException: Key invalidated' },
        { hadExistingEnrollment: true },
      ).status,
    ).toBe('biometrics_changed');

    expect(
      classifyKeychainError({ message: 'code: 10, msg: User cancelled' })
        .status,
    ).toBe('cancelled');

    expect(
      classifyKeychainError({
        message: 'code: 7, msg: Too many attempts. Try again later.',
      }).status,
    ).toBe('lockout');

    expect(
      classifyKeychainError({
        message: 'code: 11, msg: No biometrics enrolled',
      }).status,
    ).toBe('not_enrolled');
  });

  it('requires hardware/enrollment and one verification read before enabling', async () => {
    mockedKeychain.getSupportedBiometryType.mockResolvedValueOnce(null);
    const unavailableResult = await biometricAuth.enableWithSession({
      accessToken: 'acc-1',
      refreshToken: 'ref-1',
      userId: 'u1',
    });
    expect(unavailableResult.success).toBe(false);
    expect(unavailableResult.status).toBe('not_enrolled');
    expect(biometricAuth.isEnabled()).toBe(false);

    mockedKeychain.getSupportedBiometryType.mockResolvedValue(
      'Fingerprint' as any,
    );
    const okResult = await biometricAuth.enableWithSession({
      accessToken: 'acc-1',
      refreshToken: 'ref-1',
      userId: 'u1',
    });
    expect(okResult.success).toBe(true);
    expect(mockedKeychain.setGenericPassword).toHaveBeenCalledWith(
      'u1',
      expect.any(String),
      expect.objectContaining({
        service: 'com.tripsplit.biometric.session',
        accessControl: 'BiometryCurrentSet',
      }),
    );
    expect(mockedKeychain.getGenericPassword).toHaveBeenCalled();
    expect(biometricAuth.isEnabled()).toBe(true);
  });

  it('handles KeyPermanentlyInvalidatedException during unlock by auto-disabling and flagging biometrics_changed', async () => {
    mockMmKVStore.set('biometricEnabled', true);
    mockedKeychain.getGenericPassword.mockRejectedValueOnce(
      new Error('android.security.keystore.KeyPermanentlyInvalidatedException'),
    );

    const res = await biometricAuth.authenticateWithResult();
    expect(res.success).toBe(false);
    expect(res.status).toBe('biometrics_changed');
    expect(res.message).toMatch(/Biometrics changed/i);
    expect(biometricAuth.isEnabled()).toBe(false);
    expect(biometricAuth.getReaskReason()).toBe('biometrics_invalidated');
  });

  it('tracks configurable lock timeout and security reset reasons', async () => {
    expect(biometricAuth.getLockTimeoutMs()).toBe(
      DEFAULT_BIOMETRIC_LOCK_TIMEOUT_MS,
    );
    biometricAuth.setLockTimeoutMs(300_000);
    expect(biometricAuth.getLockTimeoutMs()).toBe(300_000);

    mockMmKVStore.set('biometricEnabled', true);
    await biometricAuth.disableForSecurityChange('password_changed');
    expect(biometricAuth.isEnabled()).toBe(false);
    expect(biometricAuth.getReaskReason()).toBe('password_changed');

    biometricAuth.clearReaskReason();
    expect(biometricAuth.getReaskReason()).toBeUndefined();
    expect(storage.delete).toHaveBeenCalled();
  });
});

describe('P1b: useBiometricLock & BiometricLockOverlay', () => {
  let appStateListener: ((next: AppStateStatus) => void) | null = null;

  beforeEach(() => {
    jest.clearAllMocks();
    mockMmKVStore.clear();
    appStateListener = null;
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, fn) => {
      appStateListener = fn;
      return { remove: jest.fn() } as any;
    });
    useAuthStore.setState({
      user: { _id: 'u1', email: 'alice@example.com', hasPassword: true } as any,
      isAuthenticated: true,
      isInitialized: true,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('locks on launch when enabled and unlocks cleanly on biometric success', async () => {
    mockMmKVStore.set('biometricEnabled', true);
    const { result } = renderHook(() => useBiometricLock(true, true));

    await waitFor(() => {
      expect(result.current.isLockReady).toBe(true);
      expect(result.current.isLocked).toBe(true);
    });

    await act(async () => {
      const ok = await result.current.unlock();
      expect(ok).toBe(true);
    });

    expect(result.current.isLocked).toBe(false);
  });

  it('re-locks after background exceeds timeout but not after inactive system prompt bounce', async () => {
    mockMmKVStore.set('biometricEnabled', true);
    mockMmKVStore.set('biometric_lock_timeout_ms', 60_000);
    const nowSpy = jest.spyOn(Date, 'now').mockReturnValue(1_000_000);

    const { result } = renderHook(() => useBiometricLock(true, true));
    await waitFor(() => expect(result.current.isLockReady).toBe(true));

    await act(async () => {
      await result.current.unlock();
    });
    expect(result.current.isLocked).toBe(false);

    // Inactive -> Active should not re-lock
    act(() => {
      appStateListener?.('inactive');
      nowSpy.mockReturnValue(1_200_000);
      appStateListener?.('active');
    });
    expect(result.current.isLocked).toBe(false);

    // Short background < 60s should not re-lock
    act(() => {
      nowSpy.mockReturnValue(1_200_000);
      appStateListener?.('background');
      nowSpy.mockReturnValue(1_230_000);
      appStateListener?.('active');
    });
    expect(result.current.isLocked).toBe(false);

    // Long background >= 60s re-locks
    act(() => {
      nowSpy.mockReturnValue(1_300_000);
      appStateListener?.('background');
      nowSpy.mockReturnValue(1_400_000);
      appStateListener?.('active');
    });
    await waitFor(() => {
      expect(result.current.isLocked).toBe(true);
    });
  });

  it('renders invalidated biometrics message and password fallback on BiometricLockOverlay', async () => {
    const onUnlockBiometric = jest.fn(async () => true);
    const onUnlockPassword = jest.fn(async () => true);
    const onSignOut = jest.fn(async () => undefined);

    const { getByTestId, queryByTestId, getByText } = render(
      <ThemeProvider mode="dark">
        <BiometricLockOverlay
          visible
          isChecking={false}
          status="biometrics_changed"
          statusMessage="Biometrics changed, please sign in with your password."
          biometryLabel="Fingerprint"
          userEmail="alice@example.com"
          canUsePasswordFallback
          onUnlockBiometric={onUnlockBiometric}
          onUnlockPassword={onUnlockPassword}
          onSignOut={onSignOut}
        />
      </ThemeProvider>,
    );

    expect(getByText('Biometrics Changed')).toBeTruthy();
    expect(getByTestId('biometric-lock-message').props.children).toMatch(
      /Biometrics changed/i,
    );
    expect(onUnlockBiometric).not.toHaveBeenCalled();
    expect(queryByTestId('biometric-unlock-btn')).toBeNull();

    fireEvent.press(getByTestId('biometric-use-password-btn'));
    fireEvent.changeText(
      getByTestId('biometric-fallback-password-input'),
      'MySecret1!',
    );
    fireEvent.press(getByTestId('biometric-fallback-submit-btn'));

    await waitFor(() => {
      expect(onUnlockPassword).toHaveBeenCalledWith('MySecret1!');
    });
  });
});
