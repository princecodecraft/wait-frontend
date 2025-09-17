import { JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { SidebarProvider } from '@/context/SidebarContext';
import { ThemeProvider } from '@/context/ThemeContext';
import AnimatedCursor from 'react-animated-cursor';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { ConfigProvider } from 'antd';
import theme from '@theme/themeConfig';
import { ToastProvider } from '@/providers/ToastProvider';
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
  colorScheme: 'dark',
  creator: 'NIC / WB Government',
  publisher: 'Government of West Bengal',
  metadataBase: new URL('https://warehouse.wb.gov.in'),
  openGraph: {
    title: 'WareHouse Monitoring Admin Panel - West Bengal Government',
    description:
      'Real-time warehouse monitoring and dashboard system for West Bengal Government.',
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


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${outfit.className} dark:bg-gray-900`}>
        <AntdRegistry>
          <ToastProvider>
            <ConfigProvider theme={theme} prefixCls="wait">
              {/* <AnimatedCursor
              innerSize={8}
              outerSize={35}
              innerScale={1}
              outerScale={2}
              outerAlpha={0}
              outerStyle={{
                border: '3px solid var(--cursor-color)',
                zIndex: 9999,
              }}
              innerStyle={{
                backgroundColor: 'var(--cursor-color)',
                zIndex: 9999,
              }}
            /> */}
              <ThemeProvider>
                <SidebarProvider>{children}</SidebarProvider>
              </ThemeProvider>
            </ConfigProvider>
          </ToastProvider>
        </AntdRegistry>
      </body>
      {/* <script src="https://cdn.ux4g.gov.in/tools/accessibility-widget.js"></script> */}
    </html>
  );
}
