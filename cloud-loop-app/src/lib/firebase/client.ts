"use client";

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import {
  getAnalytics,
  isSupported,
  setAnalyticsCollectionEnabled,
  type Analytics,
} from "firebase/analytics";
import {
  getAuth,
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  GoogleAuthProvider,
  type Auth,
} from "firebase/auth";
import { firebaseClientConfig } from "@/config/env.client";

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedAnalytics: Analytics | null = null;

export function isFirebaseClientConfigured(): boolean {
  return Boolean(
    firebaseClientConfig.apiKey &&
      firebaseClientConfig.authDomain &&
      firebaseClientConfig.projectId &&
      firebaseClientConfig.appId
  );
}

export function getFirebaseApp(): FirebaseApp {
  if (typeof window === "undefined") {
    throw new Error("Firebase client SDK must only be initialized in the browser.");
  }
  if (!isFirebaseClientConfigured()) {
    throw new Error("Firebase client configuration is missing. Check NEXT_PUBLIC_FIREBASE_* environment variables.");
  }
  if (cachedApp) return cachedApp;
  cachedApp = getApps().length > 0 ? getApp() : initializeApp(firebaseClientConfig);
  return cachedApp;
}

export function getFirebaseAuth(): Auth {
  if (cachedAuth) return cachedAuth;
  const app = getFirebaseApp();
  try {
    cachedAuth = initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence],
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  } catch {
    // Fallback if Auth was already initialized for this FirebaseApp instance
    cachedAuth = getAuth(app);
  }
  return cachedAuth;
}

export { browserPopupRedirectResolver };

export function isGlobalPrivacyControlEnabled(): boolean {
  if (typeof navigator === "undefined") return false;
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

export async function initFirebaseAnalytics(): Promise<Analytics | null> {
  if (isGlobalPrivacyControlEnabled()) {
    if (cachedAnalytics) {
      try {
        setAnalyticsCollectionEnabled(cachedAnalytics, false);
      } catch {
        // ignore
      }
    }
    return null;
  }
  if (typeof window === "undefined" || !firebaseClientConfig.measurementId || !isFirebaseClientConfigured()) {
    return null;
  }
  if (cachedAnalytics) return cachedAnalytics;
  try {
    const supported = await isSupported();
    if (!supported) return null;
    cachedAnalytics = getAnalytics(getFirebaseApp());
    setAnalyticsCollectionEnabled(cachedAnalytics, true);
    return cachedAnalytics;
  } catch {
    return null;
  }
}

export function createGoogleProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return provider;
}

export function mapFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code)
      : "";

  switch (code) {
    case "auth/popup-closed-by-user":
      return "Sign-in window was closed before completing. Please try again.";
    case "auth/cancelled-popup-request":
      return "Sign-in request was superseded. Please try again.";
    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.";
    case "auth/network-request-failed":
      return "Network error while contacting Google. Check your connection and try again.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized in Firebase Console. Contact support or try from the production URL.";
    case "auth/account-exists-with-different-credential":
      return "An account already exists with this email using a different sign-in method.";
    case "auth/user-disabled":
      return "This account has been disabled. Contact Globalsocietyoffounders@gmail.com for assistance.";
    case "auth/too-many-requests":
      return "Too many sign-in attempts. Please wait a moment and try again.";
    case "auth/web-storage-unsupported":
    case "auth/missing-or-invalid-nonce":
      return "Browser storage is restricted. Open gsf-radar.vercel.app directly in Chrome or Safari (not an in-app browser) and allow popups.";
    default: {
      const msg = err instanceof Error && err.message ? err.message : "";
      if (msg.toLowerCase().includes("missing initial state")) {
        return "Sign-in state was blocked by browser storage rules. Open gsf-radar.vercel.app in Chrome or Safari and allow popups.";
      }
      return msg || "Authentication failed. Please try again.";
    }
  }
}
