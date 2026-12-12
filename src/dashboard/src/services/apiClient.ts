export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1';

const TOKEN_KEY = 'uav_iot_jwt';
const USER_KEY = 'uav_iot_user';

export interface AuthUser {
  username: string;
  fullName?: string;
  role: string;
  token: string;
}

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthSession(user: AuthUser): void {
  localStorage.setItem(TOKEN_KEY, user.token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function buildHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...extra,
  };
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: buildHeaders(init?.headers as Record<string, string> | undefined),
    signal: init?.signal ?? AbortSignal.timeout(4000),
  });
  if (!response.ok) {
    let msg = `HTTP ${response.status}`;
    try {
      const err = (await response.json()) as { error?: string; message?: string };
      msg = err.error || err.message || msg;
    } catch {
      // ignore parse failure
    }
    throw new Error(msg);
  }
  return (await response.json()) as T;
}

export async function loginApi(username: string, password: string): Promise<AuthUser> {
  const data = await apiFetch<{ token: string; username: string; fullName?: string; role: string }>(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }
  );
  const user: AuthUser = {
    token: data.token,
    username: data.username,
    fullName: data.fullName,
    role: data.role,
  };
  setAuthSession(user);
  return user;
}
