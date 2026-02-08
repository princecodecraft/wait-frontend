'use client';
import React from 'react';
import { Card, Typography, message, Form } from 'antd';
import { BaggageClaim } from 'lucide-react';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { ConfigForm } from '@/components/admin/inventory/ConfigForm';
import { inventoryLogsConfig } from '@/components/admin/inventory/inventoryLogsConfig';

const { Title } = Typography;

const OperationsPage = () => {
  const [form] = Form.useForm();

  const onFinish = (values: any) => {
    message.success('Operational record saved successfully');
  };

  return (
    <>
      <PageBreadCrumb
        pageTitle="Loading / Unloading"
        breadcrumbs={[
          { label: 'Inventory Logs', href: '/admin/inventory-logs' },
          { label: 'Loading / Unloading', href: '/admin/inventory-logs/loading-unloading' },
        ]}
      />
      <div className="w-full">
        <Card className="rounded-2xl border border-app-default bg-app-surface shadow-theme-xs">
          <div className="flex items-center gap-4 mb-8">
            <div className="rounded-xl bg-app-elevated p-3 text-app-primary">
              <BaggageClaim className="w-8 h-8" />
            </div>
            <div>
              <Title level={3} className="!m-0 !text-[var(--color-app-text-primary)]">
                Operation Record
              </Title>
              <p className="mt-1 text-app-muted">Capture loading and unloading activities</p>
            </div>
          </div>

          <ConfigForm
            form={form}
            config={inventoryLogsConfig.operations}
            onFinish={onFinish}
            submitButtonText="Save Record"
          />
        </Card>
      </div>
    </>
  );
};

export default OperationsPage;
