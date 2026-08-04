'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { DemoUser, Role } from '@/types';
import { readValue, writeValue } from '@/lib/db/local-store';

// DEMO AUTH
// ----------------------------------------------------------------------
// Real authentication requires Supabase Auth (email/password, magic
// link, or phone OTP) which requires a configured Supabase project -
// see .env.example and supabase/migrations/0001_init.sql for the
// `profiles` and `roles` tables this maps onto.
//
// Until those credentials are supplied, this context provides a
// clearly labelled demo sign-in so every role-protected screen can be
// reviewed end to end. Swap `signIn` below for a real
// supabase.auth.signInWithPassword call once credentials exist.
// ----------------------------------------------------------------------

const DEMO_ACCOUNTS: DemoUser[] = [
  { id: 'user-customer-demo', role: 'customer', name: 'Demo Customer', email: 'customer@demo.booker.jm' },
  { id: 'user-prov-shauna', role: 'provider', name: 'Shauna F. (Mandeville Booker Pro)', email: 'shauna@demo.booker.jm' },
  { id: 'user-admin-demo', role: 'admin', name: 'Booker Operations', email: 'admin@demo.booker.jm' },
];

interface AuthContextValue {
  user: DemoUser | null;
  signIn: (role: Role) => void;
  signOut: () => void;
  demoAccounts: DemoUser[];
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null);

  useEffect(() => {
    const stored = readValue<DemoUser>('current_user');
    if (stored) setUser(stored);
  }, []);

  const signIn = (role: Role) => {
    const account = DEMO_ACCOUNTS.find((a) => a.role === role) ?? DEMO_ACCOUNTS[0];
    setUser(account);
    writeValue('current_user', account);
  };

  const signOut = () => {
    setUser(null);
    writeValue('current_user', null);
  };

  return (
    <AuthContext.Provider value={{ user, signIn, signOut, demoAccounts: DEMO_ACCOUNTS }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
