'use client';

import { useEffect, useCallback } from 'react';
import { usePathname, useSearchParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import type { WhoAmIResponse } from '@/types/roles.enum';
import { axiosClient } from '@/lib/http/axiosClient';
import { ENV } from '@/lib/env';
import { handleApiError } from '@/lib/http/handleApiError';
import { useToast } from './useToast';
import { getAccessToken } from '@/lib/auth-cookies';

export function useAuthUser() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toasts } = useToast();
  const { user, loading, setUser, setLoading, reset } = useAuthStore();

  const fetchWhoAmI = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getAccessToken();
      const response = await axiosClient.get(`${ENV.API_HOST}/api/auth/whoami`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        // not logged in or expired and refresh failed
        reset();
        return null;
      }

      const data = response.data as WhoAmIResponse;
      setUser(data.data.user);
      return data.data.user;
    } catch (e) {
      handleApiError(e, toasts, { router });
      return null;
    } finally {
      setLoading(false);
    }
  }, [reset, setLoading, setUser, router, toasts]);

  // call on mount + every route change
  useEffect(() => {
    fetchWhoAmI();
  }, [fetchWhoAmI, pathname, searchParams]);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/logout', { method: 'POST', credentials: 'include' });
    } catch {}
    reset();
    router.replace('/login');
    router.refresh();
  }, [reset, router]);

  return { user, loading, refresh: fetchWhoAmI, logout, isAuthenticated: !!user };
}
