"use client";

const AUTH_KEY = "ai-front-desk:auth";

export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(AUTH_KEY) !== null;
}

export function setAuthenticated(authenticated: boolean): void {
  if (typeof window === "undefined") return;
  if (authenticated) {
    window.localStorage.setItem(AUTH_KEY, String(Date.now()));
  } else {
    window.localStorage.removeItem(AUTH_KEY);
  }
}
