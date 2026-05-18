/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import type { User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import type { UserProfile, UserRole } from '../types';

interface LoginInput {
  email: string;
  password: string;
  remember: boolean;
}

interface AuthContextValue {
  currentUser: UserProfile | null;
  loading: boolean;
  login: (input: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  hasRole: (roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const AUTH_STORAGE_KEY = 'coffee-admin-auth';
const allowedRoles: UserRole[] = ['super_admin', 'admin', 'staff'];
const bootstrapAdminEmail = import.meta.env.VITE_BOOTSTRAP_ADMIN_EMAIL?.toLowerCase();
const isDashboardAuthDisabled = import.meta.env.VITE_DISABLE_AUTH === 'true';

function roleFromEmail(email: string): UserRole {
  const normalized = email.toLowerCase();
  if (normalized.includes('super')) {
    return 'super_admin';
  }
  if (normalized.includes('staff')) {
    return 'staff';
  }
  return 'admin';
}

function createMockProfile(email: string): UserProfile {
  const role = roleFromEmail(email);
  return {
    id: `mock-${role}`,
    uid: `mock-${role}`,
    displayName: role === 'staff' ? 'Mina Carter' : 'Admin Barista',
    email,
    role,
    registeredAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 365).toISOString(),
    lastLoginAt: new Date().toISOString(),
    status: 'active',
    totalOrders: 0,
    totalSpent: 0,
  };
}

function createLocalAdminProfile(): UserProfile {
  return {
    ...createMockProfile(bootstrapAdminEmail ?? 'admin@coffee.local'),
    id: 'local-admin',
    uid: 'local-admin',
    displayName: 'Farhan Admin',
    role: 'admin',
  };
}

async function loadFirebaseProfile(user: FirebaseUser): Promise<UserProfile> {
  if (!db) {
    return createMockProfile(user.email ?? 'admin@coffee.local');
  }

  const profileRef = doc(db, 'users', user.uid);
  const profileSnapshot = await getDoc(profileRef);
  const profile = profileSnapshot.data() as Partial<UserProfile> | undefined;
  const userEmail = user.email ?? '';
  const isBootstrapAdmin =
    Boolean(bootstrapAdminEmail) && userEmail.toLowerCase() === bootstrapAdminEmail;
  const role = profileSnapshot.exists()
    ? profile?.role ?? (isBootstrapAdmin ? 'admin' : 'customer')
    : isBootstrapAdmin
      ? 'admin'
      : 'customer';

  return {
    id: user.uid,
    uid: user.uid,
    displayName: profile?.displayName ?? user.displayName ?? 'Coffee Admin',
    email: profile?.email ?? userEmail,
    role,
    registeredAt: profile?.registeredAt ?? new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
    status: profile?.status ?? 'active',
    totalOrders: profile?.totalOrders ?? 0,
    totalSpent: profile?.totalSpent ?? 0,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    if (isDashboardAuthDisabled) {
      return createLocalAdminProfile();
    }

    if (auth) {
      return null;
    }

    const stored =
      localStorage.getItem(AUTH_STORAGE_KEY) ?? sessionStorage.getItem(AUTH_STORAGE_KEY);
    return stored ? (JSON.parse(stored) as UserProfile) : null;
  });
  const [loading, setLoading] = useState(Boolean(auth && !isDashboardAuthDisabled));

  useEffect(() => {
    if (isDashboardAuthDisabled) {
      return () => undefined;
    }

    if (!auth) {
      return () => undefined;
    }

    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setCurrentUser(null);
        setLoading(false);
        return;
      }

      try {
        const profile = await loadFirebaseProfile(firebaseUser);
        setCurrentUser(allowedRoles.includes(profile.role) ? profile : null);
      } finally {
        setLoading(false);
      }
    });
  }, []);

  const login = useCallback(async ({ email, password, remember }: LoginInput) => {
    setLoading(true);
    try {
      if (isDashboardAuthDisabled) {
        setCurrentUser(createLocalAdminProfile());
        return;
      }

      if (auth) {
        await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
        const credential = await signInWithEmailAndPassword(auth, email, password);
        const profile = await loadFirebaseProfile(credential.user);
        if (!allowedRoles.includes(profile.role) || profile.status === 'blocked') {
          await signOut(auth);
          throw new Error('This account does not have dashboard access.');
        }
        setCurrentUser(profile);
        return;
      }

      await new Promise((resolve) => {
        window.setTimeout(resolve, 450);
      });

      if (!email || password.length < 6) {
        throw new Error('Use a valid email and a password with at least 6 characters.');
      }

      const profile = createMockProfile(email);
      const targetStorage = remember ? localStorage : sessionStorage;
      targetStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
      setCurrentUser(profile);
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    if (isDashboardAuthDisabled) {
      setCurrentUser(null);
      return;
    }

    if (auth) {
      await signOut(auth);
    }
    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    setCurrentUser(null);
  }, []);

  const forgotPassword = useCallback(async (email: string) => {
    if (isDashboardAuthDisabled) {
      return;
    }

    if (auth) {
      await sendPasswordResetEmail(auth, email);
      return;
    }

    await new Promise((resolve) => {
      window.setTimeout(resolve, 450);
    });
  }, []);

  const hasRole = useCallback(
    (roles: UserRole[]) => Boolean(currentUser && roles.includes(currentUser.role)),
    [currentUser],
  );

  const value = useMemo(
    () => ({ currentUser, loading, login, logout, forgotPassword, hasRole }),
    [currentUser, forgotPassword, hasRole, loading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
