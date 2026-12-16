import Constants from 'expo-constants';

function normalizeBaseUrl(raw: string): string {
  const clean = raw.trim().replace(/\/+$/, '');
  return clean.endsWith('/api') ? clean : `${clean}/api`;
}

function resolveApiUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;

  if (envUrl) {
    return normalizeBaseUrl(envUrl);
  }

  const hostUri =
    Constants.expoConfig?.hostUri ??
    (
      Constants as {
        manifest2?: { extra?: { expoClient?: { hostUri?: string } } };
      }
    ).manifest2?.extra?.expoClient?.hostUri;

  // Metro host is where the API generally lives during local development
  // (e.g. 192.168.1.28:8081 -> http://192.168.1.28:3001/api).
  const host = hostUri?.split(':')[0];

  if (host && host !== 'localhost' && host !== '127.0.0.1') {
    return `http://${host}:3001/api`;
  }

  return 'http://localhost:3001/api';
}

export const API_URL = resolveApiUrl();

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Kutilmagan xatolik yuz berdi. Qayta urinib koʻring.';
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { message?: unknown };

    if (Array.isArray(data?.message)) {
      return data.message.join(' ');
    }

    if (typeof data?.message === 'string' && data.message.trim()) {
      return data.message;
    }
  } catch {
    // Response body is not JSON.
  }

  return `Server xatosi (${response.status})`;
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'DELETE' | 'PATCH';
  body?: unknown;
  token?: string | null;
  timeoutMs?: number;
};

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 15000);

  try {
    const response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new ApiError(await parseErrorMessage(response), response.status);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if ((error as Error)?.name === 'AbortError') {
      throw new ApiError('Server javobi kechikdi. Qayta urinib koʻring.', 0);
    }

    console.warn(`[api] ${API_URL}${path}`, error);
    throw new ApiError('Serverga ulanib boʻlmadi. Internet aloqasini tekshiring.', 0);
  } finally {
    clearTimeout(timeout);
  }
}

export type AuthUser = {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  googleAvatarUrl?: string | null;
  avatarFrame?: string | null;
  coins?: number;
  role: string;
  isVerified?: boolean;
  isPro?: boolean;
  deviceId?: string;
};

export type AuthDevice = {
  deviceId: string;
  deviceName: string;
  os: string;
  browser: string;
  ipAddress: string;
  lastActiveAt: string;
};

export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  needsOnboarding?: boolean;
  user: AuthUser;
  device?: AuthDevice;
};

export type SendOtpResponse = {
  success: boolean;
  message: string;
  expiresInSeconds: number;
  devCode?: string;
};

export type RefreshResponse = {
  accessToken: string;
  refreshToken: string;
};

export const authApi = {
  sendOtp: (email: string) =>
    apiRequest<SendOtpResponse>('/auth/otp/send', {
      method: 'POST',
      body: { email },
    }),

  verifyOtp: (payload: { email: string; code: string; deviceName?: string }) =>
    apiRequest<AuthSession>('/auth/otp/verify', {
      method: 'POST',
      body: payload,
    }),

  me: (token: string) => apiRequest<AuthUser>('/auth/me', { token }),

  refresh: (refreshToken: string) =>
    apiRequest<RefreshResponse>('/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
    }),

  logout: (token: string) =>
    apiRequest<{ success?: boolean; message?: string }>('/auth/logout', {
      method: 'POST',
      token,
    }),
};
