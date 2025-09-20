import { ApiError, BaseErrorResponse, BaseSuccessResponse } from './response.types';
import type { RequestInit, HeadersInit } from 'node-fetch';
import fetch, { RequestInfo, Response } from 'node-fetch';

async function parseJson<T>(res: Response): Promise<T | BaseErrorResponse> {
  const text = await res.text();
  try {
    return JSON.parse(text) as T | BaseErrorResponse;
  } catch {
    return {
      statusCode: res.status || 503,
      success: false,
      code: 'INTERNAL_SERVER_ERROR',
      message: text || 'Upstream response was not JSON',
    } as BaseErrorResponse;
  }
}

export async function fetchJson<T = unknown>(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<BaseSuccessResponse<T>> {
  let res: Response;

  try {
    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    const mergedHeaders: HeadersInit = {
      ...defaultHeaders,
      ...(init?.headers ? (init.headers as Record<string, string>) : {}),
    };

    const fetchInit: RequestInit = {
      ...init,
      headers: mergedHeaders,
    };
    res = await fetch(input as RequestInfo, fetchInit as RequestInit);
    res = await fetch(input, fetchInit);
  } catch (networkErr) {
    throw new ApiError({
      status: 503,
      code: 'SERVICE_UNAVAILABLE',
      message: (networkErr as Error)?.message || 'Network error',
      details: networkErr,
    });
  }

  const body = await parseJson<BaseSuccessResponse<T>>(res);

  if (!res.ok) {
    const err = body as BaseErrorResponse;
    throw new ApiError({
      status: err.statusCode || res.status,
      code: err.code || 'HTTP_ERROR',
      message: err.message || res.statusText || 'Request failed',
      details: (err as any)?.errors,
    });
  }

  return body as BaseSuccessResponse<T>;
}
