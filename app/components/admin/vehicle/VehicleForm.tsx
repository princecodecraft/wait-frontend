'use client';
import '@ant-design/v5-patch-for-react-19';
import { Button, Switch } from 'antd';
import { useFormik, FormikProvider, Form } from 'formik';
import * as Yup from 'yup';
import TextInput from '@/components/common/form/TextInput';
import TextAreaInput from '@/components/common/form/TextAreaInput';
import SelectInput from '@/components/common/form/SelectInput';
import FileInput from '@/components/common/form/FileInput';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toasts } from '@/hooks/useToast';
import { VehicleUpdateType } from '@/types/vehicle.types';
import { VehicleService } from '@/services/vehicles/vehicle.service';
import { handleApiError } from '@/lib/http/handleApiError';

type Mode = 'create' | 'update';

export interface VehicleFormProps {
  mode: Mode;
  vehicle?: any | null;
  vehicleId?: string | number | null;
}

interface FormValues {
  truckNumber: string | null;
  model: string | null;
  tareWeight: string | number | null;
  description: string | null;
  numberPlateImage: string[];
}

const VehicleForm = ({ mode, vehicle }: VehicleFormProps) => {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const isCreate = mode === 'create';

  const initialValues: FormValues = useMemo(
    () => ({
      truckNumber: vehicle?.truckNumber ?? null,
      model: vehicle?.model ?? null,
      tareWeight: vehicle?.tareWeight ?? null,
      description: vehicle?.description ?? null,
      numberPlateImage: vehicle?.numberPlateImage ? [vehicle.numberPlateImage] : [],
    }),
    [vehicle],
  );

  const num = Yup.number().typeError('Must be number').nullable().min(0);

  const validationSchema = Yup.object({
    truckNumber: Yup.string().trim().required('Truck Number is required').max(50, 'Max 50 chars'),
    model: Yup.string().nullable().max(100, 'Max 100 chars'),
    tareWeight: num.nullable(),
    description: Yup.string().nullable(),
    numberPlateImage: Yup.array().of(Yup.string().nullable()).max(1),
  });

  const formik = useFormik<FormValues>({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async values => {
      setSubmitting(true);
      try {
        const payload = buildPayload(values);
        if (isCreate) {
          await VehicleService.create(payload as any);
          toasts.success('Vehicle created');
        } else {
          await VehicleService.update(vehicle.id, payload);
          toasts.success('Vehicle updated');
        }
        router.push('/admin/vehicles');
      } catch (e) {
        handleApiError(e, toasts);
      } finally {
        setSubmitting(false);
      }
    },
  });

  const buildPayload = (v: FormValues) => {
    const parseNum = (x: any) =>
      x !== null && x !== undefined && x !== '' ? Number(x) : undefined;
    return {
      truckNumber: v.truckNumber?.trim(),
      model: v.model?.trim() || undefined,
      tareWeight: parseNum(v.tareWeight),
      description: v.description || undefined,
      numberPlateImage: v.numberPlateImage[0] || undefined,
    };
  };

  console.log('formik values', formik.values);
  // console.log('initial values', initialValues);
  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-md p-6">
      <FormikProvider value={formik}>
        <Form className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput name="truckNumber" label="Truck Number" required />
            <TextInput name="model" label="Model" />
            <TextInput name="tareWeight" label="Tare Weight (MT)" />
            <FileInput
              name="numberPlateImage"
              label="Number Plate Image"
              accept="image/*"
              multiple={false}
              isEditMode={mode === 'update'}
              folder="vehicle-images"
            />
          </div>
          <TextAreaInput
            name="description"
            label="Description"
            rows={5}
            placeholder="Optional description..."
          />
          <div className="flex gap-3">
            <Button type="primary" htmlType="submit" loading={submitting} disabled={submitting}>
              {isCreate ? 'Create Vehicle' : 'Update Vehicle'}
            </Button>
            <Button disabled={submitting} onClick={() => router.push('/admin/vehicles')}>
              Cancel
            </Button>
            {!isCreate && (
              <Button type="dashed" onClick={() => formik.resetForm()} disabled={submitting}>
                Reset Changes
              </Button>
            )}
          </div>
        </Form>
      </FormikProvider>
    </div>
  );
};

export default VehicleForm;
