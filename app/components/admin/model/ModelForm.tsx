'use client';

import { Button, Card } from 'antd';
import { FormikProvider, Form, useFormik } from 'formik';
import * as Yup from 'yup';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import TextInput from '@/components/common/form/TextInput';
import { toasts } from '@/hooks/useToast';
import { handleApiError } from '@/lib/http/handleApiError';
import { Save, Truck, Calendar, Tag } from 'lucide-react';
import { VehicleModel, ModelService, CreateModelPayload } from '@/services/model/model.service';

export type Mode = 'create' | 'update';

interface Props {
  mode: Mode;
  data?: VehicleModel | null;
}

interface FormValues {
  name: string;
  brand: string;
  year: number | null;
}

const schema = Yup.object({
  name: Yup.string().required('Model name is required'),
  brand: Yup.string().required('Brand is required'),
  year: Yup.number()
    .required('Year is required')
    .min(1900, 'Year must be after 1900')
    .max(new Date().getFullYear() + 1, 'Invalid year'),
});

const ModelForm = ({ mode, data }: Props) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const initialValues: FormValues = {
    name: data?.name || '',
    brand: data?.brand || '',
    year: data?.year || null,
  };

  const formik = useFormik<FormValues>({
    initialValues,
    validationSchema: schema,
    enableReinitialize: true,
    onSubmit: async values => {
      setLoading(true);
      try {
        const payload: CreateModelPayload = {
          name: values.name,
          brand: values.brand,
          year: Number(values.year),
        };

        if (mode === 'create') {
          await ModelService.create(payload);
          toasts.success('Model created successfully');
        } else {
          if (data?.id) {
            await ModelService.update(data.id, payload);
          }
          toasts.success('Model updated successfully');
        }
        router.push('/admin/make-model');
      } catch (e) {
        handleApiError(e, toasts);
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <div className="w-full">
      <Card
        className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-xs"
        title={
          <div className="flex items-center gap-2 py-2">
            <Truck className="text-app-primary" size={20} />
            <span className="text-lg font-bold text-[var(--color-app-text-primary)]">
              {mode === 'create' ? 'Add Make/Model Name' : 'Make/Model Name Details'}
            </span>
          </div>
        }
      >
        <FormikProvider value={formik}>
          <Form className="flex flex-col gap-6">
            <div className="app-form-grid-2">
              <TextInput
                name="name"
                label="Make/Model Name"
                required
                placeholder="e.g. 360E"
                prefix={<Tag size={16} />}
              />
              <TextInput
                name="brand"
                label="Brand"
                required
                placeholder="e.g. EICHER"
                prefix={<Truck size={16} />}
              />
              <TextInput
                name="year"
                label="Year"
                type="number"
                required
                placeholder="e.g. 2025"
                prefix={<Calendar size={16} />}
              />
            </div>

            <div className="app-form-actions">
              <div className="flex gap-3">
                <Button onClick={() => router.back()} disabled={loading || formik.isSubmitting}>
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
                  {mode === 'create' ? 'Save Make/Model Name' : 'Update Make/Model Name'}
                </Button>
              </div>
            </div>
          </Form>
        </FormikProvider>
      </Card>
    </div>
  );
};

export default ModelForm;
