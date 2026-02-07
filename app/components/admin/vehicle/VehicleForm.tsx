'use client';
import { Button, Card, Divider } from 'antd';
import { useFormik, FormikProvider, Form } from 'formik';
import { buildVehicleBasicSchema } from '@/validations/vehicle.validator';
import TextInput from '@/components/common/form/TextInput';
import TextAreaInput from '@/components/common/form/TextAreaInput';
import FileInput from '@/components/common/form/FileInput';
import SelectInput from '@/components/common/form/SelectInput';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toasts } from '@/hooks/useToast';
import { VehicleService } from '@/services/vehicles/vehicle.service';
import { ModelService, VehicleModel } from '@/services/model/model.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { Truck, Save, ArrowLeft, Camera, FileText, Info } from 'lucide-react';
import { useEffect } from 'react';

type Mode = 'create' | 'update';

export interface VehicleFormProps {
  mode: Mode;
  vehicle?: any | null;
  vehicleId?: string | number | null;
}

interface FormValues {
  truckNumber: string;
  make: string | null;
  model: string | null;
  tareWeight: string | number | null;
  maxCapacity: string | number | null;
  yearOfRegistration: number | null;
  pollutionExpiryDate: string | null;
  isInContract: boolean;
  description: string | null;
  vehicleImage: string[];
  numberPlateImage: string[];
}

const VehicleForm = ({ mode, vehicle }: VehicleFormProps) => {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [models, setModels] = useState<VehicleModel[]>([]);
  const isCreate = mode === 'create';

  useEffect(() => {
    const fetchModels = async () => {
      try {
        const res = await ModelService.fetchList({ limit: 100 });
        setModels(res.data || []);
      } catch (error) {
        console.error('Error fetching models:', error);
      }
    };
    fetchModels();
  }, []);

  const initialValues: FormValues = useMemo(
    () => ({
      truckNumber: vehicle?.truckNumber || '',
      make: vehicle?.make ?? null,
      model: vehicle?.model ?? null,
      tareWeight: vehicle?.tareWeight ?? null,
      maxCapacity: vehicle?.maxCapacity ?? null,
      yearOfRegistration: vehicle?.yearOfRegistration ?? null,
      pollutionExpiryDate: vehicle?.pollutionExpiryDate ?? null,
      isInContract: vehicle?.isInContract ?? true,
      description: vehicle?.description ?? null,
      vehicleImage: vehicle?.vehicleImage ? [vehicle.vehicleImage] : [],
      numberPlateImage: vehicle?.numberPlateImage ? [vehicle.numberPlateImage] : [],
    }),
    [vehicle],
  );

  const validationSchema = useMemo(() => buildVehicleBasicSchema(), []);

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
          toasts.success('Vehicle created successfully');
        } else {
          await VehicleService.update(vehicle.id, payload);
          toasts.success('Vehicle updated successfully');
        }
        router.push('/admin/vehicles');
      } catch (e) {
        handleApiError(e, toasts);
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Derived options
  const makeOptions = useMemo(() => {
    const uniqueBrands = Array.from(new Set(models.map(m => m.brand))).sort();
    return uniqueBrands.map(brand => ({ label: brand, value: brand }));
  }, [models]);

  const filteredModelOptions = useMemo(() => {
    const selectedMake = formik.values.make;
    if (!selectedMake) return [];
    return models
      .filter(m => m.brand === selectedMake)
      .map(m => ({
        label: `${m.name} (${m.year})`,
        value: m.name,
      }));
  }, [models, formik.values.make]);

  const buildPayload = (v: FormValues) => {
    const parseNum = (x: any) =>
      x !== null && x !== undefined && x !== '' ? Number(x) : undefined;
    return {
      truckNumber: v.truckNumber?.trim(),
      make: v.make?.trim() || undefined,
      model: v.model?.trim() || undefined,
      tareWeight: parseNum(v.tareWeight),
      maxCapacity: parseNum(v.maxCapacity),
      yearOfRegistration: parseNum(v.yearOfRegistration),
      pollutionExpiryDate: v.pollutionExpiryDate || undefined,
      isInContract: v.isInContract,
      description: v.description || undefined,
      vehicleImage: v.vehicleImage[0] || undefined,
      numberPlateImage: v.numberPlateImage[0] || undefined,
    };
  };

  return (
    <div className="max-w-6xl mx-auto pb-10">
      <Card
        className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-md"
        title={
          <div className="flex items-center gap-3 py-1">
            <Truck className="text-app-primary" size={24} />
            <span className="text-xl font-bold text-[var(--color-app-text-primary)]">
              {isCreate ? 'Register New Vehicle' : 'Update Vehicle Registration'}
            </span>
          </div>
        }
      >
        <FormikProvider value={formik}>
          <Form className="flex flex-col gap-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <TextInput
                name="truckNumber"
                label="Vehicle Number"
                required
                placeholder="e.g. WB12AB3456"
              />
              <SelectInput
                name="make"
                label="Make (Brand)"
                placeholder="Select brand"
                options={makeOptions}
                onChange={value => {
                  formik.setFieldValue('make', value);
                  formik.setFieldValue('model', null);
                  formik.setFieldValue('yearOfRegistration', null);
                }}
              />
              <SelectInput
                name="model"
                label="Make/Model Name"
                placeholder={formik.values.make ? 'Select Make/Model Name' : 'Select make first'}
                disabled={!formik.values.make}
                options={filteredModelOptions}
                onChange={value => {
                  formik.setFieldValue('model', value);
                  const selectedModel = models.find(
                    m => m.name === value && m.brand === formik.values.make,
                  );
                  if (selectedModel) {
                    formik.setFieldValue('yearOfRegistration', selectedModel.year);
                  }
                }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <TextInput
                name="tareWeight"
                label="Tare Weight (MT)"
                type="number"
                placeholder="e.g. 8500.50"
              />
              <TextInput
                name="maxCapacity"
                label="Max Capacity (MT)"
                type="number"
                placeholder="e.g. 28000.00"
              />
              <TextInput
                name="yearOfRegistration"
                label="Year of Registration"
                type="number"
                placeholder="e.g. 2022"
              />
            </div>

            <div className="grid grid-cols-1 gap-6">
              <TextInput
                name="pollutionExpiryDate"
                label="Pollution Expiry Date"
                type="text"
                placeholder="YYYY-MM-DD"
              />
              <SelectInput
                name="isInContract"
                label="Contract Status"
                options={[
                  { label: 'In Contract', value: true },
                  { label: 'Out of Contract', value: false },
                ]}
              />
            </div>

            <TextAreaInput
              name="description"
              label="Vehicle Description"
              rows={4}
              placeholder="Enter any additional information about the vehicle..."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <FileInput
                name="vehicleImage"
                label="Vehicle Photo"
                accept="image/*"
                multiple={false}
                isEditMode={mode === 'update'}
                folder="vehicle-images"
              />
              <FileInput
                name="numberPlateImage"
                label="Number Plate Photo"
                accept="image/*"
                multiple={false}
                isEditMode={mode === 'update'}
                folder="vehicle-plate-images"
              />
            </div>

            {/* Form Actions */}
            <div className="mt-4 flex justify-end gap-4 border-t border-app-default pt-6">
              <Button
                size="large"
                className="px-8 font-medium h-12"
                disabled={submitting}
                onClick={() => router.push('/admin/vehicles')}
              >
                Cancel
              </Button>
              <Button
                type="primary"
                size="large"
                htmlType="submit"
                loading={submitting}
                disabled={submitting || !formik.isValid}
                icon={<Save size={20} />}
                className="h-12 border-none bg-app-primary px-10 font-bold shadow-theme-sm hover:!bg-[var(--color-app-secondary)]"
              >
                {isCreate ? 'Save Vehicle' : 'Update Details'}
              </Button>
            </div>
          </Form>
        </FormikProvider>
      </Card>
    </div>
  );
};

export default VehicleForm;
