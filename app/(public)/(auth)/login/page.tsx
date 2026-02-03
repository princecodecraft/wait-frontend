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
    <div className="min-h-screen w-full flex bg-white">
      {/* Left Panel - Branding & Image */}
      <div className="hidden lg:flex w-3/5 relative bg-emerald-900 overflow-hidden items-center justify-center">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/banners/warehouse-b.webp"
            alt="Warehouse Background"
            fill
            className="object-fill opacity-40 mix-blend-overlay"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/90 to-teal-900/80" />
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
          <p className="text-emerald-100 text-lg font-light tracking-wider uppercase border-t border-emerald-500/50 pt-4 mt-4 inline-block">
            Government of West Bengal Undertaking
          </p>
          <p className="text-gray-300 mt-8 text-sm leading-relaxed max-w-sm mx-auto">
            Secure, efficient, and AI-powered warehouse management system for a smarter future.
          </p>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-2/5 flex flex-col justify-center items-center p-8 md:p-12 relative">
        {/* Mobile Header */}
        <div className="lg:hidden absolute top-0 left-0 w-full p-4 flex items-center justify-center bg-gray-50 border-b border-gray-100">
          <Image
            width={40}
            height={40}
            src="/images/logo/wb-logo.png"
            alt="Logo"
            className="mr-3"
          />
          <span className="font-bold text-gray-800 text-sm">WBSWC</span>
        </div>

        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Welcome Back</h2>
            <p className="mt-2 text-gray-500 text-sm">Please login to access your dashboard</p>
          </div>

          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            size="large"
            requiredMark={false}
            className="mt-8"
          >
            <Form.Item
              name="email"
              label={<span className="text-gray-700 font-semibold text-sm">Email Address</span>}
              rules={[
                { required: true, message: 'Please enter your email' },
                { type: 'email', message: 'Please enter a valid email' },
              ]}
              className="mb-6"
            >
              <Input
                prefix={<UserOutlined className="text-emerald-600 mr-2" />}
                placeholder="name@example.com"
                className="rounded-lg py-2.5 border-gray-300 hover:border-emerald-500 focus:border-emerald-500 hover:shadow-sm transition-all"
              />
            </Form.Item>

            <Form.Item
              name="password"
              label={<span className="text-gray-700 font-semibold text-sm">Password</span>}
              rules={[
                { required: true, message: 'Please enter your password' },
                { min: 6, message: 'Password must be at least 6 characters' },
              ]}
              className="mb-6"
            >
              <Input.Password
                prefix={<LockOutlined className="text-emerald-600 mr-2" />}
                placeholder="••••••••"
                iconRender={v =>
                  v ? (
                    <EyeTwoTone twoToneColor="#10b981" />
                  ) : (
                    <EyeInvisibleOutlined className="text-gray-400" />
                  )
                }
                className="rounded-lg py-2.5 border-gray-300 hover:border-emerald-500 focus:border-emerald-500 hover:shadow-sm transition-all"
              />
            </Form.Item>

            <div className="flex items-center justify-end mb-6">
              <Link
                href="/forgot-password"
                className="text-emerald-600 hover:text-emerald-700 text-sm font-medium hover:underline transition-colors"
              >
                Forgot Password?
              </Link>
            </div>

            <Form.Item className="mb-6">
              <Button
                type="primary"
                htmlType="submit"
                loading={isLoading}
                className="w-full h-12 rounded-lg font-bold text-base shadow-md hover:shadow-lg transition-all transform active:scale-95"
              >
                {isLoading ? 'Signing In...' : 'Log In'}
              </Button>
            </Form.Item>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-400 font-light">Secure Login</span>
              </div>
            </div>

            <div className="text-center">
              <Link
                href="/"
                className="inline-flex items-center text-gray-500 hover:text-emerald-600 text-sm font-medium transition-colors group"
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
                Back to Home
              </Link>
            </div>
          </Form>

          <div className="mt-8 lg:absolute bottom-6 text-center">
            <p className="text-xs text-gray-400">
              © {new Date().getFullYear()} West Bengal State Warehousing Corporation
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
