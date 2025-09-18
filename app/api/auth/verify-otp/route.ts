import { NextRequest, NextResponse } from 'next/server';
import { ENV } from '@/lib/env';
import { setAuthCookies } from '@/lib/auth-cookies';

export async function POST(req: NextRequest) {
  const { otpToken, otp, remember } = await req.json();

  const upstream = await fetch(`${ENV.API_HOST}/api/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ otpToken, otp }),
    cache: 'no-store',
  });

  const body = await upstream.json();

  if (!upstream.ok || body?.success === false) {
    return NextResponse.json(body, { status: upstream.status || 400 });
  }

  const res = NextResponse.json(
    { success: true, message: body?.data?.message ?? 'Login successful' },
    { status: 200 },
  );

  return setAuthCookies(res, body.data.accessToken, body.data.refreshToken, !!remember);
}
