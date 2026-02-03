'use client';

import { Button } from 'antd';
import { FormikProvider, Form, useFormik } from 'formik';
import * as Yup from 'yup';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useMemo } from 'react';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { WarehouseService } from '@/services/warehouse/warehouse.service';
import { toasts } from '@/hooks/useToast';
import { handleApiError } from '@/lib/http/handleApiError';

export type Mode = 'create' | 'update';

export type DeviceLocation = {
  id?: number;
  warehouseId: number | null;
  location: string;
};

interface Props {
  mode: Mode;
  data?: DeviceLocation | null;
}

const schema = Yup.object({
  warehouseId: Yup.number().required('Warehouse is required'),
  location: Yup.string().required('Location is required'),
});

const DeviceLocationForm = ({ mode, data }: Props) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [warehouses, setWarehouses] = useState<any[]>([]);

  const [isEditMode, setIsEditMode] = useState(mode === 'create');
  const isDisabled = mode === 'update' && !isEditMode;

  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        const res = await WarehouseService.fetchList({ limit: 100 });
        setWarehouses(res.data || []);
      } catch (e) {
        handleApiError(e, toasts);
      }
    };
    fetchWarehouses();
  }, []);

  const initialValues: DeviceLocation = {
    warehouseId: data?.warehouseId ?? null,
    location: data?.location || '',
  };

  const formik = useFormik<DeviceLocation>({
    initialValues,
    validationSchema: schema,
    enableReinitialize: true,
    onSubmit: async values => {
      setLoading(true);
      try {
        // Here you would typically call your API to save/update
        if (mode === 'create') {
          console.log('CREATE payload', values);
          toasts.success('Device location created (mock)');
        } else {
          console.log('UPDATE payload', values);
          toasts.success('Device location updated (mock)');
          setIsEditMode(false);
        }
        router.push('/admin/device-location');
      } catch (e) {
        handleApiError(e, toasts);
      } finally {
        setLoading(false);
      }
    },
  });

  const warehouseOptions = useMemo(
    () =>
      warehouses.map(w => ({
        label: w.warehouseName,
        value: w.id,
      })),
    [warehouses],
  );

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border">
      <FormikProvider value={formik}>
        <Form>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SelectInput
              name="warehouseId"
              label="Warehouse"
              options={warehouseOptions}
              required
              disabled={isDisabled}
              placeholder="Select Warehouse"
            />

            <TextInput
              name="location"
              label="Location"
              required
              disabled={isDisabled}
              placeholder="e.g. Floor 1, Section A"
            />
          </div>

          <div className="flex justify-end mt-4 gap-3">
            {mode === 'update' && !isEditMode && (
              <Button type="default" onClick={() => setIsEditMode(true)}>
                Edit
              </Button>
            )}

            {(mode === 'create' || isEditMode) && (
              <Button
                type="primary"
                htmlType="submit"
                className="!bg-secondary hover:!bg-primary !border-none px-6 rounded-xl"
                disabled={!formik.isValid || formik.isSubmitting}
                loading={loading || formik.isSubmitting}
              >
                {mode === 'create' ? 'Save Location' : 'Update Location'}
              </Button>
            )}
          </div>
        </Form>
      </FormikProvider>
    </div>
  );
};

export default DeviceLocationForm;
