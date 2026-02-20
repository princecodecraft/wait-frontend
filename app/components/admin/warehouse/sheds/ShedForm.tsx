'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, Card, Typography, Alert } from 'antd';
import { Package, Weight, Activity, Info } from 'lucide-react';
import { useFormik, FormikProvider, Form } from 'formik';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';
import { handleApiError } from '@/lib/http/handleApiError';
import { Shed, CreateShedPayload, UpdateShedPayload, SHED_TYPES } from '@/types/shed.types';
import {
  buildShedSchema,
  normalizeShedToFormValues,
  buildShedPayload,
  ShedFormValues,
} from '@/validations/shed.validator';
import { ShedService } from '@/services/warehouse/shed.service';
import { WarehouseService, Warehouse } from '@/services/warehouse/warehouse.service';

interface ShedFormProps {
  mode: 'create' | 'update';
  shed?: Shed | null;
}

const ShedForm = ({ mode, shed }: ShedFormProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [warehouses, setWarehouses] = useState<{ label: string; value: number }[]>([]);
  const [loading, setLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(mode === 'create');
  const [parentWarehouse, setParentWarehouse] = useState<Warehouse | null>(null);

  const validationSchema = useMemo(() => buildShedSchema(), []);
  const initialValues = useMemo(() => normalizeShedToFormValues(shed), [shed]);

  const fetchWarehouses = useCallback(async () => {
    try {
      const res = await WarehouseService.fetchList({ limit: 1000 }); // Fetch all
      setWarehouses(
        res.data.map((w: any) => ({
          label: w.warehouseName,
          value: w.id,
        })),
      );
    } catch (error) {
      if (!isCanceledError(error)) {
        toasts.error('Failed to fetch warehouses');
      }
    }
  }, []);

  const fetchParentWarehouse = useCallback(async (id: number) => {
    try {
      const res = await WarehouseService.fetchById(id);
      setParentWarehouse(res);
    } catch (error) {
      console.error('Failed to fetch parent warehouse', error);
    }
  }, []);

  useEffect(() => {
    fetchWarehouses();
  }, [fetchWarehouses]);

  const formik = useFormik<ShedFormValues>({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values, helpers) => {
      setLoading(true);
      try {
        const payload = buildShedPayload({
          ...values,
          isDividedInSections: parentWarehouse?.isDividedInSections ?? false,
        });
        if (mode === 'create') {
          await ShedService.create(payload as CreateShedPayload);
          toasts.success('Shed created successfully');
        } else {
          if (!shed?.id) throw new Error('Shed ID missing for update');
          await ShedService.update(shed.id, payload as UpdateShedPayload);
          toasts.success('Shed updated successfully');
        }
        router.push('/admin/warehouse/sheds');
      } catch (error) {
        handleApiError(error, toasts);
      } finally {
        setLoading(false);
        helpers.setSubmitting(false);
      }
    },
  });

  const queryWarehouseId = searchParams.get('warehouseId');
  useEffect(() => {
    if (mode === 'create' && queryWarehouseId && !formik.values.warehouseId) {
      formik.setFieldValue('warehouseId', Number(queryWarehouseId));
    }
  }, [queryWarehouseId, mode, formik.values.warehouseId, formik.setFieldValue]);

  useEffect(() => {
    const warehouseId = formik.values.warehouseId;
    if (warehouseId) {
      fetchParentWarehouse(Number(warehouseId));
    } else {
      setParentWarehouse(null);
    }
  }, [formik.values.warehouseId, fetchParentWarehouse]);

  useEffect(() => {
    if (mode === 'create' && formik.values.shedName && formik.values.shedType) {
      const nameInitials = formik.values.shedName
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase();
      const typeInitials = formik.values.shedType
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase();
      const code = `${nameInitials}-${typeInitials}`;
      formik.setFieldValue('shedCode', code);
    }
  }, [formik.values.shedName, formik.values.shedType, mode, formik.setFieldValue]);

  // Calculations using useMemo
  const floorArea = useMemo(() => {
    const l = Number(formik.values.length) || 0;
    const w = Number(formik.values.width) || 0;
    return l * w;
  }, [formik.values.length, formik.values.width]);

  const grossStorageVolume = useMemo(() => {
    const l = Number(formik.values.length) || 0;
    const w = Number(formik.values.width) || 0;
    const h = Number(formik.values.height) || 0;
    return l * w * h;
  }, [formik.values.length, formik.values.width, formik.values.height]);

  const maxNoOfBags = useMemo(() => {
    const weight = Number(formik.values.storageCapacity) || 0;
    return weight * 20;
  }, [formik.values.storageCapacity]);

  const currentNoOfBags = useMemo(() => {
    const weight = Number(formik.values.currentWeight) || 0;
    return weight * 20;
  }, [formik.values.currentWeight]);

  // Syncing dependent values using useEffect
  useEffect(() => {
    formik.setFieldValue('floorArea', floorArea > 0 ? floorArea.toFixed(2) : '');
  }, [floorArea]);

  useEffect(() => {
    formik.setFieldValue(
      'grossStorageVolume',
      grossStorageVolume > 0 ? grossStorageVolume.toFixed(2) : '',
    );
  }, [grossStorageVolume]);

  useEffect(() => {
    formik.setFieldValue('maxNoOfBags', maxNoOfBags > 0 ? Math.floor(maxNoOfBags) : '');
  }, [maxNoOfBags]);

  useEffect(() => {
    formik.setFieldValue('currentNoOfBags', currentNoOfBags > 0 ? Math.floor(currentNoOfBags) : '');
  }, [currentNoOfBags]);

  const utilization = useMemo(() => {
    const current = Number(formik.values.currentWeight) || 0;
    const max = Number(formik.values.storageCapacity) || 0;
    if (max === 0) return 0;
    return Math.min(100, Math.round((current / max) * 100));
  }, [formik.values.currentWeight, formik.values.storageCapacity]);

  return (
    <Card className="w-full">
      <div className="mb-6">
        <Typography.Title level={3}>
          {mode === 'create' ? 'Create New Shed' : 'Update Shed'}
        </Typography.Title>
      </div>

      <FormikProvider value={formik}>
        <Form className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SelectInput
              name="warehouseId"
              label="Warehouse"
              options={warehouses as any}
              required
              loading={warehouses.length === 0}
              disabled={!isEditMode || warehouses.length === 0}
            />
            <SelectInput
              name="shedType"
              label="Shed Type"
              options={SHED_TYPES}
              disabled={!isEditMode}
            />
            <TextInput name="shedName" label="Shed Name" required disabled={!isEditMode} />

            <TextInput
              name="shedCode"
              label="Shed Code"
              disabled={true}
              placeholder="Auto-generated"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <TextInput
              name="length"
              label="Length (m)"
              type="number"
              required
              disabled={!isEditMode}
              min={0}
            />
            <TextInput
              name="width"
              label="Width (m)"
              type="number"
              required
              disabled={!isEditMode}
              min={0}
            />
            <TextInput
              name="height"
              label="Height (m)"
              type="number"
              required
              disabled={!isEditMode}
              min={0}
            />
            <TextInput
              name="floorArea"
              label="Shed Floor Area (Sq m)"
              type="number"
              disabled={true}
              placeholder="Auto-calculated"
            />
            <TextInput
              name="grossStorageVolume"
              label="Shed Storage Volume (m³)"
              type="number"
              disabled={true}
              placeholder="Auto-calculated"
            />
          </div>

          {parentWarehouse && (
            <div className="space-y-6">
              {!parentWarehouse.isDividedInSections ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Max Storage Card */}
                  <div className="relative overflow-hidden rounded-xl border border-app-default bg-gradient-to-br from-app-surface to-app-elevated p-6 shadow-theme-sm transition-all hover:shadow-theme-md dark:from-gray-800 dark:to-gray-900 dark:border-gray-700">
                    <div className="absolute -right-6 -top-6 text-app-primary/5 dark:text-white/5">
                      <Weight size={120} />
                    </div>

                    <div className="relative z-10">
                      <div className="mb-6 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                          <Weight size={20} />
                        </div>
                        <h4 className="text-base font-bold text-app-strong uppercase tracking-wider">
                          Max Storage Capacity
                        </h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <TextInput
                          name="storageCapacity"
                          label="Max Weight (MT)"
                          placeholder="Enter weight in MT"
                          disabled={!isEditMode}
                          type="number"
                          min={0}
                        />
                        <div className="flex flex-col justify-end p-4 rounded-lg bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30">
                          <span className="text-xs font-semibold text-blue-600/70 dark:text-blue-400/70 uppercase">
                            Total Bags
                          </span>
                          <span className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                            {formik.values.maxNoOfBags || '0'}
                            <span className="ml-1 text-sm font-medium opacity-70">Bags</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Current Storage Card */}
                  <div className="relative overflow-hidden rounded-xl border border-app-default bg-gradient-to-br from-app-surface to-app-elevated p-6 shadow-theme-sm transition-all hover:shadow-theme-md dark:from-gray-800 dark:to-gray-900 dark:border-gray-700">
                    <div className="absolute -right-6 -top-6 text-emerald-500/5 dark:text-emerald-400/5">
                      <Package size={120} />
                    </div>

                    <div className="relative z-10">
                      <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                            <Package size={20} />
                          </div>
                          <h4 className="text-base font-bold text-app-strong uppercase tracking-wider">
                            Current Occupancy
                          </h4>
                        </div>
                        <div className={`flex flex-col items-end`}>
                          <span className="text-xs font-bold uppercase text-app-muted">
                            Utilization
                          </span>
                          <span
                            className={`text-lg font-extrabold ${utilization > 90 ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'}`}
                          >
                            {utilization}%
                          </span>
                        </div>
                      </div>

                      <div className="mb-6 space-y-1.5">
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ease-out ${
                              utilization > 90
                                ? 'bg-gradient-to-r from-red-500 to-orange-400'
                                : 'bg-gradient-to-r from-emerald-500 to-teal-400'
                            }`}
                            style={{ width: `${utilization}%` }}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <TextInput
                          name="currentWeight"
                          label="Current Weight (MT)"
                          placeholder="Current MT"
                          disabled={!isEditMode}
                          type="number"
                          min={0}
                        />
                        <div className="flex flex-col justify-end p-4 rounded-lg bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30">
                          <span className="text-xs font-semibold text-emerald-600/70 dark:text-emerald-400/70 uppercase">
                            Current Bags
                          </span>
                          <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                            {formik.values.currentNoOfBags || '0'}
                            <span className="ml-1 text-sm font-medium opacity-70">Bags</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <Button onClick={() => router.back()}>Cancel</Button>
            {!isEditMode && mode === 'update' && (
              <Button type="primary" onClick={() => setIsEditMode(true)}>
                Edit
              </Button>
            )}
            {isEditMode && (
              <Button type="primary" htmlType="submit" loading={loading}>
                {mode === 'create' ? 'Create' : 'Update'}
              </Button>
            )}
          </div>
        </Form>
      </FormikProvider>
    </Card>
  );
};

export default ShedForm;
