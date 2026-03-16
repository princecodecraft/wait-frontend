'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, Card, Typography } from 'antd';
import { useFormik, FormikProvider, Form } from 'formik';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';
import { handleApiError } from '@/lib/http/handleApiError';
import { Gate, CreateGatePayload, UpdateGatePayload } from '@/types/gate.types';
import {
  buildGateSchema,
  normalizeGateToFormValues,
  buildGatePayload,
  GateFormValues,
} from '@/validations/gate.validator';
import { GateService } from '@/services/warehouse/gate.service';
import { WarehouseService } from '@/services/warehouse/warehouse.service';
import { ShedService } from '@/services/warehouse/shed.service';
import { ChamberService } from '@/services/warehouse/chamber.service';
import { SectionService } from '@/services/warehouse/section.service';

interface GateFormProps {
  mode: 'create' | 'update';
  gate?: Gate | null;
}

const GateForm = ({ mode, gate }: GateFormProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [warehouses, setWarehouses] = useState<{ label: string; value: number }[]>([]);
  const [sheds, setSheds] = useState<{ label: string; value: number }[]>([]);
  const [chambers, setChambers] = useState<{ label: string; value: number }[]>([]);
  const [sections, setSections] = useState<{ label: string; value: number }[]>([]);
  const [loading, setLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(mode === 'create');

  const validationSchema = useMemo(() => buildGateSchema(), []);
  const initialValues = useMemo(() => normalizeGateToFormValues(gate), [gate]);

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
      const res = await ShedService.fetchList({
        warehouseId,
        limit: 1000,
      } as any);

      setSheds(
        res.data.map((s: any) => ({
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

  const fetchChambers = useCallback(async (shedId: number) => {
    try {
      const res = await ChamberService.fetchList({
        shedId,
        limit: 1000,
      } as any);

      setChambers(
        res.data.map((c: any) => ({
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

  const fetchSections = useCallback(async (chamberId: number) => {
    try {
      const res = await SectionService.fetchList({
        chamberId,
        limit: 1000,
      } as any);

      setSections(
        res.data.map((s: any) => ({
          label: s.sectionName,
          value: s.id,
        })),
      );
    } catch (error) {
      if (!isCanceledError(error)) {
        toasts.error('Failed to fetch sections');
      }
    }
  }, []);

  useEffect(() => {
    fetchWarehouses();
  }, [fetchWarehouses]);

  const formik = useFormik<GateFormValues>({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values, helpers) => {
      setLoading(true);
      try {
        if (mode === 'create') {
          // Loop through all selected sections and create a gate for each
          const createPromises = values.sectionIds.map(sectionId => {
            const payload = buildGatePayload(values, sectionId);
            return GateService.create(payload as CreateGatePayload);
          });
          await Promise.all(createPromises);
          toasts.success(`Successfully created ${values.sectionIds.length} Gate(s)`);
        } else {
          if (!gate?.id) throw new Error('Gate ID missing for update');
          // For update, just grab the first (and only) selection
          const payload = buildGatePayload(values, values.sectionIds[0]);
          await GateService.update(gate.id, payload as UpdateGatePayload);
          toasts.success('Gate updated successfully');
        }
        router.push('/admin/warehouse/gates');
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
      setSections([]);
    }
  }, [formik.values.warehouseId, fetchSheds]);

  useEffect(() => {
    if (formik.values.shedId) {
      fetchChambers(Number(formik.values.shedId));
    } else {
      setChambers([]);
      setSections([]);
    }
  }, [formik.values.shedId, fetchChambers]);

  useEffect(() => {
    if (formik.values.chamberId) {
      fetchSections(Number(formik.values.chamberId));
    } else {
      setSections([]);
    }
  }, [formik.values.chamberId, fetchSections]);

  return (
    <Card className="w-full">
      <div className="mb-6">
        <Typography.Title level={3}>
          {mode === 'create' ? 'Create New Gate' : 'Update Gate'}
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
                formik.setFieldValue('shedId', null);
                formik.setFieldValue('chamberId', null);
                formik.setFieldValue('sectionIds', []);
              }}
            />
            <SelectInput
              name="shedId"
              label="Shed"
              options={sheds as any}
              required
              loading={sheds.length === 0 && !!formik.values.warehouseId}
              disabled={!isEditMode || !formik.values.warehouseId}
              onChange={val => {
                formik.setFieldValue('shedId', val);
                formik.setFieldValue('chamberId', null);
                formik.setFieldValue('sectionIds', []);
              }}
            />
            <SelectInput
              name="chamberId"
              label="Chamber"
              options={chambers as any}
              required
              loading={chambers.length === 0 && !!formik.values.shedId}
              disabled={!isEditMode || !formik.values.shedId}
              onChange={val => {
                formik.setFieldValue('chamberId', val);
                formik.setFieldValue('sectionIds', []);
              }}
            />
            <SelectInput
              name="sectionIds"
              label="Section"
              options={sections as any}
              required
              isMulti
              loading={sections.length === 0 && !!formik.values.chamberId}
              disabled={!isEditMode || !formik.values.chamberId}
            />
            <TextInput name="gateName" label="Gate Name" required disabled={!isEditMode} />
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

export default GateForm;
