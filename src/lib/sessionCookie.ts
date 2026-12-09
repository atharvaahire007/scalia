export type SessionLoginMethod = 'email' | 'mobile' | 'google' | 'admin' | 'signup';

export interface AuthSessionCookie {
  userId: string;
  loginMethod: SessionLoginMethod;
  issuedAt: number;
  expiresAt: number;
  ttlHours: number;
  otpVerified: boolean;
}

export const SESSION_COOKIE_NAME = 'scalia_auth_session';
const SESSION_STORAGE_KEY = 'scalia_auth_session_v1';
export const DEFAULT_SESSION_TTL_HOURS = 24;

export function setSessionCookie(
  userId: string,
  loginMethod: SessionLoginMethod = 'email',
  ttlHours: number = DEFAULT_SESSION_TTL_HOURS,
  otpVerified: boolean = true
): AuthSessionCookie {
  const clampedHours = Math.min(24, Math.max(12, ttlHours));
  const issuedAt = Date.now();
  const expiresAt = issuedAt + clampedHours * 60 * 60 * 1000;
  const payload: AuthSessionCookie = {
    userId,
    loginMethod,
    issuedAt,
    expiresAt,
    ttlHours: clampedHours,
    otpVerified
  };

  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors in restricted environments
  }

  try {
    const encoded = encodeURIComponent(JSON.stringify(payload));
    const maxAgeSeconds = clampedHours * 60 * 60;
    const isSecure = typeof window !== 'undefined' && window.location?.protocol === 'https:';
    const sameSite = isSecure ? 'SameSite=None; Secure' : 'SameSite=Lax';
    document.cookie = `${SESSION_COOKIE_NAME}=${encoded}; path=/; max-age=${maxAgeSeconds}; ${sameSite}`;
  } catch {
    // Ignore cookie errors in restricted environments
  }

  return payload;
}

export function clearSessionCookie(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore
  }
  try {
    const isSecure = typeof window !== 'undefined' && window.location?.protocol === 'https:';
    const sameSite = isSecure ? 'SameSite=None; Secure' : 'SameSite=Lax';
    document.cookie = `${SESSION_COOKIE_NAME}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; ${sameSite}`;
  } catch {
    // Ignore
  }
}

export function getValidSessionCookie(): AuthSessionCookie | null {
  // Primary: localStorage (reliable across cross-origin iframe contexts where cookies may be blocked)
  try {
    const rawLocal = localStorage.getItem(SESSION_STORAGE_KEY);
    if (rawLocal) {
      const parsed = JSON.parse(rawLocal) as AuthSessionCookie;
      if (parsed && parsed.userId && parsed.expiresAt) {
        if (Date.now() < parsed.expiresAt) {
          return parsed;
        }
        clearSessionCookie();
        return null;
      }
    }
  } catch {
    // Fall through to cookie check
  }

  // Fallback: browser cookie
  try {
    const cookieString = document.cookie || '';
    const parts = cookieString.split(';').map((c) => c.trim());
    const match = parts.find((p) => p.startsWith(`${SESSION_COOKIE_NAME}=`));
    if (!match) return null;

    const rawValue = match.slice(SESSION_COOKIE_NAME.length + 1);
    if (!rawValue) return null;

    const parsed = JSON.parse(decodeURIComponent(rawValue)) as AuthSessionCookie;
    if (!parsed || !parsed.userId || !parsed.expiresAt) {
      clearSessionCookie();
      return null;
    }

    if (Date.now() >= parsed.expiresAt) {
      clearSessionCookie();
      return null;
    }

    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(parsed));
    } catch {
      // Ignore
    }

    return parsed;
  } catch {
    clearSessionCookie();
    return null;
  }
}

export function formatSessionRemaining(expiresAt: number): string {
  const diffMs = Math.max(0, expiresAt - Date.now());
  if (diffMs <= 0) return 'Expired';
  const totalMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) {
    return `${hours}h ${minutes}m remaining`;
  }
  return `${minutes}m remaining`;
}
