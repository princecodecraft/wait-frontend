import { JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { SidebarProvider } from '@/context/SidebarContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { ConfigProvider } from 'antd';
import theme from '@theme/themeConfig';
import { ToastProvider } from '@/providers/ToastProvider';
import type { Viewport } from 'next';
import React from 'react';
import GlobalLoader from './components/loaders/GlobalLoader';
// import dynamic from 'next/dynamic';
// import { Spin } from 'antd';

export const viewport: Viewport = {
  themeColor: 'red',
};
const outfit = JetBrains_Mono({
  subsets: ['latin'],
});
export const metadata = {
  title: 'WareHouse Monitoring Admin Panel - West Bengal Government',
  description:
    'Admin panel for monitoring warehouses across West Bengal with real-time tracking, analytics, and dashboard insights.',
  keywords: [
    'West Bengal',
    'Warehouse Monitoring',
    'Admin Panel',
    'Government',
    'Dashboard',
    'Logistics',
  ],
  authors: [{ name: 'West Bengal Government' }],
  applicationName: 'WareHouse Monitoring Admin Panel',
  generator: 'Next.js',
  referrer: 'origin-when-cross-origin',
  creator: 'NIC / WB Government',
  publisher: 'Government of West Bengal',
  metadataBase: new URL('https://warehouse.wb.gov.in'),
  openGraph: {
    title: 'WareHouse Monitoring Admin Panel - West Bengal Government',
    description: 'Real-time warehouse monitoring and dashboard system for West Bengal Government.',
    url: 'https://warehouse.wb.gov.in',
    siteName: 'WB WareHouse Monitoring',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'WareHouse Monitoring Dashboard',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
};

// function RootLayoutShell({ children }: { children: React.ReactNode }) {
//   return (
//     <html lang="en">
//       <body className={`${outfit.className} dark:bg-gray-900`}>
//         <AntdRegistry>
//           <ToastProvider>
//             <ConfigProvider theme={theme} prefixCls="wait">
//               <ThemeProvider>
//                 <SidebarProvider>{children}</SidebarProvider>
//               </ThemeProvider>
//             </ConfigProvider>
//           </ToastProvider>
//         </AntdRegistry>
//       </body>
//     </html>
//   );
// }

// const RootLayoutDynamic = dynamic(() => Promise.resolve(RootLayoutShell), { ssr: false });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <html lang="en" suppressHydrationWarning>
        <body className={`${outfit.className} dark:bg-gray-900`} suppressHydrationWarning>
          <AntdRegistry>
            <ToastProvider>
              <ConfigProvider theme={theme} prefixCls="wait">
                <ThemeProvider>
                  <GlobalLoader />
                  <SidebarProvider>{children}</SidebarProvider>
                </ThemeProvider>
              </ConfigProvider>
            </ToastProvider>
          </AntdRegistry>
        </body>
      </html>
    </>
    // <Suspense fallback={<Spin size="large" />}>
    //   <RootLayoutShell>{children}</RootLayoutShell>
    // </Suspense>
  );
}
