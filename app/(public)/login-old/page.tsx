'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Form, Input, Button, Checkbox } from 'antd';
import { EyeInvisibleOutlined, EyeTwoTone, UserOutlined, LockOutlined } from '@ant-design/icons';
import Link from 'next/link';
import { apiService, handleApiError } from '@/services/api';
import { useToast } from '@/hooks/useToast';
import { LoginRequest } from '@/types/login.types';
import 'animate.css';
import Image from 'next/image';
import Script from 'next/script';
import { useErrorHandler } from '@/hooks/useErrorHandler';
interface LoginFormValues {
  email: string;
  password: string;
  remember: boolean;
}

const LoginPage: React.FC = () => {
  const [form] = Form.useForm<LoginFormValues>();
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const { success, error } = useToast();
  const { handleError } = useErrorHandler();
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogin = async (values: LoginFormValues) => {
    // if (!recaptchaToken) {
    //   error('Verification Required', 'Please complete the reCAPTCHA verification');
    //   return;
    // }

    setIsLoading(true);

    try {
      const loginData: LoginRequest = {
        email: values.email,
        password: values.password,
      };

      const response = await apiService.login(loginData);

      // Set token in HTTP-only cookie via API route
      await fetch('/api/set-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: response.token,
          remember: values.remember,
        }),
      });

      success('Login Successful', 'Welcome back!');

      // Redirect after successful login
      setTimeout(() => {
        router.push('/admin');
      }, 1000);
    } catch (err: any) {
      // const errorMessage = handleApiError(err);
      // error('Login Failed', errorMessage);
      handleError(err);
    } finally {
      setIsLoading(false);
    }
  };

  //   const onRecaptchaChange = (token: string | null) => {
  //     setRecaptchaToken(token);
  //   };

  if (!mounted) {
    return null;
  }

  return (
    <div className="max-h-screen overflow-hidden lg:min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>

      <div className="relative w-full">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">
          {/* Left Side - Banner (60% width) */}
          <div className="hidden lg:block lg:col-span-3 relative animate__animated animate__fadeInLeft animate__delay-1s">
            <div className="relative bg-white rounded-2xl shadow-xl overflow-hidden h-96 lg:h-[600px]">
              {/* IoT Building Background */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary to-secondary">
                <div className="absolute inset-0 bg-primary bg-opacity-20"></div>

                {/* Building Illustration */}
                <div className="relative h-full flex items-center justify-center">
                  <div className="text-center text-white animate__animated animate__pulse animate__infinite animate__slow">
                    <div className="mb-6">
                      {/* IoT Icon */}
                      <div className="w-24 h-24 mx-auto mb-4 relative">
                        <div className="absolute inset-0 border-4 border-white rounded-full"></div>
                        <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center">
                          <span className="text-2xl font-bold text-blue-600">IoT</span>
                        </div>
                        {/* Signal waves */}
                        <div className="absolute -top-2 -left-2 w-28 h-28 border-2 border-white rounded-full opacity-60 animate-ping"></div>
                        <div
                          className="absolute -top-4 -left-4 w-32 h-32 border-2 border-white rounded-full opacity-40 animate-ping"
                          style={{ animationDelay: '1s' }}
                        ></div>
                      </div>
                    </div>

                    <h1 className="text-4xl lg:text-5xl font-bold mb-4">Smart Infrastructure</h1>
                    <p className="text-xl opacity-90 max-w-md mx-auto">
                      Connecting devices, optimizing operations, building the future of intelligent
                      systems
                    </p>

                    {/* Building silhouette */}
                    <div className="mt-8 flex justify-center space-x-2">
                      {[1, 2, 3, 4, 5].map(i => (
                        <div
                          key={i}
                          className={`bg-white bg-opacity-20 rounded-t-lg animate__animated animate__fadeInUp`}
                          style={{
                            width: '20px',
                            height: `${40 + i * 10}px`,
                            animationDelay: `${i * 0.2}s`,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Login Form (40% width) */}
          <div className="col-span-1 lg:col-span-2 animate__animated animate__fadeInRight animate__delay-1s">
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
              {/* Logo and Header */}
              <div className="text-center mb-8">
                <div className="flex items-center justify-center mb-4">
                  <Image width={48} height={48} src="/images/logo/wb-logo.png" alt="Logo" />
                  <span className="ml-3 text-xl font-semibold text-gray-800">West Bengal</span>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">LOG IN</h2>
              </div>

              {/* Login Form */}
              <Form
                form={form}
                layout="vertical"
                onFinish={handleLogin}
                className="space-y-4"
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
                    className="rounded-lg border-gray-300 hover:border-blue-400 focus:border-blue-500"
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
                    className="rounded-lg border-gray-300 hover:border-blue-400 focus:border-blue-500"
                    iconRender={visible => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
                  />
                </Form.Item>

                {/* Remember Me and Forgot Password */}
                <div className="flex items-center justify-between mb-6">
                  <Form.Item name="remember" valuePropName="checked" className="mb-0">
                    <Checkbox className="text-gray-600">Remember me</Checkbox>
                  </Form.Item>

                  <Link
                    href="/forgot-password"
                    className="text-blue-600 hover:text-blue-700 transition-colors text-sm font-medium"
                  >
                    Forgot Password?
                  </Link>
                </div>

                {/* reCAPTCHA */}
                <div className="flex justify-center mb-6">
                  {/* <ReCAPTCHA
                    sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI"} // Test key
                    onChange={onRecaptchaChange}
                    theme="light"
                    className="animate__animated animate__fadeIn animate__delay-2s"
                  /> */}
                </div>

                {/* Login Button */}
                <Form.Item className="mb-6">
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={isLoading}
                    // disabled={!recaptchaToken}
                    className="w-full h-12 bg-blue-600 hover:bg-blue-700 border-blue-600 hover:border-blue-700 rounded-lg font-medium text-base transition-all duration-200 transform hover:scale-[1.02]"
                  >
                    {isLoading ? 'Signing In...' : 'LOG IN'}
                  </Button>
                </Form.Item>

                {/* Sign Up Link */}
                <div className="text-center">
                  <span className="text-gray-600">New User? </span>
                  <Link
                    href="/signup"
                    className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
                  >
                    Sign Up
                  </Link>
                </div>

                {/* Back to Home */}
                <div className="text-center mt-4">
                  <Link
                    href="/"
                    className="inline-flex items-center text-blue-600 hover:text-blue-700 transition-colors text-sm"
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
      </div>

      {/* Custom CSS for animations */}
      <style jsx>{`
        .bg-grid-pattern {
          background-image:
            linear-gradient(rgba(0, 0, 0, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 0, 0, 0.1) 1px, transparent 1px);
          background-size: 20px 20px;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translate3d(0, 30px, 0);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }

        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease-out;
        }

        .ant-form-item-label > label {
          height: auto;
        }

        .ant-input-affix-wrapper:focus,
        .ant-input-affix-wrapper-focused {
          border-color: #3b82f6;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
        }

        .ant-checkbox-checked .ant-checkbox-inner {
          background-color: #3b82f6;
          border-color: #3b82f6;
        }

        .ant-btn-primary:not(:disabled) {
          background-color: #3b82f6;
          border-color: #3b82f6;
        }

        .ant-btn-primary:not(:disabled):hover {
          background-color: #2563eb;
          border-color: #2563eb;
        }
      `}</style>
      <Script
        src="https://cdn.ux4g.gov.in/tools/accessibility-widget.js"
        strategy="afterInteractive"
      />
    </div>
  );
};

export default LoginPage;
