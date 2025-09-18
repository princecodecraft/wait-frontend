// src/lib/fetcher.ts
import type { RequestInit, BodyInit } from 'node-fetch';
/**
 * Server-first fetch utility that:
 * 1) Sends cookies automatically (same-origin).
 * 2) On 401, tries /api/auth/refresh once, then retries original call.
 */
export async function apiFetch(input: string, init?: RequestInit): Promise<any> {
  // const safeInit: RequestInit = { ...init };
  // // Ensure body is compatible with node-fetch BodyInit
  // if (safeInit.body && !(safeInit.body instanceof Buffer) && typeof safeInit.body !== "string" && !(safeInit.body instanceof URLSearchParams)) {
  // 	safeInit.body = String(safeInit.body);
  // }
  // const res = await fetch(input, { ...safeInit, cache: "no-store", credentials: "include" });
  // if (res.status !== 401) return res;
  // // Try refresh (server route will read refresh cookie)
  // const refresh = await fetch("/api/auth/refresh", { method: "POST", credentials: "include" });
  // if (refresh.ok) {
  // 	return fetch(input, { ...init, cache: "no-store", credentials: "include" });
  // }
  // return res; // still 401
}
