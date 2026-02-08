'use client';
import React from 'react';
import { Tabs, Card, Typography, message, Form } from 'antd';
import { LogIn, Scale, LogOut, AlertCircle } from 'lucide-react';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { ConfigForm } from '@/components/admin/inventory/ConfigForm';
import { inventoryLogsConfig } from '@/components/admin/inventory/inventoryLogsConfig';

const { Title } = Typography;

const VehicleEntryExitPage = () => {
  const [activeTab, setActiveTab] = React.useState('1');
  const [visitData, setVisitData] = React.useState<any>(null);
  const [gateInForm] = Form.useForm();
  const [weighbridgeForm] = Form.useForm();
  const [gateOutForm] = Form.useForm();

  const handleGateInFinish = (values: any) => {
    const generatedVisitId = `V-${Math.floor(1000 + Math.random() * 9000)}`;
    setVisitData({
      visitId: generatedVisitId,
      vehicleNumber: values.vehicleNumber,
    });
    weighbridgeForm.setFieldsValue({ visitId: generatedVisitId });
    gateOutForm.setFieldsValue({ visitId: generatedVisitId, vehNo: values.vehicleNumber });
    message.success(`Entry Saved! Visit ID: ${generatedVisitId}`);
    setActiveTab('2');
  };

  const items = [
    {
      key: '1',
      label: (
        <span className="flex items-center gap-2">
          <LogIn className="w-4 h-4" /> Gate In
        </span>
      ),
      children: (
        <Card className="rounded-2xl border border-app-default bg-app-surface shadow-theme-xs">
          <Title level={4} className="mb-4 !text-[var(--color-app-text-primary)]">
            Vehicle Entry (Gate In)
          </Title>
          <ConfigForm
            form={gateInForm}
            config={inventoryLogsConfig.gateIn}
            onFinish={handleGateInFinish}
            submitButtonText="Save Entry (PROVISIONAL)"
            extra={
              <span className="text-xs italic text-app-muted">
                ✳️ Visit ID will be generated automatically
              </span>
            }
            initialValues={{
              entryTime: new Date().toLocaleString(),
              gateId: 'GT-01',
              operatorId: 'OP-44',
            }}
          />
        </Card>
      ),
    },
    {
      key: '2',
      label: (
        <span className="flex items-center gap-2">
          <Scale className="w-4 h-4" /> Weighbridge
        </span>
      ),
      children: (
        <Card className="rounded-2xl border border-app-default bg-app-surface shadow-theme-xs">
          <Title level={4} className="mb-4 !text-[var(--color-app-text-primary)]">
            Weight & Verification
          </Title>
          <ConfigForm
            form={weighbridgeForm}
            config={inventoryLogsConfig.weighbridge}
            onFinish={() => {
              message.success('Weight data saved');
              setActiveTab('3');
            }}
            submitButtonText="Save Weight Data"
          />
        </Card>
      ),
    },
    {
      key: '3',
      label: (
        <span className="flex items-center gap-2">
          <LogOut className="w-4 h-4" /> Gate Out
        </span>
      ),
      children: (
        <Card className="rounded-2xl border border-app-default bg-app-surface shadow-theme-xs">
          <Title level={4} className="mb-4 !text-[var(--color-app-text-primary)]">
            Final Confirmation (Gate Out)
          </Title>
          <div className="mb-6 flex gap-3 rounded-lg border border-warning-100 bg-warning-25 p-4">
            <AlertCircle className="mt-1 h-5 w-5 text-[var(--color-app-status-warning)]" />
            <div className="text-sm text-[var(--color-app-status-warning)]">
              <strong>Warning:</strong> Confirming exit will close the visit cycle for this vehicle.
            </div>
          </div>
          <ConfigForm
            form={gateOutForm}
            config={inventoryLogsConfig.gateOut}
            onFinish={() => message.success('Vehicle Exit Finalized!')}
            submitButtonText="Confirm Exit (CONFIRMED)"
            submitButtonProps={{ danger: true, className: 'font-semibold' }}
            initialValues={{ exitTime: new Date().toLocaleString() }}
          />
        </Card>
      ),
    },
  ];

  return (
    <>
      <PageBreadCrumb
        pageTitle="Vehicle Entry / Exit"
        breadcrumbs={[
          { label: 'Inventory Logs', href: '/admin/inventory-logs' },
          { label: 'Entry / Exit', href: '#' },
          { label: 'Vehicle', href: '/admin/inventory-logs/entry-exit/vehicle' },
        ]}
      />
      <div className="w-full">
        <div className="rounded-2xl border border-app-default bg-app-surface p-6 shadow-theme-xs">
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={items}
            className="custom-tabs"
          />
        </div>
      </div>
    </>
  );
};

export default VehicleEntryExitPage;
