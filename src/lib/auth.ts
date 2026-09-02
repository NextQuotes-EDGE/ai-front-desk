"use client";

const AUTH_KEY = "ai-front-desk:auth";
const REMEMBER_KEY = "ai-front-desk:auth:email";

export const DEMO_EMAIL = "demo@aifrontdesk.com";
export const DEMO_PASSWORD = "demo1234";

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

export function getRememberedEmail(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(REMEMBER_KEY) ?? "";
}

export function rememberEmail(email: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(REMEMBER_KEY, email);
}
