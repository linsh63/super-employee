export const AUTH_TOKEN_STORAGE_KEY = 'tp_auth_token';
export const AUTH_USER_ID_STORAGE_KEY = 'tp_auth_user_id';

/**
 * 纯 sessionStorage 鉴权读写（严禁使用 Cookie 或跨标签页污染的 localStorage 登录态）
 */
export function getStoredToken(): string | null {
  return window.sessionStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
}

export function setStoredAuth(token: string, userId: string): void {
  window.sessionStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  window.sessionStorage.setItem(AUTH_USER_ID_STORAGE_KEY, userId);
}

export function getStoredUserId(): string | null {
  return window.sessionStorage.getItem(AUTH_USER_ID_STORAGE_KEY);
}

export function clearStoredAuth(): void {
  window.sessionStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  window.sessionStorage.removeItem(AUTH_USER_ID_STORAGE_KEY);
}

export interface ApiRequestOptions extends Omit<RequestInit, 'headers'> {
  headers?: Record<string, string>;
}

export class ApiError extends Error {
  constructor(public readonly status: number, path: string, public readonly code?: string) {
    super(`API 请求失败 (${status}): ${path}`);
  }
}

/**
 * 预留给 FastAPI (/api/v1) 对接的统一请求器，自动注入 Bearer Token
 */
export async function apiResponse(path: string, options: ApiRequestOptions = {}): Promise<Response> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`/api/v1${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let code: string | undefined;
    try {
      const body: unknown = await response.json();
      if (body && typeof body === 'object' && 'code' in body && typeof body.code === 'string'
        && /^[a-z][a-z0-9_]{0,100}$/.test(body.code)) code = body.code;
    } catch {
      // A proxy may return HTML or plain text; keep its body out of the UI.
    }
    throw new ApiError(response.status, path, code);
  }
  return response;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const response = await apiResponse(path, options);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
