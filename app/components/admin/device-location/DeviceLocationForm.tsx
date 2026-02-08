'use client';

import { Button, Card, Spin } from 'antd';
import { FormikProvider, Form, useFormik } from 'formik';
import * as Yup from 'yup';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useMemo } from 'react';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { WarehouseService } from '@/services/warehouse/warehouse.service';
import { toasts } from '@/hooks/useToast';
import { handleApiError } from '@/lib/http/handleApiError';
import {
  DeviceLocation,
  DeviceLocationService,
  CreateDeviceLocationPayload,
} from '@/services/deviceLocation/deviceLocation.service';
import { Save, MapPin } from 'lucide-react';

export type Mode = 'create' | 'update';

interface Props {
  mode: Mode;
  data?: DeviceLocation | null;
}

// Form values interface to handle form state (allowing nulls)
interface FormValues {
  warehouseId: number | null;
  location: string;
  floorNumber: number | null;
  section: string;
  mountingType: string;
  viewDirection: string;
}

const schema = Yup.object({
  warehouseId: Yup.number().required('Warehouse is required'),
  location: Yup.string().required('Location is required'),
  floorNumber: Yup.number().required('Floor number is required'),
  section: Yup.string().required('Section is required'),
  mountingType: Yup.string().required('Mounting type is required'),
  viewDirection: Yup.string().required('View direction is required'),
});

const DeviceLocationForm = ({ mode, data }: Props) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetchingWarehouses, setFetchingWarehouses] = useState(false);
  const [warehouses, setWarehouses] = useState<any[]>([]);

  const [isEditMode, setIsEditMode] = useState(mode === 'create');
  // In update mode, fields are disabled unless user clicks "Edit"
  const isDisabled = mode === 'update' && !isEditMode;

  useEffect(() => {
    const fetchWarehouses = async () => {
      setFetchingWarehouses(true);
      try {
        const res = await WarehouseService.fetchList({ limit: 100 });
        setWarehouses(res.data || []);
      } catch (e) {
        handleApiError(e, toasts);
      } finally {
        setFetchingWarehouses(false);
      }
    };
    fetchWarehouses();
  }, []);

  const initialValues: FormValues = {
    // Navigate nested object safely: data?.warehouse?.id -> data?.warehouseId -> data?.warehouse_id -> null
    warehouseId: data?.warehouse?.id ?? data?.warehouseId ?? data?.warehouse_id ?? null,
    location: data?.location || '',
    floorNumber: data?.floorNumber ?? null,
    section: data?.section || '',
    mountingType: data?.mountingType || '',
    viewDirection: data?.viewDirection || '',
  };

  const formik = useFormik<FormValues>({
    initialValues,
    validationSchema: schema,
    enableReinitialize: true,
    onSubmit: async values => {
      setLoading(true);
      try {
        // Prepare payload, ensuring numbers are integers
        const payload: CreateDeviceLocationPayload = {
          warehouse_id: values.warehouseId ? parseInt(String(values.warehouseId), 10) : 0,
          location: values.location,
          floorNumber: values.floorNumber ? parseInt(String(values.floorNumber), 10) : 0,
          section: values.section,
          mountingType: values.mountingType,
          viewDirection: values.viewDirection,
        };

        if (mode === 'create') {
          await DeviceLocationService.create(payload);
          toasts.success('Device location created successfully');
        } else {
          if (data?.id) {
            await DeviceLocationService.update(data.id, payload);
          }
          toasts.success('Device location updated successfully');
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
    <div className="w-full">
      <Card
        className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-xs"
        title={
          <div className="flex items-center gap-2 py-2">
            <MapPin className="text-app-primary" size={20} />
            <span className="text-lg font-bold text-[var(--color-app-text-primary)]">
              {mode === 'create' ? 'Add New Location' : 'Location Details'}
            </span>
          </div>
        }
        extra={
          mode === 'update' &&
          !isEditMode && (
            <Button
              type="primary"
              ghost
              onClick={() => setIsEditMode(true)}
              className="!rounded-xl"
            >
              Edit Details
            </Button>
          )
        }
      >
        {fetchingWarehouses ? (
          <div className="flex justify-center py-10">
            <div className="flex flex-col items-center gap-2">
              <Spin />
              <span className="text-sm text-app-muted">Loading form data...</span>
            </div>
          </div>
        ) : (
          <FormikProvider value={formik}>
            <Form className="flex flex-col gap-6">
              {/* Warehouse & Location */}
              <div className="app-form-grid-2">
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
                  label="Location Name"
                  required
                  disabled={isDisabled}
                  placeholder="e.g. Main Gate, Loading Bay 1"
                />
              </div>

              {/* Placement Details */}
              <div className="app-form-grid-2">
                <TextInput
                  name="floorNumber"
                  label="Floor Number"
                  type="number"
                  required
                  disabled={isDisabled}
                  placeholder="e.g. 1"
                />

                <TextInput
                  name="section"
                  label="Section"
                  required
                  disabled={isDisabled}
                  placeholder="e.g. Front, Rear, Aisle 3"
                />
              </div>

              {/* Configuration */}
              <div className="app-form-grid-2">
                <SelectInput
                  name="mountingType"
                  label="Mounting Type"
                  options={[
                    { label: 'Wall', value: 'Wall' },
                    { label: 'Pole', value: 'Pole' },
                    { label: 'Ceiling', value: 'Ceiling' },
                    { label: 'Stand', value: 'Stand' },
                  ]}
                  required
                  disabled={isDisabled}
                  placeholder="Select Mounting"
                />

                <SelectInput
                  name="viewDirection"
                  label="View Direction"
                  options={[
                    { label: 'North', value: 'North' },
                    { label: 'South', value: 'South' },
                    { label: 'East', value: 'East' },
                    { label: 'West', value: 'West' },
                    { label: 'North-East', value: 'North-East' },
                    { label: 'North-West', value: 'North-West' },
                    { label: 'South-East', value: 'South-East' },
                    { label: 'South-West', value: 'South-West' },
                  ]}
                  required
                  disabled={isDisabled}
                  placeholder="Select Direction"
                />
              </div>

              {/* Actions */}
              {(mode === 'create' || isEditMode) && (
                <div className="app-form-actions">
                  <div className="flex gap-3">
                    <Button
                      onClick={() => {
                        if (mode === 'update') setIsEditMode(false);
                        else router.back();
                      }}
                      disabled={loading || formik.isSubmitting}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="primary"
                      htmlType="submit"
                      icon={<Save size={16} />}
                      className="border-none bg-app-primary px-6 shadow-theme-sm hover:!bg-[var(--color-app-secondary)]"
                      disabled={!formik.isValid || formik.isSubmitting}
                      loading={loading || formik.isSubmitting}
                    >
                      {mode === 'create' ? 'Save Location' : 'Update Location'}
                    </Button>
                  </div>
                </div>
              )}
            </Form>
          </FormikProvider>
        )}
      </Card>
    </div>
  );
};

export default DeviceLocationForm;
