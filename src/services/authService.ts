import { AuthUser } from '../types/career';

interface AuthResponse {
  token: string;
  user: AuthUser;
}

async function handleJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : 'Request failed.');
  }
  return data as T;
}

export async function registerAccount(payload: {
  username: string;
  email: string;
  password: string;
  contactNumber?: string;
}): Promise<AuthResponse> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleJson<AuthResponse>(res);
}

export async function loginAccount(payload: {
  identifier: string;
  password: string;
}): Promise<AuthResponse> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleJson<AuthResponse>(res);
}

export async function startAnonymousGuestSession(): Promise<AuthResponse> {
  const res = await fetch('/api/auth/guest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  return handleJson<AuthResponse>(res);
}

export async function requestPasswordRecovery(identifier: string): Promise<{ message: string }> {
  const res = await fetch('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier }),
  });
  return handleJson<{ message: string }>(res);
}

export async function updateServerAccount(
  token: string,
  payload: { username?: string; email?: string; contactNumber?: string }
): Promise<{ user: AuthUser }> {
  const res = await fetch('/api/auth/account', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return handleJson<{ user: AuthUser }>(res);
}

export async function changeServerPassword(
  token: string,
  payload: { currentPassword: string; newPassword: string }
): Promise<{ message: string }> {
  const res = await fetch('/api/auth/change-password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return handleJson<{ message: string }>(res);
}

export async function logoutAccount(token: string): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => undefined);
}
