import { Linking, Platform } from 'react-native';
import * as Keychain from 'react-native-keychain';
import { storage } from '../../utils/storage';

const BIOMETRIC_ENABLED_KEY = 'biometricEnabled';
const BIOMETRIC_TIMEOUT_KEY = 'biometric_lock_timeout_ms';
const BIOMETRIC_REASK_REASON_KEY = 'biometric_reask_reason';
const BIOMETRIC_SERVICE = 'com.tripsplit.biometric.session';

export const DEFAULT_BIOMETRIC_LOCK_TIMEOUT_MS = 60 * 1000;

export const BIOMETRIC_TIMEOUT_OPTIONS = [
  { id: 'immediate', label: 'Immediately', valueMs: 0 },
  { id: '1m', label: 'After 1 minute', valueMs: 60 * 1000 },
  { id: '5m', label: 'After 5 minutes', valueMs: 5 * 60 * 1000 },
  { id: '15m', label: 'After 15 minutes', valueMs: 15 * 60 * 1000 },
] as const;

export type BiometricType = 'fingerprint' | 'face' | 'iris';

export type BiometricSecurityReason =
  'password_changed' | 'two_factor_changed' | 'biometrics_invalidated';

export type BiometricAuthStatus =
  | 'success'
  | 'cancelled'
  | 'lockout'
  | 'biometrics_changed'
  | 'not_enrolled'
  | 'unavailable'
  | 'failed';

export interface BiometricCapabilities {
  available: boolean;
  biometryType: Keychain.BIOMETRY_TYPE | string | null;
  label: string;
  supportedTypes: BiometricType[];
  passcodeAvailable: boolean;
  canCheckAuthentication: boolean;
}

export interface BiometricSessionPayload {
  accessToken: string;
  refreshToken?: string;
  userId?: string;
  enrolledAt?: string;
}

export interface BiometricAuthResult {
  success: boolean;
  status: BiometricAuthStatus;
  message?: string;
  session?: BiometricSessionPayload;
}

function getBiometryLabel(
  type: Keychain.BIOMETRY_TYPE | string | null,
): string {
  switch (type) {
    case Keychain.BIOMETRY_TYPE.FACE_ID:
      return 'Face ID';
    case Keychain.BIOMETRY_TYPE.TOUCH_ID:
      return 'Touch ID';
    case Keychain.BIOMETRY_TYPE.FACE:
      return 'Face Unlock';
    case Keychain.BIOMETRY_TYPE.FINGERPRINT:
      return 'Fingerprint';
    case Keychain.BIOMETRY_TYPE.IRIS:
      return 'Iris Scan';
    default:
      return 'Biometrics';
  }
}

function mapSupportedTypes(
  type: Keychain.BIOMETRY_TYPE | string | null,
): BiometricType[] {
  if (
    type === Keychain.BIOMETRY_TYPE.FINGERPRINT ||
    type === Keychain.BIOMETRY_TYPE.TOUCH_ID
  ) {
    return ['fingerprint'];
  }
  if (
    type === Keychain.BIOMETRY_TYPE.FACE ||
    type === Keychain.BIOMETRY_TYPE.FACE_ID
  ) {
    return ['face'];
  }
  if (type === Keychain.BIOMETRY_TYPE.IRIS) {
    return ['iris'];
  }
  return [];
}

/**
 * Maps react-native-keychain native exceptions (Android BiometricPrompt + iOS Keychain/LAContext)
 * into explicit, user-safe biometric error categories.
 */
export function classifyKeychainError(
  error: unknown,
  options?: { hadExistingEnrollment?: boolean },
): { status: BiometricAuthStatus; message: string } {
  const errObj = error as { code?: string | number; message?: string } | null;
  const codeStr = errObj?.code !== undefined ? String(errObj.code) : '';
  const msgStr = errObj?.message ? String(errObj.message) : '';
  const combined = `${codeStr} ${msgStr}`.toLowerCase();

  if (
    combined.includes('permanently invalidated') ||
    combined.includes('keypermanentlyinvalidated') ||
    combined.includes('key invalidated') ||
    combined.includes('biometry set') ||
    (options?.hadExistingEnrollment &&
      (combined.includes('e_crypto_failed') ||
        combined.includes('e_keystore_access_error') ||
        codeStr === '-25300' ||
        combined.includes('could not be found in the keychain')) &&
      !combined.includes('code: 5') &&
      !combined.includes('code: 7') &&
      !combined.includes('code: 9') &&
      !combined.includes('code: 10') &&
      !combined.includes('code: 11') &&
      !combined.includes('code: 12') &&
      !combined.includes('code: 13') &&
      !combined.includes('cancel') &&
      !combined.includes('lockout'))
  ) {
    return {
      status: 'biometrics_changed',
      message:
        'Biometrics changed on this device. Please sign in with your password.',
    };
  }

  if (
    combined.includes('code: 7') ||
    combined.includes('code: 9') ||
    combined.includes('lockout') ||
    combined.includes('too many attempts') ||
    codeStr === '-8'
  ) {
    return {
      status: 'lockout',
      message:
        'Too many failed biometric attempts. Wait a moment or use your password to unlock.',
    };
  }

  if (
    combined.includes('code: 10') ||
    combined.includes('code: 13') ||
    combined.includes('code: 5') ||
    combined.includes('user_canceled') ||
    combined.includes('user canceled') ||
    combined.includes('canceled') ||
    combined.includes('cancelled') ||
    codeStr === '-128' ||
    codeStr === '-2' ||
    codeStr === '-4'
  ) {
    return {
      status: 'cancelled',
      message: 'Biometric verification was cancelled.',
    };
  }

  if (
    combined.includes('code: 11') ||
    combined.includes('not enrolled') ||
    combined.includes('no biometrics') ||
    combined.includes('passcode not set') ||
    codeStr === '-7'
  ) {
    return {
      status: 'not_enrolled',
      message:
        'No biometrics are enrolled on this device. Add Face ID or Fingerprint in system Settings.',
    };
  }

  if (
    combined.includes('code: 12') ||
    combined.includes('code: 1') ||
    combined.includes('hardware not present') ||
    combined.includes('not available')
  ) {
    return {
      status: 'unavailable',
      message: 'Biometric hardware is currently unavailable on this device.',
    };
  }

  return {
    status: 'failed',
    message:
      'Could not verify your biometrics. Please try again or use your password.',
  };
}

function getBiometricKeychainOptions(
  promptTitle: string,
  promptSubtitle: string,
): Keychain.SetOptions & Keychain.GetOptions {
  return {
    service: BIOMETRIC_SERVICE,
    accessControl: Keychain.ACCESS_CONTROL.BIOMETRY_CURRENT_SET,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    authenticationPrompt: {
      title: promptTitle,
      subtitle: promptSubtitle,
      cancel: 'Cancel',
    },
  };
}

class BiometricAuth {
  async getCapabilities(): Promise<BiometricCapabilities> {
    try {
      const biometryType = await Keychain.getSupportedBiometryType();
      let passcodeAvailable = false;
      try {
        passcodeAvailable = await Keychain.isPasscodeAuthAvailable();
      } catch {}

      let canCheckAuthentication = Boolean(biometryType);
      if (Platform.OS === 'ios' && Keychain.canImplyAuthentication) {
        try {
          canCheckAuthentication = await Keychain.canImplyAuthentication({
            authenticationType: Keychain.AUTHENTICATION_TYPE.BIOMETRICS,
          });
        } catch {}
      }

      const available = Boolean(biometryType);
      return {
        available,
        biometryType,
        label: getBiometryLabel(biometryType),
        supportedTypes: mapSupportedTypes(biometryType),
        passcodeAvailable,
        canCheckAuthentication,
      };
    } catch {
      return {
        available: false,
        biometryType: null,
        label: 'Biometrics',
        supportedTypes: [],
        passcodeAvailable: false,
        canCheckAuthentication: false,
      };
    }
  }

  async isAvailable(): Promise<boolean> {
    const caps = await this.getCapabilities();
    return caps.available;
  }

  async getSupportedTypes(): Promise<string[]> {
    const caps = await this.getCapabilities();
    return caps.supportedTypes;
  }

  /**
   * Stores the current session tokens in hardware Keychain protected by BIOMETRY_CURRENT_SET
   * and immediately prompts biometric authentication once to verify unlocking works.
   */
  async enableWithSession(
    session?: BiometricSessionPayload,
  ): Promise<BiometricAuthResult> {
    const caps = await this.getCapabilities();
    if (!caps.available) {
      return {
        success: false,
        status: 'not_enrolled',
        message:
          'No Face ID or fingerprint is enrolled on this device. Enable biometrics in your device Settings first.',
      };
    }

    const payload: BiometricSessionPayload = session?.accessToken
      ? { ...session, enrolledAt: new Date().toISOString() }
      : {
          accessToken: 'biometric-session-verified',
          userId: session?.userId || 'active-user',
          enrolledAt: new Date().toISOString(),
        };

    const options = getBiometricKeychainOptions(
      `Enable ${caps.label}`,
      'Confirm your biometrics to protect TripSplit.',
    );

    try {
      await Keychain.resetGenericPassword({ service: BIOMETRIC_SERVICE }).catch(
        () => {},
      );
      await Keychain.setGenericPassword(
        payload.userId || 'tripsplit-session',
        JSON.stringify(payload),
        options,
      );

      // Read back immediately to verify Keystore/Secure Enclave unlock + user biometric approval
      const verified = await Keychain.getGenericPassword({
        ...options,
        authenticationPrompt: {
          title: `Verify ${caps.label}`,
          subtitle: 'Confirm once to turn on biometric unlock.',
          cancel: 'Cancel',
        },
      });

      if (!verified) {
        await Keychain.resetGenericPassword({
          service: BIOMETRIC_SERVICE,
        }).catch(() => {});
        return {
          success: false,
          status: 'failed',
          message: 'Biometric verification did not return saved credentials.',
        };
      }

      this.enable();
      return {
        success: true,
        status: 'success',
        session: payload,
      };
    } catch (error) {
      await Keychain.resetGenericPassword({ service: BIOMETRIC_SERVICE }).catch(
        () => {},
      );
      const classified = classifyKeychainError(error);
      return {
        success: false,
        status: classified.status,
        message: classified.message,
      };
    }
  }

  /**
   * Unlocks the biometric-gated Keychain credential on app launch or resume.
   * Detects BIOMETRY_CURRENT_SET invalidation, lockout, cancellation, and missing enrollment.
   */
  async authenticateWithResult(): Promise<BiometricAuthResult> {
    const caps = await this.getCapabilities();
    if (!caps.available) {
      return {
        success: false,
        status: 'not_enrolled',
        message:
          'Biometrics are unavailable or were removed on this device. Please sign in with your password.',
      };
    }

    const options = getBiometricKeychainOptions(
      'Unlock TripSplit',
      `Use ${caps.label} to access your TripSplit account.`,
    );

    try {
      const credentials = await Keychain.getGenericPassword(options);
      if (!credentials) {
        // Missing Keychain item when biometrics were marked enabled -> treat as invalidated/reset
        await this.disableForSecurityChange('biometrics_invalidated');
        return {
          success: false,
          status: 'biometrics_changed',
          message: 'Biometrics changed, please sign in with your password.',
        };
      }

      let parsedSession: BiometricSessionPayload | undefined;
      try {
        parsedSession = JSON.parse(
          credentials.password,
        ) as BiometricSessionPayload;
      } catch {
        parsedSession = undefined;
      }

      return {
        success: true,
        status: 'success',
        session: parsedSession,
      };
    } catch (error) {
      const classified = classifyKeychainError(error, {
        hadExistingEnrollment: this.isEnabled(),
      });
      if (classified.status === 'biometrics_changed') {
        await this.disableForSecurityChange('biometrics_invalidated');
      }
      return {
        success: false,
        status: classified.status,
        message: classified.message,
      };
    }
  }

  /** Legacy boolean helper retained for compatibility with simple callers. */
  async authenticate(): Promise<boolean> {
    const result = await this.authenticateWithResult();
    return result.success;
  }

  async openDeviceSecuritySettings(): Promise<void> {
    try {
      if (Platform.OS === 'android') {
        await Linking.sendIntent('android.settings.SECURITY_SETTINGS').catch(
          () => Linking.openSettings(),
        );
      } else {
        await Linking.openSettings();
      }
    } catch {}
  }

  isEnabled(): boolean {
    return storage.getBoolean(BIOMETRIC_ENABLED_KEY) || false;
  }

  enable(): void {
    storage.setBoolean(BIOMETRIC_ENABLED_KEY, true);
    storage.delete(BIOMETRIC_REASK_REASON_KEY);
  }

  disable(): void {
    storage.setBoolean(BIOMETRIC_ENABLED_KEY, false);
  }

  getLockTimeoutMs(): number {
    const saved = storage.getNumber(BIOMETRIC_TIMEOUT_KEY);
    return typeof saved === 'number' && saved >= 0
      ? saved
      : DEFAULT_BIOMETRIC_LOCK_TIMEOUT_MS;
  }

  setLockTimeoutMs(timeoutMs: number): void {
    storage.setNumber(BIOMETRIC_TIMEOUT_KEY, Math.max(0, timeoutMs));
  }

  getReaskReason(): BiometricSecurityReason | undefined {
    const val = storage.getString(BIOMETRIC_REASK_REASON_KEY);
    if (
      val === 'password_changed' ||
      val === 'two_factor_changed' ||
      val === 'biometrics_invalidated'
    ) {
      return val;
    }
    return undefined;
  }

  clearReaskReason(): void {
    storage.delete(BIOMETRIC_REASK_REASON_KEY);
  }

  async disableForSecurityChange(
    reason: BiometricSecurityReason | 'logout',
  ): Promise<void> {
    const wasEnabled = this.isEnabled();
    this.disable();
    await Keychain.resetGenericPassword({ service: BIOMETRIC_SERVICE }).catch(
      () => {},
    );
    await Keychain.resetGenericPassword().catch(() => {});
    if (reason === 'logout') {
      storage.delete(BIOMETRIC_REASK_REASON_KEY);
    } else if (wasEnabled || reason === 'biometrics_invalidated') {
      storage.setString(BIOMETRIC_REASK_REASON_KEY, reason);
    }
  }
}

export const biometricAuth = new BiometricAuth();
export default biometricAuth;
