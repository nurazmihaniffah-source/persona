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
  type User,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { getFirebaseClient, isFirebaseConfigured, isDevDemoModeEnabled } from '@/lib/firebase/client';
import type { UserProfile } from '@/types/persona';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isConfigured: boolean;
  isDemoMode: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (fullName: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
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

  const loadUserProfile = useCallback(async (firebaseUser: User) => {
    const { db } = getFirebaseClient();
    if (!db) return;

    const userRef = doc(db, 'users', firebaseUser.uid);
    const snap = await getDoc(userRef);

    if (snap.exists()) {
      setProfile(snap.data() as UserProfile);
    } else {
      const newProfile: UserProfile = {
        uid: firebaseUser.uid,
        fullName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Anggota PERSONA',
        email: firebaseUser.email || '',
        photoURL: firebaseUser.photoURL,
        role: 'user',
        preferredLocale: 'id',
        createdAt: new Date().toISOString(),
      };
      await setDoc(userRef, newProfile);
      setProfile(newProfile);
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

  const loginWithEmail = async (email: string, password: string) => {
    const { auth } = getFirebaseClient();
    if (!auth) {
      throw new Error(
        'Firebase Authentication belum dikonfigurasi. Lengkapi NEXT_PUBLIC_FIREBASE_* di .env.local.'
      );
    }
    const cred = await signInWithEmailAndPassword(auth, email, password);
    await loadUserProfile(cred.user);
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
      preferredLocale: 'id',
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'users', cred.user.uid), newProfile);
    setProfile(newProfile);

    // Trigger welcome email securely via backend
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
      // Non-blocking welcome email
    }
  };

  const loginWithGoogle = async () => {
    const { auth, googleProvider } = getFirebaseClient();
    if (!auth || !googleProvider) {
      throw new Error(
        'Firebase Authentication belum dikonfigurasi. Lengkapi NEXT_PUBLIC_FIREBASE_* di .env.local.'
      );
    }
    const cred = await signInWithPopup(auth, googleProvider);
    await loadUserProfile(cred.user);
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
      fullName: role === 'admin' ? 'Atelier Director (Dev)' : 'Alya Kirana (Dev)',
      email: role === 'admin' ? 'admin@persona.id' : 'alya@persona.id',
      role,
      preferredLocale: 'id',
      createdAt: new Date().toISOString(),
    };
    window.localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(demoProfile));
    setProfile(demoProfile);
    setIsDemoMode(true);
  };

  // Keep user display name synced if updated externally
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
