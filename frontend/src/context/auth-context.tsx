'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { DEMO_CREDENTIALS, DemoRoleKey } from '@/constants/demo-credentials';
import { useToast } from '@/context/toast-context';
import type { User } from '@/types';

export { DEMO_CREDENTIALS };

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<User>;
  demoLogin: (role: DemoRoleKey) => Promise<User | undefined>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const toast = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('hireflow_token');
    const savedUser = localStorage.getItem('hireflow_user');

    if (savedToken && savedUser) {
      setToken(savedToken);
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        // fallback
      }
      api.getProfile()
        .then((freshUser) => {
          setUser(freshUser);
          localStorage.setItem('hireflow_user', JSON.stringify(freshUser));
        })
        .catch(() => {});
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, pass: string): Promise<User> => {
    setIsLoading(true);
    try {
      const res = await api.login({ email, password: pass });
      localStorage.setItem('hireflow_token', res.accessToken);
      localStorage.setItem('hireflow_user', JSON.stringify(res.user));
      setToken(res.accessToken);
      setUser(res.user);
      toast.success(
        `Welcome back, ${res.user.firstName}!`,
        `Signed in as ${res.user.role.toLowerCase().replace('_', ' ')}`,
      );
      return res.user;
    } catch (err: any) {
      toast.error('Authentication failed', err.message || 'Check your credentials and try again.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const demoLogin = async (role: DemoRoleKey) => {
    const creds = DEMO_CREDENTIALS[role];
    if (creds) {
      return login(creds.email, creds.pass);
    }
    return undefined;
  };

  const logout = () => {
    localStorage.removeItem('hireflow_token');
    localStorage.removeItem('hireflow_user');
    setToken(null);
    setUser(null);
    toast.info('Signed out', 'Your session has been securely closed.');
    router.push('/login');
  };

  const refreshUser = async () => {
    try {
      const u = await api.getProfile();
      setUser(u);
      localStorage.setItem('hireflow_user', JSON.stringify(u));
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        demoLogin,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function getPostLoginRoute(user?: Pick<User, 'role' | 'employeeRecord'> | null): string {
  if (!user) return '/login';
  if (user.role === 'CANDIDATE') {
    return user.employeeRecord ? '/candidate/dashboard' : '/candidate/applications';
  }
  return '/dashboard';
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
