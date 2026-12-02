export type SankofaUser = {
  id?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  roles?: string[];
  status?: string;
  kycStatus?: string;
  trustScore?: number;
};

const USER_KEY = 'sankofa_user';
const TOKEN_KEY = 'sankofa_token';

export function getStoredUser(): SankofaUser | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as SankofaUser; } catch { return null; }
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function saveSession(user: SankofaUser, token: string) {
  const name = user.name || [user.firstName, user.lastName].filter(Boolean).join(' ') || undefined;
  localStorage.setItem(USER_KEY, JSON.stringify({ ...user, name }));
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearSession() {
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

export function isAdminUser(user: SankofaUser | null): boolean {
  if (!user) return false;
  const roles = user.roles || [];
  return roles.includes('SUPER_ADMIN') || roles.includes('ADMIN');
}

export function isNotaryUser(user: SankofaUser | null): boolean {
  if (!user) return false;
  const roles = user.roles || [];
  return roles.includes('NOTARY');
}

export function redirectAfterLogin(user: SankofaUser) {
  if (isAdminUser(user)) {
    window.location.href = '/admin';
    return;
  }
  if (isNotaryUser(user)) {
    window.location.href = '/notary';
    return;
  }
  window.location.href = '/dashboard';
}
