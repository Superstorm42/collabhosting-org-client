'use client';

import { useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, ApiError } from './api';
import type { User } from './types';

/** This app serves organization accounts only; the API refuses the other kind at login. */
export const ACCOUNT_TYPE = 'organization' as const;

interface SessionState {
  user: User | null;
  loading: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}

const Ctx = createContext<SessionState>({ user: null, loading: true, refresh: async () => {}, logout: async () => {} });

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    try {
      const res = await api<{ data: { user: User } }>('/auth/session');
      // The API cookie is shared by both apps: a session of the other account type counts as signed out here.
      setUser(res.data.user.accountType === ACCOUNT_TYPE ? res.data.user : null);
    } catch (e) {
      if (!(e instanceof ApiError && e.status === 401)) throw e;
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);
  const logout = useCallback(async () => {
    await api('/auth/logout', { method: 'POST' });
    setUser(null);
  }, []);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  return <Ctx.Provider value={{ user, loading, refresh, logout }}>{children}</Ctx.Provider>;
}

export const useSession = () => useContext(Ctx);

/** Redirects to /login when there is no session. */
export function useRequireUser() {
  const s = useSession();
  const router = useRouter();
  useEffect(() => {
    if (!s.loading && !s.user) router.replace('/login');
  }, [s.loading, s.user, router]);
  return s;
}
