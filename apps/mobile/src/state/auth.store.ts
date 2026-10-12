import { create } from 'zustand';
import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { authApi, usersApi } from '@/services/api';
import { storage } from '@/core/storage';
import { IUser } from '@/types/user.types';
import { TokenPair } from '@/types/auth.types';
import { config } from '@/config';
import { useThemeStore } from './theme.store';
import { validateRegistrationAntiSpam } from '@/utils/antiSpam';
import { normalizeApiError } from '@/utils/error';

try {
  GoogleSignin.configure({
    webClientId:
      config.GOOGLE_WEB_CLIENT_ID ||
      '160556151707-fec35bma6jit6l91d6r3k7fimsuoer39.apps.googleusercontent.com',
    offlineAccess: false,
  });
} catch (e) {
  console.warn('GoogleSignin configure warning:', e);
}

const fetchAndApplyPreferences = async () => {
  try {
    const response = await usersApi.getPreferences();
    if (response.success && response.data) {
      const prefs = (response.data as any).preferences || response.data;
      if (prefs.appearance || prefs.theme) {
        useThemeStore
          .getState()
          .hydrateFromBackend(prefs.appearance, prefs.theme);
      }
    }
  } catch {
    // Keep current local appearance if preferences read fails
  }
};

export interface AuthStore {
  user: IUser | null;
  tokens: TokenPair | null;
  firebaseUser: any | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;

  initialize: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (
    email: string,
    password: string,
    displayName: string,
    phoneNumber: string,
  ) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithGoogleIdToken: (idToken: string) => Promise<void>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  changePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<void>;
  setPassword: (password: string) => Promise<void>;
  updateProfile: (data: Partial<IUser>) => Promise<void>;
  setUpiId: (upiId: string) => Promise<void>;
  verifyUpi: () => Promise<boolean>;
  clearError: () => void;
  setUser: (user: IUser | null) => void;
  resendVerificationEmail: (email?: string) => Promise<void>;
  reloadFirebaseUser: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  tokens: null,
  firebaseUser: null,
  isAuthenticated: false,
  isLoading: true,
  isInitialized: false,
  error: null,

  initialize: async () => {
    try {
      set({ isLoading: true, error: null });
      const storedTokens = await storage.getTokens();

      if (storedTokens && storedTokens.accessToken) {
        const tokenPair: TokenPair = {
          accessToken: storedTokens.accessToken,
          refreshToken: storedTokens.refreshToken || '',
        };
        set({ tokens: tokenPair });

        try {
          const response = await authApi.getProfile();
          if (response.success && response.data?.user) {
            storage.setObject('cached_user', response.data.user);
            set({
              user: response.data.user,
              isAuthenticated: true,
              isLoading: false,
              isInitialized: true,
            });
            fetchAndApplyPreferences();
            return;
          }
        } catch (profileError: any) {
          const status =
            profileError?.response?.status || profileError?.statusCode;
          if (status === 401 && storedTokens.refreshToken) {
            try {
              const refreshResponse = await authApi.refreshToken(
                storedTokens.refreshToken,
              );
              if (refreshResponse.success && refreshResponse.data) {
                await storage.saveTokens(refreshResponse.data);
                set({ tokens: refreshResponse.data });

                const profileResponse = await authApi.getProfile();
                if (profileResponse.success && profileResponse.data?.user) {
                  storage.setObject('cached_user', profileResponse.data.user);
                  set({
                    user: profileResponse.data.user,
                    isAuthenticated: true,
                    isLoading: false,
                    isInitialized: true,
                  });
                  fetchAndApplyPreferences();
                  return;
                }
              }
            } catch (refreshErr: any) {
              const refreshStatus =
                refreshErr?.response?.status || refreshErr?.statusCode;
              if (refreshStatus === 401 || refreshStatus === 403) {
                await storage.clearTokens();
                storage.delete('cached_user');
              } else {
                const cachedUser = storage.getObject<IUser>('cached_user');
                if (cachedUser) {
                  set({
                    user: cachedUser,
                    isAuthenticated: true,
                    isLoading: false,
                    isInitialized: true,
                  });
                  return;
                }
              }
            }
          } else {
            const cachedUser = storage.getObject<IUser>('cached_user');
            if (cachedUser) {
              set({
                user: cachedUser,
                isAuthenticated: true,
                isLoading: false,
                isInitialized: true,
              });
              return;
            }
          }
        }
      }

      set({
        user: null,
        tokens: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
      });
    } catch {
      set({
        isLoading: false,
        isInitialized: true,
        error: 'Failed to initialize auth',
      });
    }
  },

  loginWithEmail: async (email: string, password: string) => {
    try {
      set({ isLoading: true, error: null });

      const userCredential = await auth().signInWithEmailAndPassword(
        email,
        password,
      );
      try {
        await userCredential.user.reload();
      } catch {}

      if (!userCredential.user.emailVerified) {
        try {
          await userCredential.user.sendEmailVerification();
        } catch {}
        await auth().signOut();
        set({
          user: null,
          tokens: null,
          firebaseUser: null,
          isAuthenticated: false,
          isLoading: false,
        });
        const verifyErr: any = new Error(
          'Please verify your email address before logging in. We have sent a fresh verification link to your inbox.',
        );
        verifyErr.code = 'EMAIL_NOT_VERIFIED';
        verifyErr.email = email;
        throw verifyErr;
      }

      const idToken = await userCredential.user.getIdToken(true);

      const response = await authApi.login(idToken);
      if (response.success && response.data) {
        const { user, tokens } = response.data;
        await storage.saveTokens(tokens);
        storage.setObject('cached_user', user);

        set({
          user,
          tokens,
          firebaseUser: userCredential.user,
          isAuthenticated: true,
          isLoading: false,
        });
        fetchAndApplyPreferences();
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error: any) {
      const normalized = normalizeApiError(error);
      set({
        isLoading: false,
        error: normalized.message,
      });
      throw error;
    }
  },

  registerWithEmail: async (
    email: string,
    password: string,
    displayName: string,
    phoneNumber: string,
  ) => {
    let createdFirebaseUser: any = null;
    try {
      set({ isLoading: true, error: null });

      const antiSpam = validateRegistrationAntiSpam(
        email,
        displayName,
        password,
      );
      if (!antiSpam.valid) {
        throw new Error(
          antiSpam.error || 'Registration failed anti-spam validation.',
        );
      }

      const userCredential = await auth().createUserWithEmailAndPassword(
        email,
        password,
      );
      createdFirebaseUser = userCredential.user;
      const idToken = await createdFirebaseUser.getIdToken(true);

      const response = await authApi.register(idToken, {
        displayName,
        phoneNumber: phoneNumber || undefined,
      });

      if (!response.success) {
        throw new Error(response.message || 'Registration failed');
      }

      try {
        await createdFirebaseUser.sendEmailVerification();
      } catch {}

      await auth().signOut();

      set({
        user: null,
        tokens: null,
        firebaseUser: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } catch (error: any) {
      if (createdFirebaseUser) {
        await createdFirebaseUser.delete().catch(() => {});
      }
      const normalized = normalizeApiError(error);
      set({
        isLoading: false,
        error: normalized.message,
      });
      throw error;
    }
  },

  loginWithGoogle: async () => {
    try {
      set({ isLoading: true, error: null });

      await GoogleSignin.hasPlayServices();
      const signInResult = await GoogleSignin.signIn();
      const idToken =
        (signInResult as any)?.data?.idToken || (signInResult as any)?.idToken;

      if (!idToken) {
        throw new Error('Google Sign-In failed to return a valid ID token.');
      }

      const googleCredential = auth.GoogleAuthProvider.credential(idToken);
      const userCredential =
        await auth().signInWithCredential(googleCredential);
      const firebaseUser = userCredential.user;

      const firebaseIdToken = await firebaseUser.getIdToken(true);

      let response: any;
      try {
        response = await authApi.login(firebaseIdToken);
      } catch (loginError: any) {
        if (
          loginError?.response?.status === 404 ||
          loginError.message?.includes('No account found')
        ) {
          response = await authApi.register(firebaseIdToken, {
            displayName: firebaseUser.displayName || 'Traveler',
          });
        } else {
          throw loginError;
        }
      }

      if (response.success && response.data) {
        const { user, tokens } = response.data;
        await storage.saveTokens(tokens);

        set({
          user,
          tokens,
          firebaseUser,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        throw new Error(response.message || 'Google login failed');
      }
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || 'Google login failed. Please try again.',
      });
      throw error;
    }
  },

  loginWithGoogleIdToken: async (idToken: string) => {
    try {
      set({ isLoading: true, error: null });

      const googleCredential = auth.GoogleAuthProvider.credential(idToken);
      const userCredential =
        await auth().signInWithCredential(googleCredential);
      const firebaseUser = userCredential.user;
      const firebaseIdToken = await firebaseUser.getIdToken(true);

      let response: any;
      try {
        response = await authApi.login(firebaseIdToken);
      } catch (loginError: any) {
        if (
          loginError?.response?.status === 404 ||
          loginError.message?.includes('No account found')
        ) {
          response = await authApi.register(firebaseIdToken, {
            displayName: firebaseUser.displayName || 'Traveler',
          });
        } else {
          throw loginError;
        }
      }

      if (response.success && response.data) {
        const { user, tokens } = response.data;
        await storage.saveTokens(tokens);

        set({
          user,
          tokens,
          firebaseUser,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        throw new Error(response.message || 'Google login failed');
      }
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || 'Google login failed.',
      });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    const { tokens } = get();

    await Promise.allSettled([
      tokens?.refreshToken
        ? authApi.logout(tokens.refreshToken)
        : Promise.resolve(),
      auth().signOut(),
    ]);

    try {
      await Promise.all([storage.clearTokens(), storage.clearCachedData()]);
    } catch (e) {
      console.error('Failed to clear storage:', e);
    } finally {
      set({
        user: null,
        tokens: null,
        firebaseUser: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    }
  },

  logoutAll: async () => {
    set({ isLoading: true });

    await Promise.allSettled([authApi.logoutAll(), auth().signOut()]);

    try {
      await Promise.all([storage.clearTokens(), storage.clearCachedData()]);
    } catch (e) {
      console.error('Failed to clear tokens:', e);
    } finally {
      set({
        user: null,
        tokens: null,
        firebaseUser: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    }
  },

  forgotPassword: async (email: string) => {
    try {
      set({ isLoading: true, error: null });
      const res = await authApi.forgotPassword(email);
      if (!res.success) {
        throw new Error(res.message || 'Failed to request password reset.');
      }
      await auth().sendPasswordResetEmail(email);
      set({ isLoading: false });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || 'Failed to send reset email.',
      });
      throw error;
    }
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    try {
      set({ isLoading: true, error: null });
      const currentUser = auth().currentUser;
      if (!currentUser || !currentUser.email) {
        throw new Error('User not logged in.');
      }

      const credential = auth.EmailAuthProvider.credential(
        currentUser.email,
        currentPassword,
      );
      await currentUser.reauthenticateWithCredential(credential);
      await currentUser.updatePassword(newPassword);

      set({ isLoading: false });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || 'Failed to update password.',
      });
      throw error;
    }
  },

  setPassword: async (password: string) => {
    try {
      set({ isLoading: true, error: null });
      const currentUser = auth().currentUser;
      if (!currentUser || !currentUser.email) {
        throw new Error('User not logged in.');
      }

      const credential = auth.EmailAuthProvider.credential(
        currentUser.email,
        password,
      );
      await currentUser.linkWithCredential(credential);

      set({ isLoading: false });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || 'Failed to set password.',
      });
      throw error;
    }
  },

  updateProfile: async (data: Partial<IUser>) => {
    try {
      const response = await authApi.updateProfile(data);
      if (response.success && response.data?.user) {
        set({ user: response.data.user });
      }
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  setUpiId: async (upiId: string) => {
    try {
      const response = await authApi.setUpiId(upiId);
      if (response.success && response.data?.user) {
        set({ user: response.data.user });
      }
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  verifyUpi: async () => {
    try {
      const response = await authApi.verifyUpi();
      if (response.success) {
        const profileResponse = await authApi.getProfile();
        if (profileResponse.success && profileResponse.data?.user) {
          set({ user: profileResponse.data.user });
        }
        return response.data?.upiVerified || false;
      }
      return false;
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
  setUser: (user: IUser | null) => set({ user, isAuthenticated: !!user }),

  resendVerificationEmail: async (email?: string) => {
    const targetEmail =
      email ||
      auth().currentUser?.email ||
      get().firebaseUser?.email ||
      get().user?.email;
    if (!targetEmail) {
      throw new Error(
        'No active user account or email found to send verification link.',
      );
    }

    try {
      await authApi.sendVerificationEmail(targetEmail);
    } catch (backendErr) {
      const currentUser = auth().currentUser;
      if (currentUser) {
        await currentUser.sendEmailVerification();
      } else {
        throw backendErr;
      }
    }
  },

  reloadFirebaseUser: async () => {
    const currentUser = auth().currentUser;
    if (currentUser) {
      await currentUser.reload();
      set({ firebaseUser: auth().currentUser });
    }
  },
}));

export default useAuthStore;
