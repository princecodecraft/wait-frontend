'use client';
import React from 'react';
import { Tabs, Card, Typography, message, Form, Spin } from 'antd';
import { LogIn, Scale, LogOut, AlertCircle } from 'lucide-react';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { ConfigForm } from '@/components/admin/inventory/ConfigForm';
import { inventoryLogsConfig } from '@/components/admin/inventory/inventoryLogsConfig';
import { VehicleService } from '@/services/vehicles/vehicle.service';

const { Title } = Typography;

const VehicleEntryExitPage = () => {
  const [activeTab, setActiveTab] = React.useState('1');
  const [visitData, setVisitData] = React.useState<any>(null);
  const [gateInForm] = Form.useForm();
  const [weighbridgeForm] = Form.useForm();
  const [gateOutForm] = Form.useForm();

  // const [existingVehicleId, setExistingVehicleId] = React.useState<number | null>(null);
  // const [isLoadingVehicle, setIsLoadingVehicle] = React.useState(false);

  // const vehicleNumber = Form.useWatch('vehicleNumber', gateInForm);

  /*
  React.useEffect(() => {
    // ... removed auto-fetch logic as per request ...
  }, ...);
  */

  // Watch weights for auto-calculation
  const loadedWeight = Form.useWatch('loadedWeight', weighbridgeForm);
  const emptyWeight = Form.useWatch('emptyWeight', weighbridgeForm);

  React.useEffect(() => {
    if (loadedWeight !== undefined && emptyWeight !== undefined) {
      const net = Math.max(0, loadedWeight - emptyWeight);
      weighbridgeForm.setFieldsValue({ netWeight: net });
    }
  }, [loadedWeight, emptyWeight, weighbridgeForm]);

  const handleGateInFinish = async (values: any) => {
    try {
      const generatedVisitId = `V-${Math.floor(1000 + Math.random() * 9000)}`;
      setVisitData({
        visitId: generatedVisitId,
        vehicleNumber: values.vehicleNumber,
      });

      // Pre-fill weighbridge form
      weighbridgeForm.setFieldsValue({
        vehicleNumber: values.vehicleNumber,
      });

      gateOutForm.setFieldsValue({ visitId: generatedVisitId, vehNo: values.vehicleNumber });
      message.success(`Entry Saved! Visit ID: ${generatedVisitId}`);
      setActiveTab('2');
    } catch (error) {
      message.error('Failed to save entry');
    }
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
        <Card className="rounded-2xl border border-app-default bg-app-surface shadow-theme-xs dark:bg-gray-800 dark:border-gray-700">
          <Title level={4} className="mb-4 !text-[var(--color-app-text-primary)] dark:!text-white">
            Vehicle Entry (Gate In)
          </Title>
          <ConfigForm
            form={gateInForm}
            config={inventoryLogsConfig.gateIn}
            onFinish={handleGateInFinish}
            submitButtonText="Save Entry (PROVISIONAL)"
            extra={
              <span className="text-xs italic text-app-muted dark:text-gray-400">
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
        <Card className="rounded-2xl border border-app-default bg-app-surface shadow-theme-xs dark:bg-gray-800 dark:border-gray-700">
          <Title level={4} className="mb-4 !text-[var(--color-app-text-primary)] dark:!text-white">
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
            initialValues={{
              visitId: visitData?.visitId, // Pre-fill visitId from state
              vehicleNumber: visitData?.vehicleNumber, // Pre-fill vehicleNumber from state
            }}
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
        <Card className="rounded-2xl border border-app-default bg-app-surface shadow-theme-xs dark:bg-gray-800 dark:border-gray-700">
          <Title level={4} className="mb-4 !text-[var(--color-app-text-primary)] dark:!text-white">
            Final Confirmation (Gate Out)
          </Title>
          <div className="mb-6 flex gap-3 rounded-lg border border-warning-100 bg-warning-25 p-4 dark:bg-orange-900/20 dark:border-orange-900/30">
            <AlertCircle className="mt-1 h-5 w-5 text-[var(--color-app-status-warning)] dark:text-orange-400" />
            <div className="text-sm text-[var(--color-app-status-warning)] dark:text-orange-400">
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
        <div className="rounded-2xl border border-app-default bg-app-surface p-6 shadow-theme-xs dark:bg-gray-800 dark:border-gray-700">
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
