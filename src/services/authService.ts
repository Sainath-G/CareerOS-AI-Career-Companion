import { AuthUser } from '../types/career';

interface AuthResponse {
  token: string;
  user: AuthUser;
}

const LOCAL_TOKEN_PREFIX = 'local-demo-';

/** True for demo sessions created in the browser when no backend is reachable. */
export function isLocalToken(token: string | null | undefined): boolean {
  return typeof token === 'string' && token.startsWith(LOCAL_TOKEN_PREFIX);
}

const NO_SERVER_MESSAGE =
  'The account server is not reachable right now. Tap "Continue Anonymously" to try the full app without signing in.';

async function handleJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : 'Request failed.');
  }
  return data as T;
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(NO_SERVER_MESSAGE);
  }
  // Static hosts answer API paths with an HTML 404/405 page instead of JSON.
  const type = res.headers.get('content-type') || '';
  if (!res.ok && !type.includes('application/json')) {
    throw new Error(NO_SERVER_MESSAGE);
  }
  return handleJson<T>(res);
}

export async function registerAccount(payload: {
  username: string;
  email: string;
  password: string;
  contactNumber?: string;
}): Promise<AuthResponse> {
  return postJson<AuthResponse>('/api/auth/register', payload);
}

export async function loginAccount(payload: {
  identifier: string;
  password: string;
}): Promise<AuthResponse> {
  return postJson<AuthResponse>('/api/auth/login', payload);
}

function createLocalGuestSession(): AuthResponse {
  const id = `guest_local_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
  return {
    token: `${LOCAL_TOKEN_PREFIX}${id}`,
    user: {
      id,
      username: 'Anonymous Student',
      email: '',
      contactNumber: '',
      isGuest: true,
      createdAt: new Date().toISOString(),
    },
  };
}

/**
 * Starts a guest session. No personal information is needed.
 * If the backend is not reachable (for example on GitHub Pages), a local demo session
 * is created in the browser so the app still works.
 */
export async function startAnonymousGuestSession(): Promise<AuthResponse> {
  try {
    const res = await fetch('/api/auth/guest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const type = res.headers.get('content-type') || '';
    if (res.ok && type.includes('application/json')) {
      const data = (await res.json()) as AuthResponse;
      if (data && typeof data.token === 'string' && data.user) {
        return data;
      }
    }
  } catch {
    // fall through to local demo session
  }
  return createLocalGuestSession();
}

export async function requestPasswordRecovery(identifier: string): Promise<{ message: string }> {
  return postJson<{ message: string }>('/api/auth/forgot-password', { identifier });
}

export async function updateServerAccount(
  token: string,
  payload: { username?: string; email?: string; contactNumber?: string }
): Promise<{ user: AuthUser }> {
  if (isLocalToken(token)) {
    throw new Error('Demo guest sessions have no account. Register to save account details.');
  }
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
  if (isLocalToken(token)) {
    throw new Error('Demo guest sessions do not have a password. Register an account to set one.');
  }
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
  if (isLocalToken(token)) return;
  await fetch('/api/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => undefined);
}
