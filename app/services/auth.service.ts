import { ApiEnvelope, LoginData } from '@/types/auth.types';

export async function login(payload: { email: string; password: string }) {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = (await res.json()) as ApiEnvelope<LoginData>;
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Login failed');
  }
  return json.data; // { otpToken, message }
}

export async function verifyOtp(payload: { otpToken: string; otp: string; remember: boolean }) {
  const res = await fetch('/api/auth/verify-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.message || 'OTP verification failed');
  return json;
}

export async function logout() {
  await fetch('/api/auth/logout', { method: 'POST' });
}
