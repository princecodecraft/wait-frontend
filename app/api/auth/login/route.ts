import { NextRequest, NextResponse } from 'next/server';
import { ENV } from '@/lib/env';
import { ApiEnvelope, LoginData } from '@/types/auth.types';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const res = await fetch(`${ENV.API_HOST}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  const data = (await res.json()) as ApiEnvelope<LoginData>;
  if (!res.ok || !data.success) {
    return NextResponse.json(data, { status: res.status });
  }
  return NextResponse.json(data, { status: 201 });
}
