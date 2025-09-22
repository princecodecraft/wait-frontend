'use client';

import { ApiError } from '@/lib/http/response.types';
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

function titleFor(e: ApiError) {
  if (e.status === 422 || e.code === 'VALIDATION_ERROR') return 'Validation error';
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
  console.log('error in handlerapierror', err);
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
  const body =
    typeof apiErr.details === 'string' ? `${apiErr.message}\n${apiErr.details}` : apiErr.message;

  toast.error(title, body);

  const router = opts?.router;
  if (router) {
    if ((apiErr.status === 401 || apiErr.status === 403) && opts?.redirectOnAuth !== false) {
      router.push('/unauthorized');
    }
    if (apiErr.status === 0 || apiErr.status === 503 || apiErr.code === 'SERVICE_UNAVAILABLE') {
      router.push('/service-down');
    }
  }

  return apiErr;
}
