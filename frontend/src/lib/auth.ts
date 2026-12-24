// Recruiter Persistent Session Helper (Google & Apple Ecosystem Style)
// Stored in both localStorage AND persistent Cookie with 30-day expiration
// Survives browser Back/Forward navigation, tab closure, and page refreshes.

export interface RecruiterUser {
  email: string;
  role: string;
  token: string;
  authenticatedAt?: string;
}

const SESSION_KEY = "axis_recruiter_auth_v1";

export function setRecruiterSession(user: RecruiterUser) {
  if (typeof window === "undefined") return;
  const userWithTimestamp = {
    ...user,
    authenticatedAt: new Date().toISOString()
  };
  const jsonStr = JSON.stringify(userWithTimestamp);
  
  // 1. Persistent LocalStorage
  localStorage.setItem(SESSION_KEY, jsonStr);
  
  // 2. Persistent Cookie (30 days expiration) so browser history / SSR doesn't kill it
  const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `${SESSION_KEY}=${encodeURIComponent(jsonStr)}; path=/; expires=${expires}; SameSite=Lax`;
}

export function getRecruiterSession(): RecruiterUser | null {
  if (typeof window === "undefined") return null;

  // Try LocalStorage first
  const local = localStorage.getItem(SESSION_KEY);
  if (local) {
    try {
      return JSON.parse(local);
    } catch {
      // Fallback to cookie
    }
  }

  // Fallback to cookie inspection
  const match = document.cookie.match(new RegExp("(^| )" + SESSION_KEY + "=([^;]+)"));
  if (match) {
    try {
      return JSON.parse(decodeURIComponent(match[2]));
    } catch {
      return null;
    }
  }

  return null;
}

export function clearRecruiterSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SESSION_KEY);
  document.cookie = `${SESSION_KEY}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
}
