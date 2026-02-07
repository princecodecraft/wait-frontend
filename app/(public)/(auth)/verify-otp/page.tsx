'use client';

import { useEffect, useMemo, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Form, Input, Button } from 'antd';
import { axiosClient } from '@/lib/http/axiosClient';
import { setAuthCookies } from '@/lib/auth-cookies';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import Image from 'next/image';
import Link from 'next/link';

function VerifyOtpPageContent() {
  const router = useRouter();
  const sp = useSearchParams();
  const otpToken = sp.get('token') || '';
  const remember = sp.get('remember') === '1';
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!otpToken) router.replace('/login');
  }, [otpToken, router]);

  const onFinish = async (values: { otp: string }) => {
    setLoading(true);
    try {
      const response = await axiosClient.post(`${API_ENDPOINTS.VERIFY_OTP}`, {
        otpToken,
        otp: values.otp,
      });
      if (response.status === 200 && response.data?.data) {
        const data = response.data.data;
        const { accessToken, refreshToken } = data;
        setAuthCookies(accessToken, refreshToken, remember);
        router.replace('/admin');
      }
    } catch (e: any) {
      handleApiError(e, toasts, { router });
    } finally {
      setLoading(false);
    }
  };

  const maskedEmail = useMemo(() => {
    try {
      const payload = JSON.parse(atob(otpToken.split('.')[1] || ''));
      const email: string = payload?.email || '';
      const [u, d] = email.split('@');
      return u ? `${u[0]}***@${d}` : email;
    } catch {
      return '';
    }
  }, [otpToken]);

  return (
    <div className="flex min-h-screen w-full bg-[var(--color-app-surface-canvas)]">
      {/* Left Panel - Branding & Image */}
      <div className="relative hidden w-3/5 items-center justify-center overflow-hidden bg-[var(--color-app-secondary)] lg:flex">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/banners/warehouse-b.webp"
            alt="Warehouse Background"
            fill
            className="object-fill opacity-40 mix-blend-overlay"
            priority
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(135deg, color-mix(in srgb, var(--color-app-secondary) 92%, black), color-mix(in srgb, var(--color-app-primary) 74%, black))',
            }}
          />
        </div>

        <div className="relative z-10 text-center p-12 max-w-xl">
          <div className="bg-white/10 backdrop-blur-md p-6 rounded-full inline-block mb-8 border border-white/10 shadow-2xl">
            <Image
              width={80}
              height={80}
              src="/images/logo/wb-logo.png"
              alt="WBSWC Logo"
              className="drop-shadow-lg"
            />
          </div>
          <h1 className="text-4xl font-bold text-white mb-4 tracking-wide leading-tight">
            West Bengal State <br /> Warehousing Corporation
          </h1>
          <p className="inline-block border-t border-white/30 pt-4 mt-4 text-lg font-light tracking-wider uppercase text-white/90">
            Government of West Bengal Undertaking
          </p>
          <p className="mt-8 mx-auto max-w-sm text-sm leading-relaxed text-white/75">
            Secure, efficient, and AI-powered warehouse management system for a smarter future.
          </p>
        </div>
      </div>

      {/* Right Panel - Verify OTP Form */}
      <div className="relative flex w-full flex-col items-center justify-center p-8 md:p-12 lg:w-2/5">
        {/* Mobile Header */}
        <div className="absolute top-0 left-0 flex w-full items-center justify-center border-b border-app-default bg-app-surface p-4 lg:hidden">
          <Image
            width={40}
            height={40}
            src="/images/logo/wb-logo.png"
            alt="Logo"
            className="mr-3"
          />
          <span className="text-sm font-bold text-[var(--color-app-text-primary)]">WBSWC</span>
        </div>

        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-app-elevated text-2xl">
              🔐
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-[var(--color-app-text-primary)]">
              Two-Step Verification
            </h2>
            <p className="mt-2 text-sm text-app-muted">
              We sent a 6-digit code to{' '}
              <span className="font-semibold text-[var(--color-app-text-primary)]">
                {maskedEmail || 'your email'}
              </span>
              .
            </p>
          </div>

          <Form onFinish={onFinish} layout="vertical" size="large" className="mt-8">
            <Form.Item
              name="otp"
              rules={[
                { required: true, message: 'Enter the 6-digit OTP' },
                { len: 6, message: 'OTP must be 6 digits' },
              ]}
              className="mb-8"
            >
              <Input
                inputMode="numeric"
                maxLength={6}
                placeholder="• • • • • •"
                className="h-14 rounded-lg border-app-default text-center text-2xl font-bold tracking-[1em] text-[var(--color-app-text-primary)] transition-all hover:!border-[var(--color-app-primary)] hover:shadow-sm focus:!border-[var(--color-app-primary)]"
              />
            </Form.Item>

            <Form.Item className="mb-6">
              <Button
                htmlType="submit"
                type="primary"
                loading={loading}
                className="w-full h-12 rounded-lg font-bold text-base shadow-md hover:shadow-lg transition-all transform active:scale-95"
              >
                {loading ? 'Verifying...' : 'Verify & Continue'}
              </Button>
            </Form.Item>
          </Form>

          <div className="text-center">
            <Link
              href="/login"
              className="group inline-flex items-center text-sm font-medium text-app-muted transition-colors hover:text-app-primary"
            >
              <svg
                className="w-4 h-4 mr-2 transform group-hover:-translate-x-1 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Back to Login
            </Link>
          </div>

          <div className="mt-8 lg:absolute bottom-6 left-0 w-full text-center">
            <p className="text-xs text-[var(--color-app-text-subtle)]">
              © {new Date().getFullYear()} West Bengal State Warehousing Corporation
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyOtpPageContent />
    </Suspense>
  );
}
