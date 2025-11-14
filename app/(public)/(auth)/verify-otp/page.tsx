'use client';

import { useEffect, useMemo, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Form, Input, Button } from 'antd';
import { axiosClient } from '@/lib/http/axiosClient';
import { setAuthCookies } from '@/lib/auth-cookies';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';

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
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-md bg-white rounded-xl shadow p-8">
        <h1 className="text-2xl font-semibold mb-2">Enter OTP</h1>
        <p className="text-gray-600 mb-6">
          We sent a 6-digit code to {maskedEmail || 'your email'}.
        </p>

        <Form onFinish={onFinish} layout="vertical" size="large">
          <Form.Item
            name="otp"
            rules={[
              { required: true, message: 'Enter the 6-digit OTP' },
              { len: 6, message: 'OTP must be 6 digits' },
            ]}
          >
            <Input inputMode="numeric" maxLength={6} placeholder="123456" />
          </Form.Item>
          <Button htmlType="submit" type="primary" loading={loading} className="w-full h-11">
            Verify & Continue
          </Button>
        </Form>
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
