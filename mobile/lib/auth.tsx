import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Platform } from 'react-native';

import {
  ApiError,
  authApi,
  type AuthSession,
  type AuthUser,
  type SendOtpResponse,
  type UploadAvatarFile,
} from './api';

const ACCESS_TOKEN_KEY = 'minnauz_access_token';
const REFRESH_TOKEN_KEY = 'minnauz_refresh_token';
const USER_KEY = 'minnauz_user';

type VerifyResult = {
  needsOnboarding: boolean;
};

type AuthContextValue = {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  sendOtp: (email: string) => Promise<SendOtpResponse>;
  verifyOtp: (email: string, code: string) => Promise<VerifyResult>;
  loginWithGoogle: (token: string) => Promise<VerifyResult>;
  authorizedRequest: <T>(executor: (token: string) => Promise<T>) => Promise<T>;
  refreshProfile: () => Promise<AuthUser | null>;
  updateProfile: (fullName: string) => Promise<AuthUser>;
  uploadAvatar: (file: UploadAvatarFile) => Promise<AuthUser>;
  selectGoogleAvatar: () => Promise<AuthUser>;
  removeAvatar: () => Promise<AuthUser>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function parseStoredUser(raw: string | null): AuthUser | null {
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as AuthUser;
    return parsed?.id && parsed?.email ? parsed : null;
  } catch {
    return null;
  }
}

function resolveDeviceName(): string {
  const fallback = Platform.OS === 'ios' ? 'iPhone' : 'Android';
  const deviceName = Constants.deviceName?.trim() || fallback;
  return `${deviceName} · MinnaUz`;
}

async function persistSession(session: AuthSession): Promise<void> {
  await AsyncStorage.multiSet([
    [ACCESS_TOKEN_KEY, session.accessToken],
    [REFRESH_TOKEN_KEY, session.refreshToken],
    [USER_KEY, JSON.stringify(session.user)],
  ]);
}

async function clearStoredSession(): Promise<void> {
  await AsyncStorage.multiRemove([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY, USER_KEY]);
}

async function refreshStoredSession(
  accessToken: string,
  refreshToken: string,
  fallbackUser: AuthUser | null
): Promise<AuthSession | null> {
  if (!refreshToken) {
    return null;
  }

  try {
    const refreshed = await authApi.refresh(refreshToken);
    let user = fallbackUser;

    try {
      user = await authApi.me(refreshed.accessToken);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        return null;
      }
      // Network hiccup: keep the cached profile, tokens were still refreshed.
    }

    if (!user) {
      return null;
    }

    return {
      accessToken: refreshed.accessToken,
      refreshToken: refreshed.refreshToken,
      user,
    };
  } catch (error) {
    // Keep the cached session when the refresh failed because the API is
    // unreachable; only drop it when the refresh token was rejected.
    if (error instanceof ApiError && error.status === 0 && fallbackUser) {
      return { accessToken, refreshToken, user: fallbackUser };
    }

    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const sessionRef = useRef<AuthSession | null>(null);
  const refreshPromiseRef = useRef<Promise<AuthSession | null> | null>(null);

  const commitSession = useCallback(async (next: AuthSession | null) => {
    sessionRef.current = next;
    setSession(next);

    try {
      if (next) {
        await persistSession(next);
      } else {
        await clearStoredSession();
      }
    } catch (error) {
      console.warn('[auth] sessiyani saqlab boʻlmadi', error);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const hydrate = async () => {
      try {
        const pairs = await AsyncStorage.multiGet([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY, USER_KEY]);
        const accessToken = pairs[0][1];
        const refreshToken = pairs[1][1] ?? '';
        const storedUser = parseStoredUser(pairs[2][1]);

        if (!accessToken) {
          return;
        }

        let next: AuthSession | null = storedUser
          ? { accessToken, refreshToken, user: storedUser }
          : null;

        try {
          const user = await authApi.me(accessToken);
          next = { accessToken, refreshToken, user };
        } catch (error) {
          if (error instanceof ApiError && error.status === 401) {
            next = await refreshStoredSession(accessToken, refreshToken, storedUser);
          }
        }

        if (!active) {
          return;
        }

        await commitSession(next);
      } catch (error) {
        console.warn('[auth] sessiyani tiklab boʻlmadi', error);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void hydrate();

    return () => {
      active = false;
    };
  }, [commitSession]);

  const completeAuth = useCallback(
    async (result: AuthSession): Promise<VerifyResult> => {
      let user = result.user;

      // /auth/me returns extra profile flags (e.g. isPro, coins, googleAvatarUrl)
      // that the login response does not include.
      try {
        user = await authApi.me(result.accessToken);
      } catch {
        // Fall back to the basic user from the login response.
      }

      const nextSession: AuthSession = {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        user,
      };

      await commitSession(nextSession);

      return { needsOnboarding: Boolean(result.needsOnboarding) };
    },
    [commitSession]
  );

  const sendOtp = useCallback((email: string) => {
    return authApi.sendOtp(email.trim().toLowerCase());
  }, []);

  const verifyOtp = useCallback(
    async (email: string, code: string): Promise<VerifyResult> => {
      const result = await authApi.verifyOtp({
        email: email.trim().toLowerCase(),
        code: code.trim(),
        deviceName: resolveDeviceName(),
      });
      return completeAuth(result);
    },
    [completeAuth]
  );

  const loginWithGoogle = useCallback(
    async (token: string): Promise<VerifyResult> => {
      const result = await authApi.googleAuth({
        token,
        deviceName: resolveDeviceName(),
      });
      return completeAuth(result);
    },
    [completeAuth]
  );

  const runTokenRefresh = useCallback(async (): Promise<AuthSession | null> => {
    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current;
    }

    const current = sessionRef.current;
    if (!current?.refreshToken) {
      await commitSession(null);
      return null;
    }

    const task = (async () => {
      try {
        const refreshed = await authApi.refresh(current.refreshToken);
        const nextSession: AuthSession = {
          accessToken: refreshed.accessToken,
          refreshToken: refreshed.refreshToken,
          user: current.user,
        };
        await commitSession(nextSession);
        return nextSession;
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          await commitSession(null);
          return null;
        }
        throw error;
      } finally {
        refreshPromiseRef.current = null;
      }
    })();

    refreshPromiseRef.current = task;
    return task;
  }, [commitSession]);

  const authorizedRequest = useCallback(
    async <T,>(executor: (token: string) => Promise<T>): Promise<T> => {
      const current = sessionRef.current;
      if (!current?.accessToken) {
        throw new ApiError('Tizimga kirish talab qilinadi.', 401);
      }

      try {
        return await executor(current.accessToken);
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 401) {
          throw error;
        }

        const refreshed = await runTokenRefresh();
        if (!refreshed) {
          throw error;
        }

        return executor(refreshed.accessToken);
      }
    },
    [runTokenRefresh]
  );

  const applyUpdatedUser = useCallback(
    async (nextUser: AuthUser): Promise<AuthUser> => {
      const current = sessionRef.current;
      if (current) {
        const mergedUser: AuthUser = {
          ...current.user,
          ...nextUser,
        };
        await commitSession({
          ...current,
          user: mergedUser,
        });
        return mergedUser;
      }
      return nextUser;
    },
    [commitSession]
  );

  const refreshProfile = useCallback(async (): Promise<AuthUser | null> => {
    if (!sessionRef.current) {
      return null;
    }
    const freshUser = await authorizedRequest((token) => authApi.me(token));
    return applyUpdatedUser(freshUser);
  }, [authorizedRequest, applyUpdatedUser]);

  const updateProfile = useCallback(
    async (fullName: string): Promise<AuthUser> => {
      const updated = await authorizedRequest((token) =>
        authApi.updateProfile(token, { fullName })
      );
      return applyUpdatedUser(updated);
    },
    [authorizedRequest, applyUpdatedUser]
  );

  const uploadAvatar = useCallback(
    async (file: UploadAvatarFile): Promise<AuthUser> => {
      const updated = await authorizedRequest((token) => authApi.uploadAvatar(token, file));
      return applyUpdatedUser(updated);
    },
    [authorizedRequest, applyUpdatedUser]
  );

  const selectGoogleAvatar = useCallback(async (): Promise<AuthUser> => {
    const updated = await authorizedRequest((token) => authApi.selectGoogleAvatar(token));
    return applyUpdatedUser(updated);
  }, [authorizedRequest, applyUpdatedUser]);

  const removeAvatar = useCallback(async (): Promise<AuthUser> => {
    const updated = await authorizedRequest((token) => authApi.removeAvatar(token));
    return applyUpdatedUser(updated);
  }, [authorizedRequest, applyUpdatedUser]);

  const signOut = useCallback(async () => {
    const token = sessionRef.current?.accessToken ?? null;

    await commitSession(null);

    if (token) {
      void authApi.logout(token).catch(() => {
        // The local session is already gone; server revocation is best-effort.
      });
    }
  }, [commitSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      accessToken: session?.accessToken ?? null,
      isLoading,
      isAuthenticated: Boolean(session),
      sendOtp,
      verifyOtp,
      loginWithGoogle,
      authorizedRequest,
      refreshProfile,
      updateProfile,
      uploadAvatar,
      selectGoogleAvatar,
      removeAvatar,
      signOut,
    }),
    [
      session,
      isLoading,
      sendOtp,
      verifyOtp,
      loginWithGoogle,
      authorizedRequest,
      refreshProfile,
      updateProfile,
      uploadAvatar,
      selectGoogleAvatar,
      removeAvatar,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth faqat AuthProvider ichida ishlatiladi');
  }

  return context;
}
