'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  updatePassword,
  type User,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { getFirebaseClient, isFirebaseConfigured, isDevDemoModeEnabled } from '@/lib/firebase/client';
import { parseJsonResponse, buildResponseError } from '@/lib/utils/safe-json';
import type { UserProfile } from '@/types/persona';

function formatAuthError(err: unknown): Error {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return new Error(
        'Email atau password salah, atau akun belum terdaftar di Firebase Authentication.'
      );
    case 'auth/invalid-email':
      return new Error('Format email tidak valid.');
    case 'auth/operation-not-allowed':
      return new Error(
        'Metode login ini belum diaktifkan di Firebase Console → Authentication → Sign-in method.'
      );
    case 'auth/unauthorized-domain':
      return new Error(
        'Domain website belum terdaftar di Firebase Console → Authentication → Settings → Authorized domains.'
      );
    case 'auth/too-many-requests':
      return new Error('Terlalu banyak percobaan login. Silakan tunggu beberapa menit lalu coba lagi.');
    case 'auth/popup-closed-by-user':
      return new Error('Jendela login Google ditutup sebelum selesai.');
    case 'auth/network-request-failed':
      return new Error('Koneksi internet terganggu. Silakan periksa jaringan Anda dan coba lagi.');
    default:
      return err instanceof Error ? err : new Error('Gagal masuk. Silakan coba lagi.');
  }
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isConfigured: boolean;
  isDemoMode: boolean;
  loginWithEmail: (identifier: string, password: string) => Promise<UserProfile | null>;
  registerWithEmail: (fullName: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<UserProfile | null>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  changeMemberPassword: (newPassword: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  enableDevDemoSession: (role?: 'user' | 'admin') => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const DEMO_USER_STORAGE_KEY = 'persona_dev_demo_user';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const loadUserProfile = useCallback(async (firebaseUser: User): Promise<UserProfile | null> => {
    // 1. Prefer server /api/auth/me (uses Admin SDK, bypasses client rules, auto-bootstraps admin email)
    try {
      const token = await firebaseUser.getIdToken();
      const meRes = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const { data } = await parseJsonResponse<{ profile?: UserProfile }>(meRes);
      if (meRes.ok && data?.profile) {
        setProfile(data.profile);
        return data.profile;
      }
    } catch {
      // Fallback to client Firestore below
    }

    const fallbackProfile: UserProfile = {
      uid: firebaseUser.uid,
      fullName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Anggota PERSONA',
      email: firebaseUser.email || '',
      photoURL: firebaseUser.photoURL,
      role: 'user',
      membershipStatus: 'none',
      preferredLocale: 'id',
      createdAt: new Date().toISOString(),
    };

    // 2. Fallback to client Firestore SDK
    try {
      const { db } = getFirebaseClient();
      if (!db) {
        setProfile(fallbackProfile);
        return fallbackProfile;
      }

      const userRef = doc(db, 'users', firebaseUser.uid);
      const snap = await getDoc(userRef);

      if (snap.exists()) {
        const existing = snap.data() as UserProfile;
        setProfile(existing);
        return existing;
      } else {
        await setDoc(userRef, fallbackProfile);
        setProfile(fallbackProfile);
        return fallbackProfile;
      }
    } catch (err) {
      console.warn('Fallback to in-memory profile due to Firestore client read/write error:', err);
      setProfile(fallbackProfile);
      return fallbackProfile;
    }
  }, []);

  useEffect(() => {
    const { auth } = getFirebaseClient();

    if (!isFirebaseConfigured || !auth) {
      if (isDevDemoModeEnabled) {
        try {
          const saved = window.localStorage.getItem(DEMO_USER_STORAGE_KEY);
          if (saved) {
            setProfile(JSON.parse(saved) as UserProfile);
            setIsDemoMode(true);
          }
        } catch {
          // ignore
        }
      }
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          await loadUserProfile(firebaseUser);
        } catch (err) {
          console.error('Failed to load user profile:', err);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsub();
  }, [loadUserProfile]);

  /**
   * Supports signing in with EITHER Username (issued after payment) OR Email + Password!
   */
  const loginWithEmail = async (identifier: string, password: string): Promise<UserProfile | null> => {
    const trimmed = identifier.trim();
    const { auth } = getFirebaseClient();

    // Fast path: when Firebase Client SDK is configured and user enters an email,
    // sign in directly via Firebase Auth without needing a server username lookup.
    if (isFirebaseConfigured && auth && trimmed.includes('@')) {
      try {
        const cred = await signInWithEmailAndPassword(auth, trimmed, password);
        return await loadUserProfile(cred.user);
      } catch (err) {
        throw formatAuthError(err);
      }
    }

    // Resolve username -> email OR authenticate locally in localhost dev mode
    const resolveRes = await fetch('/api/auth/resolve-username', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: trimmed, password }),
    });
    const { data: resolveJson, rawText } = await parseJsonResponse<{
      mode?: string;
      email?: string;
      profile?: UserProfile;
      error?: string;
    }>(resolveRes);

    if (!resolveRes.ok || !resolveJson) {
      throw new Error(
        buildResponseError(
          resolveRes,
          resolveJson,
          rawText,
          'Gagal masuk. Periksa kembali username/email dan password Anda.'
        )
      );
    }

    // Localhost Dev Mode login with real issued username & temporary password!
    if (resolveJson.mode === 'local-dev' && resolveJson.profile) {
      const devProfile = resolveJson.profile as UserProfile;
      window.localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(devProfile));
      setProfile(devProfile);
      setIsDemoMode(true);
      return devProfile;
    }

    if (!auth) {
      throw new Error(
        'Firebase Authentication belum dikonfigurasi. Lengkapi NEXT_PUBLIC_FIREBASE_* di Environment Variables.'
      );
    }

    const targetEmail = resolveJson.email || trimmed;
    try {
      const cred = await signInWithEmailAndPassword(auth, targetEmail, password);
      return await loadUserProfile(cred.user);
    } catch (err) {
      throw formatAuthError(err);
    }
  };

  const registerWithEmail = async (fullName: string, email: string, password: string) => {
    const { auth, db } = getFirebaseClient();
    if (!auth || !db) {
      throw new Error(
        'Firebase Authentication belum dikonfigurasi. Lengkapi NEXT_PUBLIC_FIREBASE_* di .env.local.'
      );
    }

    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: fullName });

    const newProfile: UserProfile = {
      uid: cred.user.uid,
      fullName,
      email,
      role: 'user',
      membershipStatus: 'none',
      preferredLocale: 'id',
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'users', cred.user.uid), newProfile);
    setProfile(newProfile);

    try {
      const token = await cred.user.getIdToken();
      await fetch('/api/email/welcome', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ fullName, email }),
      });
    } catch {
      // Non-blocking
    }
  };

  const loginWithGoogle = async (): Promise<UserProfile | null> => {
    const { auth, googleProvider } = getFirebaseClient();
    if (!auth || !googleProvider) {
      throw new Error(
        'Firebase Authentication belum dikonfigurasi. Lengkapi NEXT_PUBLIC_FIREBASE_* di Environment Variables.'
      );
    }
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      return await loadUserProfile(cred.user);
    } catch (err) {
      throw formatAuthError(err);
    }
  };

  const logout = async () => {
    if (isDemoMode) {
      window.localStorage.removeItem(DEMO_USER_STORAGE_KEY);
      setIsDemoMode(false);
      setProfile(null);
      return;
    }
    const { auth } = getFirebaseClient();
    if (auth) {
      await signOut(auth);
    }
    setUser(null);
    setProfile(null);
  };

  const resetPassword = async (email: string) => {
    const { auth } = getFirebaseClient();
    if (!auth) {
      throw new Error('Firebase Authentication belum dikonfigurasi.');
    }
    await sendPasswordResetEmail(auth, email);
  };

  const changeMemberPassword = async (newPassword: string) => {
    if (newPassword.length < 6) {
      throw new Error('Password baru minimal 6 karakter.');
    }

    if (isDemoMode && profile) {
      const res = await fetch('/api/auth/resolve-username', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: profile.uid, newPassword }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal mengganti password.');
      const updated: UserProfile = { ...profile, mustChangePassword: false };
      window.localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(updated));
      setProfile(updated);
      return;
    }

    const { db } = getFirebaseClient();
    if (!user) throw new Error('Anda belum masuk.');
    await updatePassword(user, newPassword);
    if (db) {
      await updateDoc(doc(db, 'users', user.uid), {
        mustChangePassword: false,
        updatedAt: new Date().toISOString(),
      });
      await loadUserProfile(user);
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await loadUserProfile(user);
    }
  };

  const getIdToken = async (): Promise<string | null> => {
    if (user) {
      return user.getIdToken();
    }
    return null;
  };

  const enableDevDemoSession = (role: 'user' | 'admin' = 'user') => {
    if (!isDevDemoModeEnabled) return;
    const demoProfile: UserProfile = {
      uid: role === 'admin' ? 'dev-demo-admin' : 'dev-demo-user',
      username: role === 'admin' ? 'admin.persona' : 'alya.member',
      fullName: role === 'admin' ? 'Atelier Director (Admin)' : 'Alya Kirana (Member Dev)',
      email: role === 'admin' ? 'admin@persona.id' : 'alya@persona.id',
      role,
      membershipStatus: 'active',
      preferredLocale: 'id',
      createdAt: new Date().toISOString(),
    };
    window.localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(demoProfile));
    setProfile(demoProfile);
    setIsDemoMode(true);
  };

  useEffect(() => {
    if (user && profile && profile.fullName && user.displayName !== profile.fullName) {
      const { db } = getFirebaseClient();
      if (db && user.displayName) {
        updateDoc(doc(db, 'users', user.uid), { updatedAt: new Date().toISOString() }).catch(
          () => {}
        );
      }
    }
  }, [user, profile]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isConfigured: isFirebaseConfigured,
        isDemoMode,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        logout,
        resetPassword,
        changeMemberPassword,
        refreshProfile,
        getIdToken,
        enableDevDemoSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
