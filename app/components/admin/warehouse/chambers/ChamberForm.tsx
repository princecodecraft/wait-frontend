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
  const [sheds, setSheds] = useState<{ label: string; value: number }[]>([]);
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
    onSubmit: async (values, helpers) => {
      setLoading(true);
      try {
        const payload = buildChamberPayload(values);
        if (mode === 'create') {
          await ChamberService.create(payload as CreateChamberPayload);
          toasts.success('Chamber created successfully');
        } else {
          if (!chamber?.id) throw new Error('Chamber ID missing for update');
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
                formik.setFieldValue('shedId', null);
              }}
            />
            <SelectInput
              name="shedId"
              label="Shed"
              options={sheds as any}
              required
              loading={sheds.length === 0 && !!formik.values.warehouseId}
              disabled={!isEditMode || !formik.values.warehouseId}
            />
            <TextInput name="chamberName" label="Chamber Name" required disabled={!isEditMode} />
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
