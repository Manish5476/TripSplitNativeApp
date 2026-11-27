import React from 'react';
import { Share } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { ThemeProvider } from '@tripsplit/design-system';
import Clipboard from '@react-native-clipboard/clipboard';
import { router } from 'expo-router';

import TwoFactorChallengeScreen from '../../src/app/(auth)/two-factor';
import TwoFactorSettingsScreen from '../../src/app/(app)/profile/two-factor';
import { TwoFactorCodeInput } from '../../src/components/security/TwoFactorCodeInput';
import { mapPathToRoute } from '../../src/navigation/route-mapper';
import { authApi } from '../../src/services/api/auth.api';
import { biometricAuth } from '../../src/services/biometrics/biometricAuth';
import { useAuthStore } from '../../src/stores/auth.store';
import { normalizeApiError } from '../../src/utils/error';

jest.mock('@react-navigation/native', () => ({
  createNavigationContainerRef: () => ({
    isReady: () => false,
    navigate: () => undefined,
    reset: () => undefined,
    canGoBack: () => false,
    goBack: () => undefined,
  }),
}));

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    back: jest.fn(),
    replace: jest.fn(),
    canGoBack: jest.fn(() => true),
  },
  useLocalSearchParams: jest.fn(() => ({})),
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

jest.mock('@react-native-clipboard/clipboard', () => ({
  __esModule: true,
  default: {
    setString: jest.fn(),
    getString: jest.fn(async () => ''),
  },
}));

jest.mock('react-native-qrcode-svg', () => {
  return function MockQRCode(props: { value: string }) {
    const { Text: RNText } = require('react-native');
    return <RNText testID="mock-qr-code">{props.value}</RNText>;
  };
});

jest.mock('../../src/components/ui/GlobalBackground', () => ({
  GlobalBackground: ({ children }: { children: React.ReactNode }) => {
    const { View: RNView } = require('react-native');
    return <RNView style={{ flex: 1 }}>{children}</RNView>;
  },
}));

jest.mock('../../src/components/common/AppIcon', () => {
  return function MockAppIcon({ name }: { name: string }) {
    const { Text: RNText } = require('react-native');
    return <RNText>{name}</RNText>;
  };
});

jest.mock('../../src/utils/haptics', () => ({
  haptics: {
    light: jest.fn(),
    medium: jest.fn(),
    heavy: jest.fn(),
    selection: jest.fn(),
    success: jest.fn(),
    error: jest.fn(),
    warning: jest.fn(),
  },
}));

jest.mock('../../src/utils/toast', () => ({
  showToast: {
    success: jest.fn(),
    error: jest.fn(),
    warning: jest.fn(),
    info: jest.fn(),
  },
}));

jest.mock('../../src/services/biometrics/biometricAuth', () => ({
  biometricAuth: {
    isEnabled: jest.fn(() => true),
    disableForSecurityChange: jest.fn(async () => undefined),
  },
}));

jest.mock('../../src/services/api/auth.api', () => ({
  authApi: {
    get2FAStatus: jest.fn(),
    setup2FA: jest.fn(),
    confirm2FA: jest.fn(),
    disable2FA: jest.fn(),
    regenerate2FABackupCodes: jest.fn(),
  },
}));

jest.mock('../../src/stores/auth.store', () => ({
  useAuthStore: jest.fn(),
}));

const mockedUseAuthStore = useAuthStore as unknown as jest.Mock;
const mockedAuthApi = authApi as jest.Mocked<typeof authApi>;

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider mode="dark">{ui}</ThemeProvider>);
}

describe('P1c: Two-Factor Route Mapping & Error Normalization', () => {
  it('maps 2FA challenge and settings paths cleanly', () => {
    expect(mapPathToRoute('/(auth)/two-factor')).toEqual({
      name: 'TwoFactorChallenge',
      params: {},
    });
    expect(mapPathToRoute('/(app)/profile/two-factor')).toEqual({
      name: 'TwoFactorSettings',
      params: {},
    });
  });

  it('normalizes 2FA server error codes including clock drift and lockout', () => {
    const drift = normalizeApiError({
      response: { data: { code: 'CLOCK_DRIFT_DETECTED' }, status: 401 },
    });
    expect(drift.message).toMatch(/clock|time/i);

    const replay = normalizeApiError({
      response: { data: { code: 'CODE_REPLAYED' }, status: 401 },
    });
    expect(replay.message).toMatch(/already used/i);

    const locked = normalizeApiError({
      response: { data: { code: 'TWO_FA_LOCKED' }, status: 429 },
    });
    expect(locked.message).toMatch(/15 minutes/i);

    const expired = normalizeApiError({
      response: { data: { code: 'PENDING_2FA_EXPIRED' }, status: 401 },
    });
    expect(expired.message).toMatch(/expired/i);
  });
});

describe('P1c: TwoFactorCodeInput', () => {
  it('disables SMS OTP autofill, supports paste, and auto-submits on the 6th digit', () => {
    const onChange = jest.fn();
    const onComplete = jest.fn();

    const { getByTestId } = renderWithTheme(
      <TwoFactorCodeInput
        value=""
        onChange={onChange}
        onComplete={onComplete}
        testID="otp-test"
      />,
    );

    const input = getByTestId('otp-test');
    expect(input.props.autoComplete).toBe('off');
    expect(input.props.textContentType).toBe('none');
    expect(input.props.importantForAutofill).toBe('no');

    // Simulate pasting formatted code "123 456"
    fireEvent.changeText(input, '123 456');
    expect(onChange).toHaveBeenCalledWith('123456');
    expect(onComplete).toHaveBeenCalledWith('123456');
  });
});

describe('P1c: TwoFactorChallengeScreen (Login Flow)', () => {
  const mockVerifyTwoFactorLogin = jest.fn();
  const mockCancelPendingTwoFactor = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockedUseAuthStore.mockReturnValue({
      pending2fa: {
        token: 'pending-jwt',
        email: 'alice@tripsplit.app',
        method: 'password',
      },
      verifyTwoFactorLogin: mockVerifyTwoFactorLogin,
      cancelPendingTwoFactor: mockCancelPendingTwoFactor,
      clearError: jest.fn(),
    });
  });

  it('auto-submits 6-digit TOTP code and routes to dashboard on success', async () => {
    mockVerifyTwoFactorLogin.mockResolvedValue({
      user: { _id: 'u1', hasPassword: true },
      usedBackupCode: false,
      backupCodesRemaining: 10,
    });

    const { getByTestId, queryByText } = renderWithTheme(
      <TwoFactorChallengeScreen />,
    );

    expect(queryByText(/alice@tripsplit\.app/)).toBeTruthy();

    fireEvent.changeText(getByTestId('two-factor-challenge-otp'), '654321');

    await waitFor(() => {
      expect(mockVerifyTwoFactorLogin).toHaveBeenCalledWith('654321', {
        isBackupCode: false,
      });
    });

    expect(router.replace).toHaveBeenCalledWith('/(app)/(tabs)/dashboard');
  });

  it('supports switching to a backup recovery code and shows clock drift help on error', async () => {
    mockVerifyTwoFactorLogin.mockRejectedValueOnce({
      response: { status: 401, data: { code: 'CLOCK_DRIFT_DETECTED' } },
    });

    const { getByTestId, findByText } = renderWithTheme(
      <TwoFactorChallengeScreen />,
    );

    fireEvent.changeText(getByTestId('two-factor-challenge-otp'), '111222');

    expect(await findByText(/Codes change every 30 seconds/i)).toBeTruthy();

    fireEvent.press(getByTestId('two-factor-toggle-backup-btn'));
    fireEvent.changeText(getByTestId('two-factor-backup-input'), 'ABCD-1234');
    mockVerifyTwoFactorLogin.mockResolvedValueOnce({
      user: { _id: 'u1', hasPassword: true },
      usedBackupCode: true,
      backupCodesRemaining: 2,
    });

    fireEvent.press(getByTestId('two-factor-submit-btn'));

    await waitFor(() => {
      expect(mockVerifyTwoFactorLogin).toHaveBeenLastCalledWith('ABCD-1234', {
        isBackupCode: true,
      });
    });
  });
});

describe('P1c: TwoFactorSettingsScreen (Setup, Backup Codes, Disable)', () => {
  const mockSetUser = jest.fn();
  const mockReauth = jest.fn(async () => 'fresh-reauth-token');

  beforeEach(() => {
    jest.clearAllMocks();
    jest
      .spyOn(Share, 'share')
      .mockResolvedValue({ action: 'sharedAction' } as any);
  });

  it('walks through QR enrollment, key copy, verification, one-time backup codes, and biometric reset', async () => {
    mockedUseAuthStore.mockReturnValue({
      user: {
        _id: 'u1',
        email: 'alice@tripsplit.app',
        hasPassword: true,
        twoFactorEnabled: false,
        twoFactorBackupCodesRemaining: 0,
      },
      setUser: mockSetUser,
      reauthenticateForSensitiveAction: mockReauth,
    });
    mockedAuthApi.get2FAStatus.mockResolvedValue({
      success: true,
      data: { enabled: false, enabledAt: null, backupCodesRemaining: 0 },
    } as any);
    mockedAuthApi.setup2FA.mockResolvedValue({
      success: true,
      data: {
        otpauthUri:
          'otpauth://totp/TripSplit:alice%40tripsplit.app?secret=JBSWY3DPEHPK3PXP&issuer=TripSplit',
        manualKey: 'JBSWY3DPEHPK3PXP',
        issuer: 'TripSplit',
        accountEmail: 'alice@tripsplit.app',
        qrCodeDataUrl: 'data:image/png;base64,abc',
      },
    } as any);
    mockedAuthApi.confirm2FA.mockResolvedValue({
      success: true,
      data: {
        user: {
          _id: 'u1',
          twoFactorEnabled: true,
          twoFactorEnabledAt: '2026-11-27T02:00:00.000Z',
          twoFactorBackupCodesRemaining: 10,
        },
        backupCodes: [
          'AAAA-1111',
          'BBBB-2222',
          'CCCC-3333',
          'DDDD-4444',
          'EEEE-5555',
          'FFFF-6666',
          'GGGG-7777',
          'HHHH-8888',
          'JJJJ-9999',
          'KKKK-2345',
        ],
      },
    } as any);

    const { getByTestId, findByTestId, getByText } = renderWithTheme(
      <TwoFactorSettingsScreen />,
    );

    expect(getByTestId('two-factor-status-badge')).toHaveTextContent('Off');

    fireEvent.press(getByTestId('two-factor-start-setup-btn'));

    const qr = await findByTestId('mock-qr-code');
    expect(qr).toHaveTextContent(
      /otpauth:\/\/totp\/TripSplit:alice%40tripsplit\.app/,
    );

    fireEvent.press(getByTestId('two-factor-copy-key-btn'));
    expect(Clipboard.setString).toHaveBeenCalledWith('JBSWY3DPEHPK3PXP');

    fireEvent.changeText(getByTestId('two-factor-setup-otp'), '123456');

    await waitFor(() => {
      expect(mockedAuthApi.confirm2FA).toHaveBeenCalledWith({ code: '123456' });
      expect(biometricAuth.disableForSecurityChange).toHaveBeenCalledWith(
        'two_factor_changed',
      );
    });

    const grid = await findByTestId('two-factor-backup-grid');
    expect(grid).toBeTruthy();
    expect(getByText('AAAA-1111')).toBeTruthy();
    expect(getByText('KKKK-2345')).toBeTruthy();

    fireEvent.press(getByTestId('two-factor-copy-backup-btn'));
    expect(Clipboard.setString).toHaveBeenCalledWith(
      expect.stringContaining('AAAA-1111'),
    );

    fireEvent.press(getByTestId('two-factor-done-backup-btn'));
    expect(getByTestId('two-factor-status-badge')).toHaveTextContent('On');
  });

  it('requires re-auth + code to disable 2FA and resets biometrics', async () => {
    mockedUseAuthStore.mockReturnValue({
      user: {
        _id: 'u1',
        email: 'alice@tripsplit.app',
        hasPassword: true,
        twoFactorEnabled: true,
        twoFactorEnabledAt: '2026-11-27T02:00:00.000Z',
        twoFactorBackupCodesRemaining: 8,
      },
      setUser: mockSetUser,
      reauthenticateForSensitiveAction: mockReauth,
    });
    mockedAuthApi.get2FAStatus.mockResolvedValue({
      success: true,
      data: {
        enabled: true,
        enabledAt: '2026-11-27T02:00:00.000Z',
        backupCodesRemaining: 8,
      },
    } as any);
    mockedAuthApi.disable2FA.mockResolvedValue({
      success: true,
      data: {
        user: {
          _id: 'u1',
          twoFactorEnabled: false,
          twoFactorBackupCodesRemaining: 0,
        },
      },
    } as any);

    const { getByTestId, findByTestId } = renderWithTheme(
      <TwoFactorSettingsScreen />,
    );

    expect(getByTestId('two-factor-status-badge')).toHaveTextContent('On');
    expect(await findByTestId('two-factor-backup-remaining')).toHaveTextContent(
      /8 of 10/,
    );

    fireEvent.press(getByTestId('two-factor-open-disable-btn'));
    fireEvent.changeText(
      getByTestId('two-factor-reauth-password-input'),
      'CurrentPass#1',
    );
    fireEvent.changeText(getByTestId('two-factor-sensitive-otp'), '987654');
    fireEvent.press(getByTestId('two-factor-sensitive-submit-btn'));

    await waitFor(() => {
      expect(mockReauth).toHaveBeenCalledWith('CurrentPass#1');
      expect(mockedAuthApi.disable2FA).toHaveBeenCalledWith({
        idToken: 'fresh-reauth-token',
        code: '987654',
        isBackupCode: false,
      });
      expect(biometricAuth.disableForSecurityChange).toHaveBeenCalledWith(
        'two_factor_changed',
      );
    });
  });
});
