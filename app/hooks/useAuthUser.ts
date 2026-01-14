'use client';

import { useEffect, useCallback } from 'react';
import { usePathname, useSearchParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import type { WhoAmIResponse } from '@/types/roles.enum';
import { axiosClient } from '@/lib/http/axiosClient';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from './useToast';
import { getAccessToken } from '@/lib/auth-cookies';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';

export function useAuthUser() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, loading, setUser, setLoading, reset } = useAuthStore();

  const fetchWhoAmI = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getAccessToken();
      if (!token) {
        console.log('No access token found');
        reset();
        return null;
      }
      console.log('Fetching WHO_AM_I with token:', token);
      const response = await axiosClient.get(`${API_ENDPOINTS.WHO_AM_I}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      console.log('WHO_AM_I response', response);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reset, setLoading, setUser, router, toasts]);

  // call on mount + every route change
  useEffect(() => {
    fetchWhoAmI();
    void 0;
  }, [fetchWhoAmI, pathname, searchParams]);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/logout', { method: 'POST', credentials: 'include' });
    } catch (e) {
      console.error(e);
    }
    reset();
    router.replace('/login');
    router.refresh();
  }, [reset, router]);

  return { user, loading, refresh: fetchWhoAmI, logout, isAuthenticated: !!user };
}
