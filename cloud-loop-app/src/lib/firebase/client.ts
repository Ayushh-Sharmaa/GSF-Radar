"use client";

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAnalytics, isSupported, type Analytics } from "firebase/analytics";
import {
  getAuth,
  GoogleAuthProvider,
  browserLocalPersistence,
  setPersistence,
  type Auth,
} from "firebase/auth";
import { firebaseClientConfig } from "@/config/env";

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedAnalytics: Analytics | null = null;
let persistenceApplied = false;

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
  cachedAuth = getAuth(app);
  if (!persistenceApplied) {
    persistenceApplied = true;
    setPersistence(cachedAuth, browserLocalPersistence).catch(() => {
      // Fallback to default persistence if browser storage is restricted
    });
  }
  return cachedAuth;
}

export async function initFirebaseAnalytics(): Promise<Analytics | null> {
  if (typeof window === "undefined" || !firebaseClientConfig.measurementId || !isFirebaseClientConfigured()) {
    return null;
  }
  if (cachedAnalytics) return cachedAnalytics;
  try {
    const supported = await isSupported();
    if (!supported) return null;
    cachedAnalytics = getAnalytics(getFirebaseApp());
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
    default:
      return err instanceof Error && err.message
        ? err.message
        : "Authentication failed. Please try again.";
  }
}
