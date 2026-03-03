'use client';
import React from 'react';
import { Tabs, Card, Typography, message, Form, Spin } from 'antd';
import { LogIn, Scale, LogOut, AlertCircle } from 'lucide-react';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { ConfigForm } from '@/components/admin/inventory/ConfigForm';
import { inventoryLogsConfig } from '@/components/admin/inventory/inventoryLogsConfig';
import { VehicleService } from '@/services/vehicles/vehicle.service';
import { InventoryLogService } from '@/services/inventory/inventory-log.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { useSearchParams } from 'next/navigation';

import { WarehouseService } from '@/services/warehouse/warehouse.service';

const { Title } = Typography;

const formatReadableDate = (dateString?: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const VehicleEntryExitPage = () => {
  const [activeTab, setActiveTab] = React.useState('1');
  const [visitData, setVisitData] = React.useState<any>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [warehouses, setWarehouses] = React.useState<any[]>([]);
  const [isFetchingWarehouses, setIsFetchingWarehouses] = React.useState(false);
  const [vehicles, setVehicles] = React.useState<any[]>([]);
  const [isFetchingVehicles, setIsFetchingVehicles] = React.useState(false);

  const searchParams = useSearchParams();
  const entryId = searchParams.get('id');
  const isEdit = searchParams.get('edit') === '1';
  const [gateInForm] = Form.useForm();
  const [weighbridgeForm] = Form.useForm();
  const [gateOutForm] = Form.useForm();

  // Fetch warehouses and vehicles on mount
  React.useEffect(() => {
    const fetchData = async () => {
      setIsFetchingWarehouses(true);
      setIsFetchingVehicles(true);
      try {
        const [warehouseRes, vehicleRes] = await Promise.all([
          WarehouseService.fetchList({ limit: 100 }),
          VehicleService.fetchList({ limit: 0 } as any),
        ]);
        setWarehouses(warehouseRes.data || []);
        setVehicles(vehicleRes.data || []);
      } catch (error) {
        console.error('Failed to fetch initial data', error);
      } finally {
        setIsFetchingWarehouses(false);
        setIsFetchingVehicles(false);
      }
    };
    fetchData();
  }, []);

  // Fetch existing data if entryId is present
  React.useEffect(() => {
    const fetchEntryData = async () => {
      if (!entryId) return;
      setIsLoading(true);
      try {
        const entry = await InventoryLogService.getVehicleEntryById(entryId);
        if (entry) {
          const formData = {
            ...entry,
            entryTime: formatReadableDate(entry.entryTime),
          };
          gateInForm.setFieldsValue(formData);

          const vehiclePlate = entry.vehicleNumber;
          setVisitData({
            id: entry.id,
            visitId: entry.id,
            vehicleNumber: vehiclePlate,
            commodity: entry.commodity,
            entryTime: entry.entryTime,
          });
        }
      } catch (error) {
        handleApiError(error, message as any);
      } finally {
        setIsLoading(false);
      }
    };
    fetchEntryData();
  }, [entryId, gateInForm]);

  const gateInConfig = React.useMemo(() => {
    return inventoryLogsConfig.gateIn.map(field => {
      if (field.name === 'warehouseId') {
        return {
          ...field,
          options: warehouses.map(w => ({
            label: w.warehouseName,
            value: w.id,
          })),
          props: { ...field.props, loading: isFetchingWarehouses, showSearch: true },
        };
      }
      if (field.name === 'vehicleNumber') {
        return {
          ...field,
          options: vehicles.map(v => ({
            label: v.truckNumber,
            value: v.truckNumber, // Using truckNumber as value to match payload expectations
          })),
          props: { ...field.props, loading: isFetchingVehicles },
        };
      }
      return field;
    });
  }, [warehouses, isFetchingWarehouses, vehicles, isFetchingVehicles]);

  // Watch weights for auto-calculation
  const loadedWeight = Form.useWatch('loadedWeight', weighbridgeForm);
  const emptyWeight = Form.useWatch('emptyVehicleWeight', weighbridgeForm);

  React.useEffect(() => {
    if (loadedWeight !== undefined && emptyWeight !== undefined) {
      const net = Math.max(0, Number(loadedWeight) - Number(emptyWeight));
      weighbridgeForm.setFieldsValue({ netWeight: net });
    }
  }, [loadedWeight, emptyWeight, weighbridgeForm]);

  // Ensure form values are synced when visitData changes
  React.useEffect(() => {
    if (visitData) {
      weighbridgeForm.setFieldsValue({
        vehicleNumber: visitData.vehicleNumber,
        wbStation: 'WB-01',
      });
      gateOutForm.setFieldsValue({
        visitId: visitData.visitId,
        vehNo: visitData.vehicleNumber,
        wbStation: 'WB-01',
        commodity: visitData.commodity,
      });
    }
  }, [visitData, weighbridgeForm, gateOutForm]);

  const handleGateInFinish = async (values: any) => {
    setIsSubmitting(true);
    try {
      const payload = {
        ...values,
        warehouseId: Number(values.warehouseId),
        expectedBags: values.expectedBags ? Number(values.expectedBags) : 0,
        mode: values.mode || 'MANUAL',
      };

      let entry;
      if (entryId) {
        entry = await InventoryLogService.updateVehicleEntry(entryId, payload);
        message.success(`Entry Updated!`);
      } else {
        entry = await InventoryLogService.createVehicleEntry(payload);
        message.success('New Entry Saved!');
      }
      const visitIdFromApi = entry?.id || `V-${Math.floor(1000 + Math.random() * 9000)}`;

      const vehiclePlate = payload.vehicleNumber;

      setVisitData({
        id: entry?.id, // Real database ID
        visitId: visitIdFromApi,
        vehicleNumber: vehiclePlate,
        commodity: values.commodity,
        entryTime: values.entryTime,
      });

      // Pre-fill weighbridge form
      weighbridgeForm.setFieldsValue({
        vehicleNumber: vehiclePlate,
        wbStation: 'WB-01',
      });

      // Pre-fill gate out form
      gateOutForm.setFieldsValue({
        visitId: visitIdFromApi,
        vehNo: vehiclePlate,
        wbStation: 'WB-01',
        commodity: values.commodity,
      });

      message.success(`Entry Saved for ${vehiclePlate}!`);
      setActiveTab('2');
    } catch (error) {
      handleApiError(error, message as any);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWeighbridgeFinish = async (values: any) => {
    setIsSubmitting(true);
    try {
      if (!visitData?.id) {
        message.error('No vehicle entry found. Please complete Gate In first.');
        return;
      }

      const payload = {
        vehicleEntryId: visitData.id,
        operationType: values.operationType,
        loadedWeight: Number(values.loadedWeight),
        emptyVehicleWeight: Number(values.emptyVehicleWeight),
        netWeight: Number(values.netWeight || 0),
        wbStation: values.wbStation || 'WB-01',
        slipNumber: values.slipNumber,
      };

      await InventoryLogService.createWeightVerification(payload);
      message.success('Weight data saved');

      // Pre-fill final quantity in gate out form from net weight
      gateOutForm.setFieldsValue({
        finalQuantity: payload.netWeight,
        wbStation: payload.wbStation,
        commodity: visitData?.commodity,
      });

      setActiveTab('3');
    } catch (error) {
      handleApiError(error, message as any);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGateOutFinish = async (values: any) => {
    setIsSubmitting(true);
    try {
      const payload = {
        visitId: Number(visitData?.id || values.visitId),
        exitTime: new Date().toISOString(),
        finalQuantity: Number(values.finalQuantity),
        remarks: values.remarks || '',
        exitSlipUrl: values.exitUpload?.[0]?.url || null,
        wbStation: values.wbStation || 'WB-01',
        commodity: values.commodity || visitData?.commodity,
      };
      await InventoryLogService.finalizeVehicleExit(payload);
      message.success('Vehicle Exit Finalized!');
    } catch (error) {
      handleApiError(error, message as any);
    } finally {
      setIsSubmitting(false);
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
      forceRender: true,
      children: (
        <Card className="rounded-2xl border border-app-default bg-app-surface shadow-theme-xs dark:bg-gray-800 dark:border-gray-700">
          <Title level={4} className="mb-4 !text-[var(--color-app-text-primary)] dark:!text-white">
            Vehicle Entry (Gate In)
          </Title>
          <ConfigForm
            form={gateInForm}
            config={gateInConfig}
            onFinish={handleGateInFinish}
            submitButtonText="Save Entry"
            submitButtonProps={{ loading: isSubmitting }}
            initialValues={{
              entryTime: formatReadableDate(new Date().toISOString()),
              mode: 'MANUAL',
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
      forceRender: true,
      children: (
        <Card className="rounded-2xl border border-app-default bg-app-surface shadow-theme-xs dark:bg-gray-800 dark:border-gray-700">
          <Title level={4} className="mb-4 !text-[var(--color-app-text-primary)] dark:!text-white">
            Weight & Verification
          </Title>
          <ConfigForm
            form={weighbridgeForm}
            config={inventoryLogsConfig.weighbridge}
            onFinish={handleWeighbridgeFinish}
            submitButtonText="Save Weight Data"
            submitButtonProps={{ loading: isSubmitting }}
            initialValues={{
              visitId: visitData?.visitId, // Pre-fill visitId from state
              vehicleNumber: visitData?.vehicleNumber, // Pre-fill vehicleNumber from state
              wbStation: 'WB-01',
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
      forceRender: true,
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
            onFinish={handleGateOutFinish}
            submitButtonText="Confirm Exit (CONFIRMED)"
            submitButtonProps={{ danger: true, className: 'font-semibold', loading: isSubmitting }}
            initialValues={{
              exitTime: new Date().toLocaleString(),
              wbStation: 'WB-01',
            }}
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
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Spin size="large" />
          </div>
        ) : (
          <div className="rounded-2xl border border-app-default bg-app-surface p-6 shadow-theme-xs dark:bg-gray-800 dark:border-gray-700">
            <Tabs
              activeKey={activeTab}
              onChange={setActiveTab}
              items={items}
              className="custom-tabs"
            />
          </div>
        )}
      </div>
    </>
  );
};

export default VehicleEntryExitPage;
