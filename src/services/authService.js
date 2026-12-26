// Authentication & Role Session Service for GO Product Launch OS
const AUTH_STORAGE_KEY = 'go_launch_auth_session_v1';

export function loadAuthSession() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && (parsed.role === 'admin' || parsed.role === 'viewer')) {
      return parsed;
    }
  } catch (e) {
    console.error('Failed to read auth session', e);
  }
  return null;
}

export function saveAuthSession(session) {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  } catch (e) {
    console.error('Failed to save auth session', e);
  }
}

export function clearAuthSession() {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear auth session', e);
  }
}

export async function loginAsAdmin(username, password) {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok || !data?.success) {
    throw new Error(data?.error || 'Invalid username or password. Please try again.');
  }

  const session = {
    role: 'admin',
    username: data.username || 'Admin',
    token: data.token,
    issuedAt: data.issuedAt || new Date().toISOString()
  };

  saveAuthSession(session);
  return session;
}

export function loginAsViewer() {
  const session = {
    role: 'viewer',
    username: 'Customer Preview',
    token: null,
    issuedAt: new Date().toISOString()
  };
  saveAuthSession(session);
  return session;
}
