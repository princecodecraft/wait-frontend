import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const ACCESS_COOKIE = 'accessToken';
const REFRESH_COOKIE = 'refreshToken';

export function setAuthCookies(
  res: NextResponse,
  accessToken: string,
  refreshToken: string,
  remember = false,
) {
  const base = {
    httpOnly: true as const,
    // secure: (process.env.NODE_ENV === "production") as const,
    sameSite: 'lax' as const,
    path: '/',
    // domain: process.env.AUTH_COOKIE_DOMAIN, // enable for prod domain
  };

  res.cookies.set(ACCESS_COOKIE, accessToken, { ...base }); // session cookie
  const maxAge = remember ? 60 * 60 * 24 * 30 : 60 * 60 * 24 * 7; // 30d/7d
  res.cookies.set(REFRESH_COOKIE, refreshToken, { ...base, maxAge });
  return res;
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.delete(ACCESS_COOKIE);
  res.cookies.delete(REFRESH_COOKIE);
  return res;
}

export async function getAccessToken() {
  const c = await cookies();
  return c.get('accessToken')?.value;
}
export async function getRefreshToken() {
  const c = await cookies();
  return c.get('refreshToken')?.value;
}
