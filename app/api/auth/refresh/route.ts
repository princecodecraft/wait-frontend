import { NextResponse } from 'next/server';
import { ENV } from '@/lib/env';
import { setAuthCookies, clearAuthCookies } from '@/lib/auth-cookies';
// import { ApiEnvelope, RefreshData } from "@/types/auth.types";

export async function POST() {
  // Browser sends refresh cookie automatically
  const upstream = await fetch(`${ENV.API_HOST}/api/auth/refresh-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // not strictly needed server-side, but fine
    body: JSON.stringify({}),
    cache: 'no-store',
  });

  const body = await upstream.json();

  if (!upstream.ok || body?.success === false) {
    const res = NextResponse.json({ message: body?.message ?? 'Refresh failed' }, { status: 401 });
    return clearAuthCookies(res);
  }

  const res = NextResponse.json(
    { message: body?.data?.message ?? 'Tokens refreshed' },
    { status: 200 },
  );
  return setAuthCookies(res, body.data.accessToken, body.data.refreshToken, true);
}
