import { setCookie, getCookie, deleteCookie } from 'cookies-next';

const ACCESS_COOKIE = 'accessToken';
const REFRESH_COOKIE = 'refreshToken';

export function setAuthCookies(accessToken: string, refreshToken: string, remember = false) {
  const options = {
    path: '/',
    sameSite: 'lax' as const,
    maxAge: remember ? 60 * 60 * 24 * 30 : 60 * 60 * 24 * 7, // 30 days vs 7 days
  };

  setCookie(ACCESS_COOKIE, accessToken, options);
  setCookie(REFRESH_COOKIE, refreshToken, options);
}

export function clearAuthCookies() {
  deleteCookie(ACCESS_COOKIE, { path: '/' });
  deleteCookie(REFRESH_COOKIE, { path: '/' });
}

export function getAccessToken() {
  return getCookie(ACCESS_COOKIE) as string | undefined;
}

export function getRefreshToken() {
  return getCookie(REFRESH_COOKIE) as string | undefined;
}

export function setAccessToken(newAccessToken) {
  setCookie(ACCESS_COOKIE, newAccessToken, {
    path: '/',
    sameSite: 'lax',
  });
}
