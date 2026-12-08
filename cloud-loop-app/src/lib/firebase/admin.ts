import "server-only";
import { initializeApp, getApps, getApp, cert, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { firebaseAdminConfig } from "@/config/env";

if (typeof window !== "undefined") {
  throw new Error("firebase/admin must only be imported on the server.");
}

let cachedAdminApp: App | null = null;

export function isFirebaseAdminConfigured(): boolean {
  return Boolean(
    firebaseAdminConfig.projectId &&
      firebaseAdminConfig.clientEmail &&
      firebaseAdminConfig.privateKey &&
      firebaseAdminConfig.privateKey.includes("BEGIN PRIVATE KEY")
  );
}

export function getFirebaseAdminApp(): App | null {
  if (!isFirebaseAdminConfigured()) {
    return null;
  }
  if (cachedAdminApp) return cachedAdminApp;

  try {
    if (getApps().length > 0) {
      cachedAdminApp = getApp();
      return cachedAdminApp;
    }

    cachedAdminApp = initializeApp({
      credential: cert({
        projectId: firebaseAdminConfig.projectId,
        clientEmail: firebaseAdminConfig.clientEmail,
        privateKey: firebaseAdminConfig.privateKey,
      }),
    });

    return cachedAdminApp;
  } catch (err) {
    console.error("[firebase-admin] Initialization failed:", err);
    return null;
  }
}

export function getFirebaseAdminAuth(): Auth | null {
  try {
    const app = getFirebaseAdminApp();
    if (!app) return null;
    return getAuth(app);
  } catch (err) {
    console.error("[firebase-admin] getAuth failed:", err);
    return null;
  }
}
