'use client';

import React from 'react';
import { ConfigProvider, theme as antTheme } from 'antd';
import { useTheme } from '@/context/ThemeContext';
import baseTheme from '@theme/themeConfig';

export default function AntdConfigProvider({ children }: { children: React.ReactNode }) {
    const { theme } = useTheme();

    return (
        <ConfigProvider
            theme={{
                ...baseTheme,
                algorithm: theme === 'dark' ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
                token: {
                    ...baseTheme.token,
                    colorBgContainer: theme === 'dark' ? '#101828' : '#ffffff',
                },
                components: {
                    Table: {
                        colorBgContainer: theme === 'dark' ? '#101828' : '#ffffff',
                        headerBg: theme === 'dark' ? '#1d2939' : '#fafafa',
                        borderColor: theme === 'dark' ? '#344054' : '#f0f0f0',
                        rowHoverBg: theme === 'dark' ? '#1d2939' : '#fafafa',
                    },
                },
            }}
            prefixCls="wait"
        >
            {children}
        </ConfigProvider>
    );
}
