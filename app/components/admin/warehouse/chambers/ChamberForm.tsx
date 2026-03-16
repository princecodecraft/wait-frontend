'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, Card, Typography } from 'antd';
import { Package, Weight } from 'lucide-react';

import { useFormik, FormikProvider, Form } from 'formik';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';
import { handleApiError } from '@/lib/http/handleApiError';
import { Chamber, CreateChamberPayload, UpdateChamberPayload } from '@/types/chamber.types';
import {
  buildChamberSchema,
  normalizeChamberToFormValues,
  buildChamberPayload,
  ChamberFormValues,
} from '@/validations/chamber.validator';
import { ChamberService } from '@/services/warehouse/chamber.service';
import { WarehouseService } from '@/services/warehouse/warehouse.service';
import { ShedService } from '@/services/warehouse/shed.service';

interface ChamberFormProps {
  mode: 'create' | 'update';
  chamber?: Chamber | null;
}

const ChamberForm = ({ mode, chamber }: ChamberFormProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [warehouses, setWarehouses] = useState<{ label: string; value: number }[]>([]);
  const [sheds, setSheds] = useState<{ label: string; value: number; storageCapacity?: number }[]>(
    [],
  );
  const [loading, setLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(mode === 'create');

  const validationSchema = useMemo(() => buildChamberSchema(), []);
  const initialValues = useMemo(() => normalizeChamberToFormValues(chamber), [chamber]);

  const fetchWarehouses = useCallback(async () => {
    try {
      const res = await WarehouseService.fetchList({ limit: 1000 });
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

  const fetchSheds = useCallback(async (warehouseId: number) => {
    try {
      // Pass both camelCase and snake_case to be safe
      const res = await ShedService.fetchList({
        warehouseId,
        warehouse_id: warehouseId,
        limit: 1000,
      } as any);

      // Client-side fallback filter: Ensure only sheds belonging to this warehouse are shown
      const filteredSheds = res.data.filter((s: any) => {
        const shedWarehouseId = s.warehouseId || s.warehouse_id || s.warehouse?.id;
        return Number(shedWarehouseId) === Number(warehouseId);
      });

      setSheds(
        filteredSheds.map((s: any) => ({
          label: s.shedName,
          value: s.id,
          storageCapacity: s.storageCapacity,
        })),
      );
    } catch (error) {
      if (!isCanceledError(error)) {
        toasts.error('Failed to fetch sheds');
      }
    }
  }, []);

  useEffect(() => {
    fetchWarehouses();
  }, [fetchWarehouses]);

  const formik = useFormik<ChamberFormValues>({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    validate: values => {
      const errors: any = {};
      if (values.shedIds && values.maxWeight) {
        const excessShed = values.shedIds.find(sId => {
          const cap = sheds.find(s => s.value === sId)?.storageCapacity;
          return cap && Number(values.maxWeight) > cap;
        });
        if (excessShed) {
          const cap = sheds.find(c => c.value === excessShed)?.storageCapacity;
          errors.maxWeight = `Chamber capacity cannot exceed Shed capacity (${cap} MT)`;
        }
      }
      return errors;
    },
    onSubmit: async (values, helpers) => {
      setLoading(true);
      try {
        if (mode === 'create') {
          const createPromises = values.shedIds.map(shedId => {
            const payload = buildChamberPayload(values, shedId);
            return ChamberService.create(payload as CreateChamberPayload);
          });
          await Promise.all(createPromises);
          toasts.success(`Successfully created ${values.shedIds.length} Chamber(s)`);
        } else {
          if (!chamber?.id) throw new Error('Chamber ID missing for update');
          const payload = buildChamberPayload(values, values.shedIds[0]);
          await ChamberService.update(chamber.id, payload as UpdateChamberPayload);
          toasts.success('Chamber updated successfully');
        }
        router.push('/admin/warehouse/chambers');
      } catch (error) {
        handleApiError(error, toasts);
      } finally {
        setLoading(false);
        helpers.setSubmitting(false);
      }
    },
  });

  useEffect(() => {
    if (formik.values.warehouseId) {
      fetchSheds(Number(formik.values.warehouseId));
    } else {
      setSheds([]);
    }
  }, [formik.values.warehouseId, fetchSheds]);

  // Calculations using useMemo
  const maxNoOfBags = useMemo(() => {
    const weight = Number(formik.values.maxWeight) || 0;
    return weight * 20;
  }, [formik.values.maxWeight]);

  const currentNoOfBags = useMemo(() => {
    const weight = Number(formik.values.currentWeight) || 0;
    return weight * 20;
  }, [formik.values.currentWeight]);

  const utilization = useMemo(() => {
    const current = Number(formik.values.currentWeight) || 0;
    const max = Number(formik.values.maxWeight) || 0;
    if (max === 0) return 0;
    return Math.min(100, Math.round((current / max) * 100));
  }, [formik.values.currentWeight, formik.values.maxWeight]);

  // Syncing dependent values using useEffect
  useEffect(() => {
    formik.setFieldValue('maxNoOfBags', maxNoOfBags > 0 ? Math.floor(maxNoOfBags) : '');
  }, [maxNoOfBags, formik.setFieldValue]);

  useEffect(() => {
    formik.setFieldValue('currentNoOfBags', currentNoOfBags > 0 ? Math.floor(currentNoOfBags) : '');
  }, [currentNoOfBags, formik.setFieldValue]);

  return (
    <Card className="w-full">
      <div className="mb-6">
        <Typography.Title level={3}>
          {mode === 'create' ? 'Create New Chamber' : 'Update Chamber'}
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
              onChange={val => {
                formik.setFieldValue('warehouseId', val);
                formik.setFieldValue('shedIds', []);
              }}
            />
            <SelectInput
              name="shedIds"
              label="Shed"
              options={sheds as any}
              required
              isMulti
              loading={sheds.length === 0 && !!formik.values.warehouseId}
              disabled={!isEditMode || !formik.values.warehouseId}
            />
            <TextInput name="chamberName" label="Chamber Name" required disabled={!isEditMode} />
          </div>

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
                    name="maxWeight"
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
                    <span className="text-xs font-bold uppercase text-app-muted">Utilization</span>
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

export default ChamberForm;
