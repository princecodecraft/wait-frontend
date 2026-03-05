'use client';
import React from 'react';
import { Tabs, Card, Typography, message, Form, Spin } from 'antd';
import { LogIn, LogOut, AlertCircle } from 'lucide-react';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { ConfigForm } from '@/components/admin/inventory/ConfigForm';
import { inventoryLogsConfig } from '@/components/admin/inventory/inventoryLogsConfig';
import { VehicleService } from '@/services/vehicles/vehicle.service';
import {
  InventoryLogService,
  VehicleEntryPayload,
} from '@/services/inventory/inventory-log.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { useSearchParams } from 'next/navigation';

import { WarehouseService } from '@/services/warehouse/warehouse.service';
import { GateService } from '@/services/warehouse/gate.service';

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

const generateVisitId = () => {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const randomStr = Math.floor(1000 + Math.random() * 9000);
  return `VST-${dateStr}-${randomStr}`;
};

const VehicleEntryExitPage = () => {
  const searchParams = useSearchParams();
  const entryId = searchParams.get('id');
  const initialTab = searchParams.get('tab') || '1';

  const [activeTab, setActiveTab] = React.useState(initialTab);
  const [visitData, setVisitData] = React.useState<any>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [warehouses, setWarehouses] = React.useState<any[]>([]);
  const [isFetchingWarehouses, setIsFetchingWarehouses] = React.useState(false);
  const [vehicles, setVehicles] = React.useState<any[]>([]);
  const [isFetchingVehicles, setIsFetchingVehicles] = React.useState(false);
  const [gates, setGates] = React.useState<any[]>([]);
  const [isFetchingGates, setIsFetchingGates] = React.useState(false);

  const [gateInForm] = Form.useForm();
  const [gateOutForm] = Form.useForm();

  // Sync activeTab with query parameter if it changes
  React.useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && (tab === '1' || tab === '3')) {
      setActiveTab(tab);
    }
  }, [searchParams]);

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
      if (!entryId || entryId === 'undefined') return;
      setIsLoading(true);
      try {
        const entry = await InventoryLogService.getVehicleEntryById(entryId);
        if (entry) {
          const formData = {
            ...entry,
            entryTime: formatReadableDate(entry.entryTime),
            vehicleNumber: entry.vehicleId,
            expectedBags: entry.expectedQuantity || entry.expectedBags,
          };
          gateInForm.setFieldsValue(formData);

          const vehiclePlate = entry.vehicleNumber;
          setVisitData({
            id: entry.id,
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

  // Watch warehouseId for gate filtering
  const selectedWarehouseId = Form.useWatch('warehouseId', gateInForm);

  // Fetch gates when warehouse changes
  React.useEffect(() => {
    const fetchGates = async () => {
      if (!selectedWarehouseId) {
        setGates([]);
        return;
      }
      setIsFetchingGates(true);
      try {
        const res = await GateService.fetchList({
          warehouseId: Number(selectedWarehouseId),
          limit: 1000,
        });
        setGates(res.data || []);
      } catch (error) {
        console.error('Failed to fetch gates for warehouse', selectedWarehouseId, error);
        setGates([]);
      } finally {
        setIsFetchingGates(false);
      }
    };

    // Reset gate selection and fetch new ones
    gateInForm.setFieldValue('gateId', undefined);
    fetchGates();
  }, [selectedWarehouseId, gateInForm]);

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
      if (field.name === 'gateId') {
        return {
          ...field,
          options: (Array.isArray(gates) ? gates : []).map(g => ({
            label: g.gateName,
            value: g.id,
          })),
          props: {
            ...field.props,
            loading: isFetchingGates,
            showSearch: true,
            disabled: !selectedWarehouseId,
          },
        };
      }
      if (field.name === 'vehicleNumber') {
        return {
          ...field,
          options: vehicles.map(v => ({
            label: v.truckNumber,
            value: v.id, // Use vehicle ID as value
          })),
          props: { ...field.props, loading: isFetchingVehicles, showSearch: true },
        };
      }
      return field;
    });
  }, [
    warehouses,
    isFetchingWarehouses,
    vehicles,
    isFetchingVehicles,
    gates,
    isFetchingGates,
    selectedWarehouseId,
  ]);

  const gateOutConfig = React.useMemo(() => {
    return inventoryLogsConfig.gateOut.map(field => {
      if (field.name === 'exitGateId') {
        return {
          ...field,
          options: (Array.isArray(gates) ? gates : []).map(g => ({
            label: g.gateName,
            value: g.id,
          })),
          props: {
            ...field.props,
            loading: isFetchingGates,
            showSearch: true,
            disabled: !selectedWarehouseId,
          },
        };
      }
      return field;
    });
  }, [gates, isFetchingGates, selectedWarehouseId]);

  // Ensure form values are synced when visitData changes
  React.useEffect(() => {
    if (visitData) {
      gateOutForm.setFieldsValue({
        vehicleEntryId: visitData.id,
        vehNo: visitData.vehicleNumber,
        exitTime: formatReadableDate(new Date().toISOString()),
      });
    }
  }, [visitData, gateOutForm]);

  const handleGateInFinish = async (values: any) => {
    setIsSubmitting(true);
    try {
      const selectedVehicle = vehicles.find(v => v.id === values.vehicleNumber);
      const vehiclePlate = selectedVehicle?.truckNumber || '';
      const vehicleId = Number(values.vehicleNumber);
      const expectedQuantity = values.expectedBags ? Number(values.expectedBags) : 0;

      const payload = {
        ...values,
        warehouseId: Number(values.warehouseId),
        gateId: values.gateId ? Number(values.gateId) : undefined,
        bagWeightKg: values.bagWeightKg ? Number(values.bagWeightKg) : 50,
        expectedQuantity: expectedQuantity,
        vehicleId: vehicleId,
        mode: values.mode || 'MANUAL',
        status: values.status || 'IN_PROGRESS',
        transporterName: values.transporter,
      };

      let entry;
      if (entryId) {
        entry = await InventoryLogService.updateVehicleEntry(entryId, payload);
        message.success(`Entry Updated!`);
      } else {
        const createPayload: VehicleEntryPayload = {
          ...payload,
          VisitId: generateVisitId(),
          vehicle: vehiclePlate,
          expectedQuantity: expectedQuantity,
          vehicleId: vehicleId,
          bagWeightKg: values.bagWeightKg ? Number(values.bagWeightKg) : null,
          mode: values.mode || null,
          status: values.status || 'IN_PROGRESS',
          entryTime: values.entryTime ? new Date().toISOString() : new Date().toISOString(),
          transporterName: values.transporter,
        };
        // @ts-ignore
        delete createPayload.vehicleNumber;
        // @ts-ignore
        delete createPayload.transporter;

        entry = await InventoryLogService.createVehicleEntry(createPayload);
        message.success('New Entry Saved!');
      }

      const entryIdToUse = entry?.id || entry?.data?.id || values.VisitId || entry?.VisitId;
      setVisitData({
        id: entryIdToUse, // Real database ID or VisitId
        vehicleNumber: vehiclePlate,
        commodity: values.commodity,
        entryTime: values.entryTime,
      });

      // Pre-fill gate out form
      gateOutForm.setFieldsValue({
        vehicleEntryId: entry?.id,
        vehNo: vehiclePlate,
        exitTime: formatReadableDate(new Date().toISOString()),
      });

      message.success(`Entry Saved for ${vehiclePlate}!`);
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
        vehicleEntryId: Number(visitData?.id || values.vehicleEntryId),
        exitGateId: Number(values.exitGateId),
        exitTime: new Date().toISOString(),
        remarks: values.remarks || '',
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
            config={gateOutConfig}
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
