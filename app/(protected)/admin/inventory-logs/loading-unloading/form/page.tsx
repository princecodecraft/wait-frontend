'use client';
import React from 'react';
import { Card, Typography, message, Form } from 'antd';
import { BaggageClaim } from 'lucide-react';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { ConfigForm } from '@/components/inventory/ConfigForm';
import { inventoryLogsConfig } from '@/components/inventory/inventoryLogsConfig';

const { Title } = Typography;

const OperationsPage = () => {
    const [form] = Form.useForm();

    const onFinish = (values: any) => {
        message.success('Operational record saved successfully');
    };

    return (
        <div className="min-h-screen bg-gray-50/50">
            <PageBreadCrumb
                pageTitle="Loading / Unloading"
                breadcrumbs={[
                    { label: 'Inventory Logs', href: '/admin/inventory-logs' },
                    { label: 'Loading / Unloading', href: '/admin/inventory-logs/loading-unloading' },
                ]}
            />
            <div className="max-w-6xl mx-auto p-4 lg:p-6">
                <Card className="shadow-sm rounded-xl border-gray-100 dark:bg-gray-900 dark:border-gray-800">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="p-3 bg-brand-50 dark:bg-brand-500/10 rounded-xl text-blue-500">
                            <BaggageClaim className="w-8 h-8" />
                        </div>
                        <div>
                            <Title level={3} className="!m-0 dark:text-gray-100">Operation Record</Title>
                            <p className="text-gray-500 dark:text-gray-400 mt-1">Capture loading and unloading activities</p>
                        </div>
                    </div>

                    <ConfigForm
                        form={form}
                        config={inventoryLogsConfig.operations}
                        onFinish={onFinish}
                        submitButtonText="Save Record"
                        submitButtonProps={{ className: 'bg-brand-500 mt-4 px-10 rounded-lg h-12' }}
                    />
                </Card>
            </div>
        </div>
    );
};

export default OperationsPage;
