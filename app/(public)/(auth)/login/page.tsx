'use client';

import { useRouter } from 'next/navigation';
import { Form, Input, Button } from 'antd';
import { EyeInvisibleOutlined, EyeTwoTone, UserOutlined, LockOutlined } from '@ant-design/icons';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { handleApiError } from '@/lib/http/handleApiError';
import { axiosClient } from '@/lib/http/axiosClient';
import { toasts } from '@/hooks/useToast';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';

type FormValues = { email: string; password: string; remember: boolean };

export default function LoginPage() {
  const [form] = Form.useForm<FormValues>();
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const onFinish = async (values: FormValues) => {
    setIsLoading(true);
    try {
      const response = await axiosClient.post(`${API_ENDPOINTS.LOGIN}`, values);
      if (response.status === 200 && response.data?.data) {
        const data = response.data.data;
        const { otpToken } = data;
        router.push(
          `/verify-otp?token=${encodeURIComponent(otpToken)}&remember=${values.remember ? '1' : '0'}`,
        );
      }
    } catch (e: any) {
      handleApiError(e, toasts, { router });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4 relative">
      <div className="absolute inset-0 bg-grid-pattern opacity-5" />
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">
        <div className="hidden lg:block lg:col-span-3 relative">
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden h-96 lg:h-[600px] relative">
            <div className="absolute inset-0" />
            <Image
              src="/images/banners/warehouse-b.webp"
              alt="Login Illustration"
              fill
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-fit object-center opacity-90 rounded-2xl"
            />
          </div>
        </div>

        <div className="col-span-1 lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center mb-4">
                <Image width={48} height={48} src="/images/logo/wb-logo.png" alt="Logo" />
                <span className="ml-3 text-xl font-semibold text-gray-800">West Bengal</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">LOG IN</h2>
            </div>

            <Form
              form={form}
              layout="vertical"
              onFinish={onFinish}
              size="large"
              requiredMark={false}
            >
              <Form.Item
                name="email"
                label={<span className="text-gray-700 font-medium">Username</span>}
                rules={[
                  { required: true, message: 'Please enter your email' },
                  { type: 'email', message: 'Please enter a valid email' },
                ]}
              >
                <Input
                  prefix={<UserOutlined className="text-gray-400" />}
                  placeholder="Enter your email"
                />
              </Form.Item>

              <Form.Item
                name="password"
                label={<span className="text-gray-700 font-medium">Password</span>}
                rules={[
                  { required: true, message: 'Please enter your password' },
                  { min: 6, message: 'Password must be at least 6 characters' },
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined className="text-gray-400" />}
                  placeholder="Enter your password"
                  iconRender={v => (v ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
                />
              </Form.Item>

              <div className="flex items-center justify-between mb-6">
                {/* <Form.Item name="remember" valuePropName="checked" className="mb-0">
                  <Checkbox>Remember me</Checkbox>
                </Form.Item>
                  */}
                <Link
                  href="/forgot-password"
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  Forgot Password?
                </Link>
              </div>

              <Form.Item className="mb-6">
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={isLoading}
                  className="w-full h-12"
                >
                  {isLoading ? 'Signing In...' : 'LOG IN'}
                </Button>
              </Form.Item>

              <div className="text-center mt-4">
                <Link
                  href="/"
                  className="inline-flex items-center text-blue-600 hover:text-blue-700 text-sm"
                >
                  <svg
                    className="w-4 h-4 mr-2"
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
                  Back to Home
                </Link>
              </div>
            </Form>
          </div>
        </div>
      </div>

      <style jsx>{`
        .bg-grid-pattern {
          background-image:
            linear-gradient(rgba(0, 0, 0, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 0, 0, 0.1) 1px, transparent 1px);
          background-size: 20px 20px;
        }
      `}</style>
    </div>
  );
}
