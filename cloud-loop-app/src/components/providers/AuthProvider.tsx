"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  onIdTokenChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User as FirebaseUser,
} from "firebase/auth";
import {
  getFirebaseAuth,
  createGoogleProvider,
  browserPopupRedirectResolver,
  initFirebaseAnalytics,
  isFirebaseClientConfigured,
  mapFirebaseAuthError,
} from "@/lib/firebase/client";
import { getSafeRedirectUrl } from "@/lib/auth/redirect";

export interface AuthUser {
  id: string;
  uid: string;
  email: string | null;
  emailVerified: boolean;
  fullName: string | null;
  firstName: string | null;
  photoURL: string | null;
  role: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  userId: string | null;
  role: string;
  isSignedIn: boolean;
  isLoaded: boolean;
  isActionLoading: boolean;
  authError: string | null;
  clearError: () => void;
  signInWithGoogle: (redirectUrl?: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapFirebaseUser(fbUser: FirebaseUser, role = "student"): AuthUser {
  const displayName = fbUser.displayName?.trim() || null;
  const firstName = displayName ? displayName.split(/\s+/)[0] : null;
  return {
    id: fbUser.uid,
    uid: fbUser.uid,
    email: fbUser.email ?? null,
    emailVerified: fbUser.emailVerified,
    fullName: displayName,
    firstName,
    photoURL: fbUser.photoURL ?? null,
    role,
  };
}

async function syncServerSessionCookie(idToken: string): Promise<boolean> {
  try {
    const res = await fetch("/api/auth/session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-requested-with": "GSF-RADAR-Auth",
      },
      body: JSON.stringify({ idToken }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const syncedUidRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !isFirebaseClientConfigured()) {
      const id = requestAnimationFrame(() => setIsLoaded(true));
      return () => cancelAnimationFrame(id);
    }

    let unsubscribe = () => {};
    try {
      void initFirebaseAnalytics();
      const auth = getFirebaseAuth();
      unsubscribe = onIdTokenChanged(auth, async (nextUser) => {
        setFbUser(nextUser);
        if (!nextUser) {
          setUser(null);
          syncedUidRef.current = null;
          setIsLoaded(true);
          return;
        }

        let role = "student";
        try {
          const tokenResult = await nextUser.getIdTokenResult();
          if (typeof tokenResult.claims?.role === "string") {
            role = tokenResult.claims.role;
          }
        } catch {
          // Keep default student role
        }

        setUser(mapFirebaseUser(nextUser, role));
        setIsLoaded(true);

        if (syncedUidRef.current !== nextUser.uid) {
          syncedUidRef.current = nextUser.uid;
          try {
            const sessionCheck = await fetch("/api/auth/session", { method: "GET" });
            const sessionData = await sessionCheck.json();
            if (!sessionData?.authenticated) {
              const token = await nextUser.getIdToken();
              await syncServerSessionCookie(token);
            }
          } catch {
            // Ignore background session sync errors
          }
        }
      });
    } catch {
      requestAnimationFrame(() => setIsLoaded(true));
    }

    return () => unsubscribe();
  }, []);

  const clearError = useCallback(() => setAuthError(null), []);

  const getIdToken = useCallback(async (): Promise<string | null> => {
    if (!fbUser) return null;
    try {
      return await fbUser.getIdToken();
    } catch {
      return null;
    }
  }, [fbUser]);

  const signInWithGoogle = useCallback(
    async (redirectUrl?: string): Promise<boolean> => {
      setAuthError(null);
      setIsActionLoading(true);
      try {
        const auth = getFirebaseAuth();
        const provider = createGoogleProvider();
        const credential = await signInWithPopup(auth, provider, browserPopupRedirectResolver);
        const idToken = await credential.user.getIdToken(true);

        syncedUidRef.current = credential.user.uid;
        await syncServerSessionCookie(idToken);

        const target = getSafeRedirectUrl(redirectUrl, "/dashboard");
        // Hard navigation ensures the browser sends the newly minted __session cookie
        // and bypasses any stale unauthenticated RSC prefetch cache for /dashboard.
        window.location.assign(target);
        return true;
      } catch (err: unknown) {
        setAuthError(mapFirebaseAuthError(err));
        return false;
      } finally {
        setIsActionLoading(false);
      }
    },
    []
  );

  const signOut = useCallback(async (): Promise<void> => {
    setIsActionLoading(true);
    setAuthError(null);
    try {
      await fetch("/api/auth/session", {
        method: "DELETE",
        headers: {
          "x-requested-with": "GSF-RADAR-Auth",
        },
      }).catch(() => {});

      if (isFirebaseClientConfigured()) {
        const auth = getFirebaseAuth();
        await firebaseSignOut(auth);
      }

      syncedUidRef.current = null;
      setFbUser(null);
      setUser(null);

      if (pathname.startsWith("/dashboard") || pathname.startsWith("/admin")) {
        router.push("/");
      }
      router.refresh();
    } finally {
      setIsActionLoading(false);
    }
  }, [pathname, router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        userId: user?.uid ?? null,
        role: user?.role ?? "student",
        isSignedIn: Boolean(user),
        isLoaded,
        isActionLoading,
        authError,
        clearError,
        signInWithGoogle,
        signOut,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return ctx;
}

export function useUser() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useUser must be used within an AuthProvider.");
  }
  return {
    isSignedIn: ctx.isSignedIn,
    isLoaded: ctx.isLoaded,
    user: ctx.user,
  };
}
