'use client';

import { ApiError } from '@/lib/http/response.types';
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

function titleFor(e: ApiError) {
  if (
    e.status === 422 ||
    e.code === 'VALIDATION_ERROR' ||
    (e.status === 400 && Array.isArray(e.details))
  )
    return 'Validation error';
  if (e.status === 401 || e.status === 403) return 'Unauthorized';
  if (e.status === 409 || e.code === 'CONFLICT_ERROR') return 'Conflict';
  if (e.status === 429 || e.code === 'TOO_MANY_REQUESTS') return 'Too many requests';
  if (e.status >= 500) return 'Server error';
  return 'Request failed';
}

export function handleApiError(
  err: unknown,
  toast: any,
  opts?: { router?: AppRouterInstance; redirectOnAuth?: boolean },
) {
  const apiErr =
    err instanceof ApiError
      ? err
      : new ApiError({
          status: (err as any)?.status ?? (err as any)?.statusCode ?? 500,
          code: (err as any)?.code ?? 'GENERIC_ERROR',
          message: (err as any)?.message ?? 'An unexpected error occurred',
          details: (err as any)?.details ?? (err as any)?.errors,
        });

  const title = titleFor(apiErr);
  let body: string;

  // Enhanced handling for array details containing objects { field, message }
  if (Array.isArray(apiErr.details)) {
    const messages = apiErr.details
      .map(d => {
        if (typeof d === 'string') return d.trim();
        if (d && typeof d === 'object') {
          const field = (d as any).field ?? (d as any).path;
          const msg = (d as any).message ?? (d as any).msg;
          if (field && msg) return `${field}: ${msg}`;
          if (msg) return msg;
        }
        return '';
      })
      .filter(Boolean);

    if (messages.length) {
      body = messages.join('\n');
      messages.forEach(m => toast.error(title, m));
    } else {
      body = apiErr.message;
      toast.error(title, body);
    }
  } else if (typeof apiErr.details === 'string') {
    body = `${apiErr.message}\n${apiErr.details}`;
    toast.error(title, body);
  } else {
    body = apiErr.message;
    toast.error(title, body);
  }

  const router = opts?.router;
  if (router) {
    if (apiErr.status === 403 && opts?.redirectOnAuth !== false) {
      // if ((apiErr.status === 401 || apiErr.status === 403) && opts?.redirectOnAuth !== false) {
      router.push('/unauthorized');
    }
    if (apiErr.status === 0 || apiErr.status === 503 || apiErr.code === 'SERVICE_UNAVAILABLE') {
      router.push('/service-down');
    }
  }

  return apiErr;
}
