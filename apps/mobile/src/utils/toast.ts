import Toast from 'react-native-toast-message';
import { haptics } from './haptics';
import { normalizeApiError } from './error';
import type { ToastAction } from '../components/common/ToastConfig';

export interface ToastOptions {
  action?: ToastAction;
  visibilityTime?: number;
  onPress?: () => void;
}

/**
 * Standardized application-wide toast notification utility for Wakeru / TripSplit.
 * Integrates haptic feedback, action button triggers, and error normalization automatically.
 */
export const showToast = {
  success: (title: string, message?: string, options?: ToastOptions) => {
    try {
      haptics.success();
    } catch {}
    Toast.show({
      type: 'success',
      text1: title,
      text2: message,
      visibilityTime:
        options?.visibilityTime || (options?.action ? 5500 : 4000),
      autoHide: true,
      topOffset: 50,
      props: {
        action: options?.action,
      },
      onPress: options?.onPress,
    });
  },

  error: (title: string, message?: string, options?: ToastOptions) => {
    try {
      haptics.error();
    } catch {}
    Toast.show({
      type: 'error',
      text1: title,
      text2: message,
      visibilityTime: options?.visibilityTime || 5000,
      autoHide: true,
      topOffset: 50,
      props: {
        action: options?.action,
      },
      onPress: options?.onPress,
    });
  },

  warning: (title: string, message?: string, options?: ToastOptions) => {
    try {
      haptics.warning();
    } catch {}
    Toast.show({
      type: 'warning',
      text1: title,
      text2: message,
      visibilityTime: options?.visibilityTime || 4500,
      autoHide: true,
      topOffset: 50,
      props: {
        action: options?.action,
      },
      onPress: options?.onPress,
    });
  },

  info: (title: string, message?: string, options?: ToastOptions) => {
    try {
      haptics.light();
    } catch {}
    Toast.show({
      type: 'info',
      text1: title,
      text2: message,
      visibilityTime:
        options?.visibilityTime || (options?.action ? 5000 : 3500),
      autoHide: true,
      topOffset: 50,
      props: {
        action: options?.action,
      },
      onPress: options?.onPress,
    });
  },

  /**
   * Display an action-focused toast with explicit CTA button.
   */
  action: (
    type: 'success' | 'info' | 'warning' | 'error',
    title: string,
    message: string,
    action: ToastAction,
  ) => {
    const fn = showToast[type] || showToast.info;
    fn(title, message, { action });
  },

  /**
   * Display an error toast from any caught error or rejection.
   * Extracts clean, user-friendly copy and attaches suitable title.
   */
  fromError: (
    error: unknown,
    fallbackTitle = 'Action Failed',
    options?: ToastOptions,
  ) => {
    const normalized = normalizeApiError(error);
    const title = normalized.isPlanLimit
      ? 'Plan Limit Reached'
      : normalized.isNetworkError
        ? 'Connection Error'
        : normalized.isAuthError
          ? 'Authentication Required'
          : fallbackTitle;

    try {
      haptics.error();
    } catch {}
    Toast.show({
      type: 'error',
      text1: title,
      text2: normalized.message,
      visibilityTime: options?.visibilityTime || 5000,
      autoHide: true,
      topOffset: 50,
      props: {
        action: options?.action,
      },
      onPress: options?.onPress,
    });

    return normalized;
  },

  hide: () => {
    Toast.hide();
  },
};
