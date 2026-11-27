import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { ThemeProvider } from '@tripsplit/design-system';

import PasswordForm from '../../src/components/security/PasswordForm';
import { mapPathToRoute } from '../../src/navigation/route-mapper';
import { useAuthStore } from '../../src/stores/auth.store';
import { normalizeApiError } from '../../src/utils/error';
import {
  evaluatePasswordStrength,
  validatePasswordForm,
} from '../../src/utils/passwordStrength';
import { showToast } from '../../src/utils/toast';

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

jest.mock('@react-native-firebase/auth', () => {
  const fn = jest.fn(() => ({
    currentUser: {
      uid: 'fb-uid-1',
      email: 'alice@example.com',
      getIdTokenResult: jest.fn(async () => ({
        authTime: new Date().toISOString(),
      })),
    },
  }));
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
    isEnabled: jest.fn(() => false),
    disableForSecurityChange: jest.fn(async () => undefined),
  },
}));

jest.mock('../../src/stores/auth.store', () => ({
  useAuthStore: jest.fn(),
}));

const mockedUseAuthStore = useAuthStore as unknown as jest.Mock;

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider mode="dark">{ui}</ThemeProvider>);
}

describe('P1a: password strength & validation rules', () => {
  it('enforces minimum 8 characters and scores complexity accurately', () => {
    expect(evaluatePasswordStrength('').level).toBe('empty');
    expect(evaluatePasswordStrength('Ab1!').level).toBe('weak');
    expect(evaluatePasswordStrength('Ab1!').checks.minLength).toBe(false);
    expect(evaluatePasswordStrength('        ').checks.minLength).toBe(false);

    const fair = evaluatePasswordStrength('password1');
    expect(fair.checks.minLength).toBe(true);
    expect(['fair', 'good']).toContain(fair.level);

    const strong = evaluatePasswordStrength('Travel#2026Go!');
    expect(strong.level).toBe('strong');
    expect(strong.score).toBe(4);
  });

  it('validates mismatch, weak length, and same-password restrictions', () => {
    const tooShort = validatePasswordForm({
      mode: 'set',
      newPassword: 'short',
      confirmPassword: 'short',
    });
    expect(tooShort.valid).toBe(false);
    expect(tooShort.errors.newPassword).toMatch(/at least 8 characters/i);

    const mismatch = validatePasswordForm({
      mode: 'set',
      newPassword: 'ValidPassword1!',
      confirmPassword: 'OtherPassword1!',
    });
    expect(mismatch.valid).toBe(false);
    expect(mismatch.errors.confirmPassword).toMatch(/do not match/i);

    const samePassword = validatePasswordForm({
      mode: 'change',
      currentPassword: 'SamePassword1!',
      newPassword: 'SamePassword1!',
      confirmPassword: 'SamePassword1!',
    });
    expect(samePassword.valid).toBe(false);
    expect(samePassword.errors.newPassword).toMatch(/different/i);

    const validChange = validatePasswordForm({
      mode: 'change',
      currentPassword: 'OldPassword1!',
      newPassword: 'NewPassword2@',
      confirmPassword: 'NewPassword2@',
    });
    expect(validChange.valid).toBe(true);
    expect(validChange.errors).toEqual({});
  });
});

describe('P1a: password error normalization & route mapping', () => {
  it('maps server and Firebase password error codes to friendly messages', () => {
    expect(
      normalizeApiError({ statusCode: 429, code: 'PASSWORD_RATE_LIMITED' })
        .message,
    ).toMatch(/wait 15 minutes/i);
    expect(
      normalizeApiError({ statusCode: 401, code: 'REAUTH_REQUIRED' }).message,
    ).toMatch(/re-verify your identity/i);
    expect(
      normalizeApiError({ statusCode: 409, code: 'PASSWORD_ALREADY_SET' })
        .message,
    ).toMatch(/Change Password/i);
    expect(
      normalizeApiError({ code: 'auth/requires-recent-login' }).message,
    ).toMatch(/verify your identity/i);
    expect(normalizeApiError({ code: 'auth/weak-password' }).message).toMatch(
      /8 characters/i,
    );
  });

  it('routes SetPassword and ChangePassword stack paths cleanly', () => {
    expect(mapPathToRoute('/(auth)/set-password').name).toBe('SetPassword');
    expect(mapPathToRoute('/set-password').name).toBe('SetPassword');
    expect(mapPathToRoute('/(app)/profile/change-password').name).toBe(
      'ChangePassword',
    );
  });
});

describe('P1a: PasswordForm UI flows', () => {
  const setPasswordMock = jest.fn();
  const changePasswordMock = jest.fn();
  const clearErrorMock = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockedUseAuthStore.mockReturnValue({
      user: { _id: 'u1', email: 'alice@example.com', hasPassword: false },
      setPassword: setPasswordMock,
      changePassword: changePasswordMock,
      clearError: clearErrorMock,
    });
  });

  it('disables submit until valid in Set Password mode and submits with signOutOtherDevices', async () => {
    setPasswordMock.mockResolvedValueOnce(undefined);
    const onSuccess = jest.fn();

    const { getByTestId, findByText } = renderWithTheme(
      <PasswordForm mode="set" onSuccess={onSuccess} />,
    );

    expect(await findByText('Recent sign-in verified')).toBeTruthy();

    const submitBtn = getByTestId('password-submit-btn');
    expect(submitBtn.props.accessibilityState?.disabled).toBe(true);

    fireEvent.changeText(getByTestId('password-new-input'), '1234');
    expect(getByTestId('password-new-input-error').props.children).toMatch(
      /at least 8 characters/i,
    );

    fireEvent.changeText(getByTestId('password-new-input'), 'StrongPass1!');
    fireEvent.changeText(getByTestId('password-confirm-input'), 'StrongPass1!');

    expect(getByTestId('password-strength-label').props.children).toBe(
      'Strong',
    );
    expect(submitBtn.props.accessibilityState?.disabled).toBe(false);

    fireEvent.press(submitBtn);

    await waitFor(() => {
      expect(setPasswordMock).toHaveBeenCalledWith('StrongPass1!', {
        signOutOtherDevices: true,
      });
      expect(showToast.success).toHaveBeenCalled();
      expect(onSuccess).toHaveBeenCalledTimes(1);
    });
  });

  it('supports Change Password mode, visibility toggles, and maps server errors', async () => {
    changePasswordMock.mockRejectedValueOnce({
      statusCode: 401,
      code: 'auth/wrong-password',
      message: 'wrong',
    });

    const { getByTestId, findByTestId } = renderWithTheme(
      <PasswordForm mode="change" onSuccess={jest.fn()} onBack={jest.fn()} />,
    );

    const currentInput = getByTestId('password-current-input');
    expect(currentInput.props.secureTextEntry).toBe(true);
    fireEvent.press(getByTestId('password-current-toggle'));
    expect(getByTestId('password-current-input').props.secureTextEntry).toBe(
      false,
    );

    fireEvent.changeText(currentInput, 'OldPassword1!');
    fireEvent.changeText(getByTestId('password-new-input'), 'NewStrong9@');
    fireEvent.changeText(getByTestId('password-confirm-input'), 'NewStrong9@');
    fireEvent(
      getByTestId('password-signout-others-switch'),
      'valueChange',
      false,
    );

    fireEvent.press(getByTestId('password-submit-btn'));

    await waitFor(() => {
      expect(changePasswordMock).toHaveBeenCalledWith(
        'OldPassword1!',
        'NewStrong9@',
        { signOutOtherDevices: false },
      );
    });

    const errBanner = await findByTestId('password-submit-error');
    expect(errBanner.props.children).toMatch(/incorrect/i);
    expect(showToast.error).toHaveBeenCalled();
  });

  it('shows biometric reset warning when biometrics are enabled', async () => {
    const {
      biometricAuth,
    } = require('../../src/services/biometrics/biometricAuth');
    biometricAuth.isEnabled.mockReturnValue(true);

    const { findByText } = renderWithTheme(
      <PasswordForm mode="set" onSuccess={jest.fn()} />,
    );

    expect(
      await findByText(/Biometric unlock will be disabled after saving/i),
    ).toBeTruthy();
  });
});
