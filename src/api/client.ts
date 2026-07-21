import axios, {
  AxiosError,
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import { config } from '@/config';
import {
  getAcceptLanguageHeader,
  getLanguageHeader,
  resolveLanguage,
} from '@/shared/i18n/language';

/**
 * API Error Type
 */
export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: Record<string, unknown>;
}

/**
 * API Response wrapper type
 */
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null) {
  failedQueue.forEach((prom) => {
    if (error || !token) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
}

function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');
}

function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken');
}

function setTokens(accessToken: string, refreshToken: string) {
  if (typeof window === 'undefined') return;
  const rememberMe = localStorage.getItem('rememberMe') !== 'false';
  const storage = rememberMe ? localStorage : sessionStorage;
  const otherStorage = rememberMe ? sessionStorage : localStorage;
  storage.setItem('accessToken', accessToken);
  storage.setItem('refreshToken', refreshToken);
  otherStorage.removeItem('accessToken');
  otherStorage.removeItem('refreshToken');
}

function clearTokens() {
  if (typeof window === 'undefined') return;
  ['accessToken', 'refreshToken', 'auth-storage'].forEach((key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  });
}

/**
 * Creates and configures an Axios instance with interceptors
 */
function createApiClient(): AxiosInstance {
  const client = axios.create({
    baseURL: config.api.baseUrl,
    timeout: config.api.timeout,
    headers: {
      'Content-Type': 'application/json',
    },
    // No withCredentials: JWT tokens are sent via Authorization header, not cookies
    withCredentials: false,
  });

  // Request interceptor — attach access token
  client.interceptors.request.use(
    (requestConfig: InternalAxiosRequestConfig) => {
      const token = getAccessToken();
      if (token && requestConfig.headers) {
        requestConfig.headers.Authorization = `Bearer ${token}`;
      }
      const lang = resolveLanguage();
      if (requestConfig.headers) {
        requestConfig.headers['X-Language'] = getLanguageHeader(lang);
        requestConfig.headers['Accept-Language'] = getAcceptLanguageHeader(lang);
      }
      return requestConfig;
    },
    (error: AxiosError) => Promise.reject(error)
  );

  // Response interceptor — handle 401 with single-flight refresh
  client.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError<ApiError>) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & {
        _retry?: boolean;
      };

      // Skip refresh for auth endpoints (login, register, refresh itself)
      const url = originalRequest?.url || '';
      const isAuthEndpoint =
        url.includes('/auth/login') ||
        url.includes('/auth/register') ||
        url.includes('/auth/refresh') ||
        url.includes('/auth/otp');

      if (error.response?.status === 401 && originalRequest && !isAuthEndpoint) {
        if (originalRequest._retry) {
          // Already retried — clear session
          clearTokens();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
          return Promise.reject(error);
        }

        if (isRefreshing) {
          // Queue this request while refresh is in flight
          return new Promise<string>((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((token) => {
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${token}`;
              }
              return client(originalRequest);
            })
            .catch((err) => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        const refreshToken = getRefreshToken();
        if (!refreshToken) {
          isRefreshing = false;
          clearTokens();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
          return Promise.reject(error);
        }

        try {
          // Call refresh endpoint directly (bypass interceptors)
          const response = await axios.post(
            `${config.api.baseUrl}/auth/refresh`,
            { refreshToken },
            { headers: { 'Content-Type': 'application/json' } }
          );

          const { accessToken, refreshToken: newRefreshToken } =
            response.data.data || response.data;

          setTokens(accessToken, newRefreshToken || refreshToken);
          processQueue(null, accessToken);

          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          }
          return client(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError, null);
          clearTokens();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }

      // Transform error to a consistent format
      const apiError: ApiError = {
        message:
          error.response?.data?.message ||
          error.message ||
          'An error occurred',
        code: error.response?.data?.code || error.code,
        status: error.response?.status,
        details: error.response?.data?.details,
      };

      return Promise.reject(apiError);
    }
  );

  return client;
}

/**
 * Singleton API client instance
 */
export const apiClient = createApiClient();

/**
 * HTTP method helpers with proper typing
 */
/**
 * Unwraps the standard API envelope { success, data, ... }
 * so that callers get `data` directly (the inner payload).
 */
function unwrapEnvelope<T>(res: AxiosResponse): T {
  const body = res.data;
  // If the response has a `data` property inside the envelope, return it.
  // Otherwise return the body as-is (backward compat).
  if (body && typeof body === 'object' && 'data' in body && body.data !== undefined) {
    return body.data as T;
  }
  return body as T;
}

export const api = {
  get: <T>(url: string, params?: Record<string, unknown>) =>
    apiClient.get<T>(url, { params }).then((res) => unwrapEnvelope<T>(res)),

  post: <T>(url: string, data?: unknown) =>
    apiClient.post<T>(url, data).then((res) => unwrapEnvelope<T>(res)),

  put: <T>(url: string, data?: unknown) =>
    apiClient.put<T>(url, data).then((res) => unwrapEnvelope<T>(res)),

  patch: <T>(url: string, data?: unknown) =>
    apiClient.patch<T>(url, data).then((res) => unwrapEnvelope<T>(res)),

  delete: <T>(url: string) =>
    apiClient.delete<T>(url).then((res) => unwrapEnvelope<T>(res)),
};
