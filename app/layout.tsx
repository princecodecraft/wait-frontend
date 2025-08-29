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
    </html>
  );
}
