import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import config from '../../config';
import { storage } from '../../utils/storage';

// Lazy getter to avoid circular dependency: client.ts ↔ auth.store.ts ↔ api/index.ts
const getAuthStore = () => require('../../stores/auth.store').useAuthStore;
// Lazy getter to avoid circular dependency: client.ts ↔ networkState.ts ↔ syncEngine.ts ↔ client.ts
const getNetworkStateService = () => {
  try {
    return require('../network/networkState').networkStateService;
  } catch {
    return null;
  }
};

// ============================================================
// Types
// ============================================================

export interface ApiResponse<T = any> {
  invitations?: any;
  invitation?: any;
  success: boolean;
  message?: string;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: string;
}

export interface PaginatedResponse<T> {
  expenses?: T[];
  notifications?: T[];
  receipts?: T[];
  trips?: T[];
  users?: T[];
  totalAmount?: number;
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
    hasMore?: boolean;
  };
}

export class ApiError extends Error {
  statusCode: number;
  code: string;
  details?: any;

  constructor(
    message: string,
    statusCode: number,
    code: string,
    details?: any,
  ) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

// ============================================================
// API Client
// ============================================================

class ApiClient {
  private client: AxiosInstance;
  private refreshPromise: Promise<string> | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: config.API_URL,
      timeout: config.API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    this.setupInterceptors();
  }

  // ============================================================
  // Interceptors
  // ============================================================

  private setupInterceptors(): void {
    const DEBUG_API = false;

    // ── REQUEST INTERCEPTOR ──────────────────────────────────
    this.client.interceptors.request.use(
      async axiosConfig => {
        const url = axiosConfig.url ?? '';

        // Guard against undefined/null path parameters leaked into URLs (e.g. /users/undefined)
        if (url.includes('/undefined') || url.includes('/null')) {
          return Promise.reject(
            new ApiError(
              `Blocked malformed request to ${url}`,
              400,
              'INVALID_URL',
            ),
          );
        }

        // Fail fast if known to be offline — prevents 45-second UI freeze
        const netService = getNetworkStateService();
        if (netService && !netService.getStatus().isOnline) {
          return Promise.reject(
            new ApiError('Device is currently offline', 0, 'NETWORK_OFFLINE'),
          );
        }

        // Use responsive default timeout (12s) unless specifically customized
        if (!axiosConfig.timeout || axiosConfig.timeout > 15000) {
          axiosConfig.timeout = 12000;
        }

        // Attach token if available
        const tokens = await storage.getTokens();
        if (tokens?.accessToken) {
          axiosConfig.headers.Authorization = `Bearer ${tokens.accessToken}`;
        }

        // Attach Idempotency-Key for mutations if not present
        const method = (axiosConfig.method ?? 'GET').toUpperCase();
        if (
          ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) &&
          !axiosConfig.headers['Idempotency-Key']
        ) {
          axiosConfig.headers['Idempotency-Key'] =
            'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
              const r = (Math.random() * 16) | 0;
              const v = c === 'x' ? r : (r & 0x3) | 0x8;
              return v.toString(16);
            });
        }

        if (__DEV__ && DEBUG_API) {
          const fullUrl = `${axiosConfig.baseURL ?? ''}${url}`;
          console.log(`🌐 [API REQUEST] ${method} ${fullUrl}`);
        }

        return axiosConfig;
      },
      error => Promise.reject(error),
    );

    // ── RESPONSE INTERCEPTOR ─────────────────────────────────
    this.client.interceptors.response.use(
      response => {
        if (__DEV__ && DEBUG_API) {
          const method = (response.config.method ?? 'GET').toUpperCase();
          const url = `${response.config.baseURL ?? ''}${response.config.url ?? ''}`;
          console.log(
            `✅ [API RESPONSE] ${method} ${url} - Status: ${response.status}`,
          );
        }
        return response;
      },
      async (error: AxiosError) => {
        const originalRequest = error.config as
          (AxiosRequestConfig & { _retry?: boolean }) | undefined;

        // Routes where a 401 means "no account/role" rather than "session expired"
        // — logging out here would incorrectly kick the user to the login screen
        const requestUrl =
          `${originalRequest?.baseURL ?? ''}${originalRequest?.url ?? ''}`.toLowerCase();
        const isRoleScoped =
          requestUrl.includes('vendor') ||
          requestUrl.includes('admin') ||
          requestUrl.includes('business');

        // Handle 401 Unauthorized — attempt token refresh
        if (error.response?.status === 401 && originalRequest) {
          // For vendor/admin scoped endpoints, don't try to refresh or logout —
          // the user simply doesn't have that role or business account on the backend yet.
          if (isRoleScoped) {
            return Promise.reject(this.normalizeError(error));
          }

          if (!originalRequest._retry) {
            originalRequest._retry = true;
            try {
              const newAccessToken = await this.refreshAccessToken();
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
              }
              return this.client(originalRequest);
            } catch (refreshError) {
              getAuthStore().getState().logout();
              return Promise.reject(refreshError);
            }
          } else {
            // Already retried with fresh token; reject without killing global session
            return Promise.reject(this.normalizeError(error));
          }
        }

        const apiError = this.normalizeError(error);
        return Promise.reject(apiError);
      },
    );
  }

  // ============================================================
  // Token Refresh
  // ============================================================

  private async refreshAccessToken(): Promise<string> {
    // Deduplicate concurrent refresh attempts
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = (async () => {
      try {
        const tokens = await storage.getTokens();
        if (!tokens?.refreshToken) {
          throw new Error('No refresh token available');
        }

        const response = await axios.post<ApiResponse>(
          `${config.API_URL}/auth/refresh-token`,
          { refreshToken: tokens.refreshToken },
        );

        const newTokens = response.data.data?.tokens;
        if (!newTokens) throw new Error('No tokens in response');

        await storage.saveTokens(newTokens);
        try {
          getAuthStore().setState({ tokens: newTokens });
        } catch {
          // Ignore if auth store is not yet initialized
        }
        return newTokens.accessToken;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  // ============================================================
  // Error Normalization
  // ============================================================

  private normalizeError(error: any): ApiError {
    if (error instanceof ApiError) {
      return error;
    }

    if (error?.code === 'NETWORK_OFFLINE') {
      return new ApiError(
        error.message || 'Device is currently offline',
        0,
        'NETWORK_OFFLINE',
      );
    }

    if (error.response?.data) {
      const data = error.response.data as any;
      const errData = data.error;

      // Backend might send { message: "..." } or { error: "..." } or { error: { message: "..." } }
      let message =
        data.message ||
        (typeof errData === 'string' ? errData : errData?.message);

      if (!message) {
        // If it's a string (like HTML page), just show a snippet of it
        if (typeof data === 'string') {
          message = data.length > 100 ? data.substring(0, 100) + '...' : data;
        } else {
          // Otherwise stringify the object so we can debug it
          message = JSON.stringify(data);
        }
      }

      const code =
        data.code ||
        (typeof errData === 'object' ? errData?.code : undefined) ||
        'UNKNOWN_ERROR';
      const details =
        data.details ||
        (typeof errData === 'object' ? errData?.details : undefined) ||
        undefined;

      return new ApiError(message, error.response.status, code, details);
    }

    if (error.code === 'ECONNABORTED') {
      return new ApiError('Request timed out', 408, 'TIMEOUT');
    }

    if (!error.response) {
      return new ApiError(
        'Network error — please check your connection',
        0,
        'NETWORK_ERROR',
      );
    }

    return new ApiError('An unexpected error occurred', 500, 'INTERNAL_ERROR');
  }

  // ============================================================
  // HTTP Methods
  // ============================================================

  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<T>(url, config);
    return response.data;
  }

  async post<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    return response.data;
  }

  async patch<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await this.client.patch<T>(url, data, config);
    return response.data;
  }

  async put<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await this.client.put<T>(url, data, config);
    return response.data;
  }

  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<T>(url, config);
    return response.data;
  }

  // ============================================================
  // Multipart Upload
  // ============================================================

  async upload<T = any>(
    url: string,
    formData: FormData,
    onProgress?: (progress: number) => void,
  ): Promise<T> {
    let tokens = await storage.getTokens();
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };

    if (tokens?.accessToken) {
      headers['Authorization'] = `Bearer ${tokens.accessToken}`;
    }

    headers['Idempotency-Key'] = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(
      /[xy]/g,
      function (c) {
        const r = (Math.random() * 16) | 0,
          v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      },
    );

    let response = await fetch(`${config.API_URL}${url}`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (response.status === 401) {
      try {
        const newAccessToken = await this.refreshAccessToken();
        headers['Authorization'] = `Bearer ${newAccessToken}`;
        response = await fetch(`${config.API_URL}${url}`, {
          method: 'POST',
          headers,
          body: formData,
        });
      } catch {
        getAuthStore().getState().logout();
        throw new ApiError(
          'Session expired. Please log in again.',
          401,
          'UNAUTHORIZED',
        );
      }
    }

    const rawText = await response.text();
    let data: any;
    try {
      data = JSON.parse(rawText);
    } catch {
      data = {
        message: rawText || `Upload failed with HTTP ${response.status}`,
      };
    }

    if (!response.ok) {
      throw new ApiError(
        data?.message || data?.error?.message || 'Upload failed',
        response.status,
        data?.error?.code || 'UPLOAD_ERROR',
        data,
      );
    }

    if (onProgress) {
      onProgress(100);
    }

    return data as T;
  }
}

// ============================================================
// Singleton Export
// ============================================================

export const apiClient = new ApiClient();
export default apiClient;
