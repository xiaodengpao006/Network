export const API_BASE = '/api';

const TOKEN_STORAGE_KEY = 'rk_token';
const USERNAME_STORAGE_KEY = 'rk_username';
const ADMIN_STORAGE_KEY = 'rk_is_admin';

export class ApiError extends Error {
  status: number;
  isOffline: boolean;
  data?: unknown;

  constructor(message: string, status = 0, isOffline = false, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isOffline = isOffline;
    this.data = data;
  }
}

export function getAuthToken(): string {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token: string, username?: string): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
    if (username !== undefined) {
      if (username) {
        localStorage.setItem(USERNAME_STORAGE_KEY, username);
      } else {
        localStorage.removeItem(USERNAME_STORAGE_KEY);
      }
    }
    localStorage.removeItem(ADMIN_STORAGE_KEY);
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function clearAuthToken(): void {
  setAuthToken('', '');
}

export interface ApiRequestOptions extends RequestInit {
  skipAuth?: boolean;
  timeoutMs?: number;
}

export async function apiRequest<T = any>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { skipAuth = false, timeoutMs = 15000, headers: customHeaders, ...fetchOpts } = options;
  const headers = new Headers(customHeaders || {});

  if (!(fetchOpts.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (!skipAuth) {
    const token = getAuthToken();
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new ApiError('当前处于离线状态，已启用本地缓存降级', 0, true);
  }

  const controller = new AbortController();
  const externalSignal = fetchOpts.signal;
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else externalSignal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  const timer = timeoutMs > 0 ? window.setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const url = path.startsWith('http') ? path : `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
    const res = await fetch(url, {
      ...fetchOpts,
      headers,
      signal: controller.signal,
    });

    if (res.status === 401 && !skipAuth) {
      clearAuthToken();
      window.dispatchEvent(new CustomEvent('rk:unauthorized'));
      const data = await res.json().catch(() => ({}));
      throw new ApiError(data?.error || '登录状态已过期，请重新登录', 401, false, data);
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new ApiError(
        data?.error || data?.message || `请求失败 (${res.status})`,
        res.status,
        false,
        data
      );
    }

    return data as T;
  } catch (err: any) {
    if (err instanceof ApiError) throw err;
    if (err?.name === 'AbortError') {
      throw new ApiError('请求超时，请检查网络连接后重试', 408, true);
    }
    throw new ApiError(
      err?.message || '网络连接异常，请稍后重试',
      0,
      true
    );
  } finally {
    if (timer !== null) {
      window.clearTimeout(timer);
    }
  }
}

export const api = {
  get: <T = any>(path: string, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'GET' }),
  post: <T = any>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiRequest<T>(path, {
      ...options,
      method: 'POST',
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),
  put: <T = any>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiRequest<T>(path, {
      ...options,
      method: 'PUT',
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),
  del: <T = any>(path: string, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'DELETE' }),
};
