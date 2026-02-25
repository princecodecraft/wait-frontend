'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, Typography } from 'antd';
import { Package, Weight, Activity } from 'lucide-react';
import { useFormik, FormikProvider, Form } from 'formik';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';
import { handleApiError } from '@/lib/http/handleApiError';
import {
  Section,
  CreateSectionPayload,
  UpdateSectionPayload,
  SECTION_TYPES,
} from '@/types/section.types';
import {
  buildSectionSchema,
  normalizeSectionToFormValues,
  buildSectionPayload,
  SectionFormValues,
} from '@/validations/section.validator';
import { ChamberService } from '@/services/warehouse/chamber.service';
import { GateService } from '@/services/warehouse/gate.service';
import { SectionService } from '@/services/warehouse/section.service';
import { WarehouseService } from '@/services/warehouse/warehouse.service';
import { ShedService } from '@/services/warehouse/shed.service';

interface SectionFormProps {
  mode: 'create' | 'update';
  section?: Section | null;
}

const SectionForm = ({ mode, section }: SectionFormProps) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [warehouses, setWarehouses] = useState<{ label: string; value: number }[]>([]);
  const [sheds, setSheds] = useState<{ label: string; value: number }[]>([]);
  const [chambers, setChambers] = useState<{ label: string; value: number }[]>([]);
  const [gates, setGates] = useState<{ label: string; value: number }[]>([]);
  const [isEditMode, setIsEditMode] = useState(mode === 'create');

  const validationSchema = useMemo(() => buildSectionSchema(), []);
  const initialValues = useMemo(() => normalizeSectionToFormValues(section), [section]);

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

  const fetchSheds = useCallback(async (warehouseId?: number) => {
    if (!warehouseId) return;
    try {
      const res = await ShedService.fetchList({
        warehouseId,
        warehouse_id: warehouseId,
        limit: 1000,
      } as any);

      const filteredSheds = res.data.filter((s: any) => {
        const shedWarehouseId = s.warehouseId || s.warehouse_id || s.warehouse?.id;
        return Number(shedWarehouseId) === Number(warehouseId);
      });

      setSheds(
        filteredSheds.map((s: any) => ({
          label: s.shedName,
          value: s.id,
        })),
      );
    } catch (error) {
      if (!isCanceledError(error)) {
        toasts.error('Failed to fetch sheds');
      }
    }
  }, []);

  const fetchChambers = useCallback(async (shedId?: number) => {
    if (!shedId) return;
    try {
      const res = await ChamberService.fetchList({
        shedId,
        shed_id: shedId,
        limit: 1000,
      } as any);

      const filteredChambers = res.data.filter((c: any) => {
        const chamberShedId = c.shedId || c.shed_id || c.shed?.id;
        return Number(chamberShedId) === Number(shedId);
      });

      setChambers(
        filteredChambers.map((c: any) => ({
          label: c.chamberName,
          value: c.id,
        })),
      );
    } catch (error) {
      if (!isCanceledError(error)) {
        toasts.error('Failed to fetch chambers');
      }
    }
  }, []);

  const fetchGates = useCallback(async (chamberId?: number) => {
    if (!chamberId) return;
    try {
      const res = await GateService.fetchList({
        chamberId,
        chamber_id: chamberId,
        limit: 1000,
      } as any);

      const filteredGates = res.data.filter((g: any) => {
        const gateChamberId = g.chamberId || g.chamber_id || g.chamber?.id;
        return Number(gateChamberId) === Number(chamberId);
      });

      setGates(
        filteredGates.map((g: any) => ({
          label: g.gateName,
          value: g.id,
        })),
      );
    } catch (error) {
      if (!isCanceledError(error)) {
        toasts.error('Failed to fetch gates');
      }
    }
  }, []);

  useEffect(() => {
    fetchWarehouses();
  }, [fetchWarehouses]);

  const formik = useFormik<SectionFormValues>({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values, helpers) => {
      setLoading(true);
      try {
        const payload = buildSectionPayload(values);
        if (mode === 'create') {
          await SectionService.create(payload as CreateSectionPayload);
          toasts.success('Section created successfully');
        } else {
          if (!section?.id) throw new Error('Section ID missing for update');
          await SectionService.update(section.id, payload as UpdateSectionPayload);
          toasts.success('Section updated successfully');
        }
        router.push('/admin/warehouse/sections');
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
      setChambers([]);
      setGates([]);
    }
  }, [formik.values.warehouseId, fetchSheds]);

  useEffect(() => {
    if (formik.values.shedId) {
      fetchChambers(Number(formik.values.shedId));
    } else {
      setChambers([]);
      setGates([]);
    }
  }, [formik.values.shedId, fetchChambers]);

  useEffect(() => {
    if (formik.values.chamberId) {
      fetchGates(Number(formik.values.chamberId));
    } else {
      setGates([]);
    }
  }, [formik.values.chamberId, fetchGates]);

  useEffect(() => {
    if (mode === 'create' && formik.values.sectionName && formik.values.sectionType) {
      const nameInitials = formik.values.sectionName
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase();
      const typeInitials = formik.values.sectionType
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase();
      const code = `${nameInitials}-${typeInitials}`;
      formik.setFieldValue('sectionCode', code);
    }
  }, [formik.values.sectionName, formik.values.sectionType, mode, formik.setFieldValue]);

  // Calculations using useMemo
  const maxNoOfBags = useMemo(() => {
    const weight = Number(formik.values.maxWeight) || 0;
    return weight * 20;
  }, [formik.values.maxWeight]);

  const currentNoOfBags = useMemo(() => {
    const weight = Number(formik.values.currentWeight) || 0;
    return weight * 20;
  }, [formik.values.currentWeight]);

  // Syncing dependent values using useEffect
  useEffect(() => {
    formik.setFieldValue('maxNoOfBags', maxNoOfBags > 0 ? Math.floor(maxNoOfBags) : '');
  }, [maxNoOfBags]);

  useEffect(() => {
    formik.setFieldValue('currentNoOfBags', currentNoOfBags > 0 ? Math.floor(currentNoOfBags) : '');
  }, [currentNoOfBags]);

  const utilization = useMemo(() => {
    const current = Number(formik.values.currentWeight) || 0;
    const max = Number(formik.values.maxWeight) || 0;
    if (max === 0) return 0;
    return Math.min(100, Math.round((current / max) * 100));
  }, [formik.values.currentWeight, formik.values.maxWeight]);

  const isDisabled = mode === 'update' && !isEditMode;

  return (
    <Card className="w-full">
      <div className="mb-6">
        <Typography.Title level={3}>
          {mode === 'create' ? 'Create New Section' : 'Update Section'}
        </Typography.Title>
      </div>

      <FormikProvider value={formik}>
        <Form className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SelectInput
              name="warehouseId"
              label="Warehouse"
              options={warehouses as any}
              required
              loading={warehouses.length === 0}
              onChange={value => {
                formik.setFieldValue('warehouseId', value);
                formik.setFieldValue('shedId', null);
                formik.setFieldValue('chamberId', null);
                formik.setFieldValue('gateId', null);
              }}
              disabled={!isEditMode || warehouses.length === 0}
            />
            <SelectInput
              name="shedId"
              label="Shed"
              options={sheds as any}
              required
              loading={sheds.length === 0 && !!formik.values.warehouseId}
              disabled={!isEditMode || !formik.values.warehouseId}
              onChange={value => {
                formik.setFieldValue('shedId', value);
                formik.setFieldValue('chamberId', null);
                formik.setFieldValue('gateId', null);
              }}
            />
            <SelectInput
              name="chamberId"
              label="Chamber"
              options={chambers as any}
              loading={chambers.length === 0 && !!formik.values.shedId}
              disabled={!isEditMode || !formik.values.shedId}
              onChange={value => {
                formik.setFieldValue('chamberId', value);
                formik.setFieldValue('gateId', null);
              }}
            />
            <SelectInput
              name="gateId"
              label="Gate"
              options={gates as any}
              loading={gates.length === 0 && !!formik.values.chamberId}
              disabled={!isEditMode || !formik.values.chamberId}
            />
            <SelectInput
              name="sectionType"
              label="Section Type"
              options={SECTION_TYPES}
              disabled={!isEditMode}
            />
            <TextInput name="sectionName" label="Section Name" required disabled={!isEditMode} />
            <TextInput name="sectionCode" label="Section Code" disabled />
          </div>

          <div className="space-y-6">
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
                      disabled={isDisabled}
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
                      disabled={isDisabled}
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

export default SectionForm;
