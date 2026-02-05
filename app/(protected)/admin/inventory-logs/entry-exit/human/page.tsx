'use client';
import React from 'react';
import { Card, Typography } from 'antd';
import { User } from 'lucide-react';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';

const { Title } = Typography;

const HumanEntryExitPage = () => {
    return (
        <div className="min-h-screen bg-gray-50/50">
            <PageBreadCrumb
                pageTitle="Human Entry / Exit"
                breadcrumbs={[
                    { label: 'Inventory Logs', href: '/admin/inventory-logs' },
                    { label: 'Entry / Exit', href: '#' },
                    { label: 'Human', href: '#' },
                ]}
            />
            <div className="max-w-6xl mx-auto p-4 lg:p-6">
                <Card className="shadow-sm rounded-xl border-gray-100 dark:bg-gray-900 dark:border-gray-800 text-center py-20">
                    <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
                        <User className="w-10 h-10 text-gray-400" />
                    </div>
                    <Title level={2} className="dark:text-gray-100">Coming Soon</Title>
                    <p className="text-gray-500 max-w-sm mx-auto">
                        The Human Entry / Exit logging system is currently under development and will be available in the next release.
                    </p>
                </Card>
            </div>
        </div>
    );
};

export default HumanEntryExitPage;
