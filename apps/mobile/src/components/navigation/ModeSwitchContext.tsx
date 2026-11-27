import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { router } from 'expo-router';
import {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  useAuthStore,
  getUserRoles,
  getUserActiveMode,
} from '../../stores/auth.store';
import { UserActiveMode } from '../../types/user.types';
import {
  MODE_FLIP_HALF_MS,
  resolveModeHomeRoute,
} from '../../utils/roleHelpers';
import { appAlert } from '../../utils/dialog';
import { haptics } from '../../utils/haptics';
import { normalizeApiError } from '../../utils/error';

interface ModeFlipContextValue {
  activeMode: UserActiveMode;
  hasVendorRole: boolean;
  isFlipping: boolean;
  flipAnimatedStyle?: ReturnType<typeof useAnimatedStyle>;
  switchModeWithFlip: (targetMode: UserActiveMode) => void;
}

const ModeFlipContext = createContext<ModeFlipContextValue | null>(null);

export function ModeFlipProvider({ children }: { children: React.ReactNode }) {
  const user = useAuthStore(s => s.user);
  const switchActiveMode = useAuthStore(s => s.switchActiveMode);
  const reducedMotion = useReducedMotion();

  const hasVendorRole = getUserRoles(user).includes('vendor');
  const activeMode = getUserActiveMode(user);

  const [isFlipping, setIsFlipping] = useState(false);
  const isFlippingRef = useRef(false);

  const rotateY = useSharedValue(0);
  const opacity = useSharedValue(1);

  const flipAnimatedStyle = useAnimatedStyle(() => {
    if (reducedMotion) {
      return {
        opacity: opacity.value,
      };
    }
    return {
      opacity: opacity.value,
      transform: [{ perspective: 1200 }, { rotateY: `${rotateY.value}deg` }],
    };
  });

  const finishFlip = useCallback(() => {
    isFlippingRef.current = false;
    setIsFlipping(false);
  }, []);

  const performMidpointSwap = useCallback(
    (targetMode: UserActiveMode) => {
      const targetRoute = resolveModeHomeRoute(targetMode);
      router.replace(targetRoute as any);

      switchActiveMode(targetMode).catch(err => {
        const normalized = normalizeApiError(err);
        if (normalized.code === 'VENDOR_ROLE_REQUIRED') {
          router.replace('/(app)/vendor' as any);
        } else {
          appAlert(
            'Could not sync mode',
            normalized.message || 'Please check your connection.',
          );
        }
      });
    },
    [switchActiveMode],
  );

  const switchModeWithFlip = useCallback(
    (targetMode: UserActiveMode) => {
      if (isFlippingRef.current) return;

      haptics.selection();

      if (targetMode === 'vendor' && !hasVendorRole) {
        router.push('/(app)/vendor' as any);
        return;
      }

      if (targetMode === activeMode) {
        const homeRoute = resolveModeHomeRoute(targetMode);
        router.replace(homeRoute as any);
        return;
      }

      isFlippingRef.current = true;
      setIsFlipping(true);

      if (reducedMotion) {
        opacity.value = withTiming(
          0.15,
          { duration: 110, easing: Easing.in(Easing.quad) },
          finished => {
            if (!finished) {
              runOnJS(finishFlip)();
              return;
            }
            runOnJS(performMidpointSwap)(targetMode);
            opacity.value = withTiming(
              1,
              { duration: 130, easing: Easing.out(Easing.quad) },
              () => {
                runOnJS(finishFlip)();
              },
            );
          },
        );
        return;
      }

      opacity.value = withTiming(0.12, {
        duration: MODE_FLIP_HALF_MS,
        easing: Easing.in(Easing.cubic),
      });

      rotateY.value = withTiming(
        90,
        { duration: MODE_FLIP_HALF_MS, easing: Easing.in(Easing.cubic) },
        finished => {
          if (!finished) {
            rotateY.value = 0;
            opacity.value = 1;
            runOnJS(finishFlip)();
            return;
          }

          runOnJS(performMidpointSwap)(targetMode);
          rotateY.value = -90;

          opacity.value = withTiming(1, {
            duration: MODE_FLIP_HALF_MS,
            easing: Easing.out(Easing.cubic),
          });
          rotateY.value = withTiming(
            0,
            { duration: MODE_FLIP_HALF_MS, easing: Easing.out(Easing.cubic) },
            () => {
              runOnJS(finishFlip)();
            },
          );
        },
      );
    },
    [
      activeMode,
      finishFlip,
      hasVendorRole,
      opacity,
      performMidpointSwap,
      reducedMotion,
      rotateY,
    ],
  );

  const value = useMemo<ModeFlipContextValue>(
    () => ({
      activeMode,
      hasVendorRole,
      isFlipping,
      flipAnimatedStyle,
      switchModeWithFlip,
    }),
    [
      activeMode,
      hasVendorRole,
      isFlipping,
      flipAnimatedStyle,
      switchModeWithFlip,
    ],
  );

  return (
    <ModeFlipContext.Provider value={value}>
      {children}
    </ModeFlipContext.Provider>
  );
}

export function useModeFlip(): ModeFlipContextValue {
  const ctx = useContext(ModeFlipContext);
  const user = useAuthStore(s => s.user);
  const switchActiveMode = useAuthStore(s => s.switchActiveMode);

  if (ctx) return ctx;

  const hasVendorRole = getUserRoles(user).includes('vendor');
  const activeMode = getUserActiveMode(user);
  return {
    activeMode,
    hasVendorRole,
    isFlipping: false,
    flipAnimatedStyle: undefined,
    switchModeWithFlip: targetMode => {
      haptics.selection();
      if (targetMode === 'vendor' && !hasVendorRole) {
        router.push('/(app)/vendor' as any);
        return;
      }
      router.replace(resolveModeHomeRoute(targetMode) as any);
      switchActiveMode(targetMode).catch(() => {});
    },
  };
}
