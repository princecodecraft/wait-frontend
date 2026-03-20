'use client';
import { Button, Card, Spin } from 'antd';
import { useFormik, FormikProvider, Form } from 'formik';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { useMemo, useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { toasts } from '@/hooks/useToast';
import { WeighbridgeService } from '@/services/vehicles/weighbridge.service';
import { VehicleEntryService } from '@/services/vehicles/vehicle-entry.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { buildWeighbridgeSchema } from '@/validations/weighbridge.validator';
import { Scale, Save, Truck, User, Weight, Edit, FileText } from 'lucide-react';
import { VehicleEntry } from '@/types/vehicle-entry.types';

const WeighbridgeForm = () => {
  const router = useRouter();
  const params = useParams();
  const weighbridgeId = params?.weighbridgeId ? Number(params.weighbridgeId) : null;
  const isEdit = !!weighbridgeId;

  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [vehicleEntries, setVehicleEntries] = useState<VehicleEntry[]>([]);
  const [isReadOnly, setIsReadOnly] = useState(isEdit);
  const [record, setRecord] = useState<any>(null);

  const initialValues = {
    vehicleEntryId: null as number | null,
    wbStation: '',
    loadedWeight: 0,
    emptyVehicleWeight: 0,
  };

  const validationSchema = useMemo(() => buildWeighbridgeSchema(), []);

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async values => {
      setSubmitting(true);
      try {
        const payload = {
          ...values,
          loadedWeight: Number(values.loadedWeight),
          emptyVehicleWeight: Number(values.emptyVehicleWeight),
          vehicleEntryId: Number(values.vehicleEntryId),
        };
        if (isEdit && weighbridgeId) {
          await WeighbridgeService.update(weighbridgeId, payload as any);
          toasts.success('Weighbridge record updated successfully');
        } else {
          await WeighbridgeService.create(payload as any);
          toasts.success('Weighbridge record saved successfully');
        }
        router.push('/admin/vehicle-weightbridge');
      } catch (e) {
        handleApiError(e, toasts);
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Calculate Net Weight
  const netWeight = useMemo(() => {
    return (
      (Number(formik.values.loadedWeight) || 0) - (Number(formik.values.emptyVehicleWeight) || 0)
    );
  }, [formik.values.loadedWeight, formik.values.emptyVehicleWeight]);

  // Fetch Vehicle Entries for selection
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await VehicleEntryService.fetchList({ limit: 1000 });
        setVehicleEntries(res.data || []);

        if (isEdit && weighbridgeId) {
          const recordData = await WeighbridgeService.fetchById(weighbridgeId);
          if (recordData) {
            setRecord(recordData);
            formik.setValues({
              vehicleEntryId: recordData.vehicleEntryId || recordData.vehicleEntry?.id || null,
              wbStation: recordData.wbStation,
              loadedWeight: recordData.loadedWeight,
              emptyVehicleWeight: recordData.emptyVehicleWeight,
            });
          }
        }
      } catch (error) {
        handleApiError(error, toasts);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, weighbridgeId]);

  const vehicleEntryOptions = useMemo(
    () =>
      vehicleEntries.map(entry => ({
        label: `${entry.visitId || entry.id} - ${entry.vehicle?.truckNumber}`,
        value: entry.id,
        truckNumber: entry.vehicle?.truckNumber,
      })),
    [vehicleEntries],
  );

  const selectedVehicleNumber = useMemo(() => {
    const entry = vehicleEntries.find(e => Number(e.id) === Number(formik.values.vehicleEntryId));
    return entry?.vehicle?.truckNumber || record?.vehicleEntry?.vehicle?.truckNumber || '-';
  }, [formik.values.vehicleEntryId, vehicleEntries, record]);

  const DisplayField = ({ label, value, icon }: any) => (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-app-muted">{label}</label>
      <div className="h-10 px-4 flex items-center bg-gray-50 border border-app-default rounded-xl font-semibold text-app-primary dark:bg-gray-800/50">
        {icon && <span className="mr-2 opacity-50">{icon}</span>}
        {value || '-'}
      </div>
    </div>
  );

  return (
    <div className="w-full pb-10">
      <Card
        className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-md"
        title={
          <div className="flex items-center gap-3 py-1">
            <Scale className="text-app-primary" size={24} />
            <span className="text-xl font-bold text-[var(--color-app-text-primary)]">
              {isEdit
                ? isReadOnly
                  ? 'View Weighbridge Record'
                  : 'Edit Weighbridge Record'
                : 'New Weighbridge Entry'}
            </span>
            {isEdit && isReadOnly && (
              <Button
                onClick={() => setIsReadOnly(false)}
                className="ml-auto rounded-xl border-app-primary text-app-primary hover:bg-app-primary hover:text-white transition-all font-semibold"
              >
                Edit Mode
              </Button>
            )}
          </div>
        }
      >
        <FormikProvider value={formik}>
          <Form className="flex flex-col gap-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {isReadOnly ? (
                <DisplayField
                  label="Entry ID / visitId (Reference)"
                  value={record?.vehicleEntry?.visitId || record?.vehicleEntry?.id}
                  icon={<FileText size={18} />}
                />
              ) : (
                <SelectInput
                  name="vehicleEntryId"
                  label="Entry ID / visitId (Reference)"
                  required
                  placeholder="Select entry reference"
                  options={vehicleEntryOptions}
                  searchEnabled
                  disabled={isReadOnly}
                />
              )}

              <DisplayField
                label="Vehicle Number (Auto)"
                value={selectedVehicleNumber}
                icon={<Truck size={18} />}
              />

              {isReadOnly ? (
                <DisplayField
                  label="Weighbridge Operator"
                  value={record?.wbStation}
                  icon={<User size={18} />}
                />
              ) : (
                <TextInput
                  name="wbStation"
                  label="Weighbridge Operator"
                  required
                  placeholder="Enter operator name"
                  prefix={<User size={18} className="text-app-muted" />}
                  disabled={isReadOnly}
                />
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {isReadOnly ? (
                <DisplayField
                  label="Gross Weight (Loaded) in kg"
                  value={record?.loadedWeight?.toLocaleString()}
                  icon={<Weight size={18} />}
                />
              ) : (
                <TextInput
                  name="loadedWeight"
                  label="Gross Weight (Loaded) in kg"
                  required
                  type="number"
                  placeholder="0.00"
                  prefix={<Weight size={18} className="text-app-muted" />}
                  disabled={isReadOnly}
                />
              )}

              {isReadOnly ? (
                <DisplayField
                  label="Tare Weight (Empty) in kg"
                  value={record?.emptyVehicleWeight?.toLocaleString()}
                  icon={<Weight size={18} />}
                />
              ) : (
                <TextInput
                  name="emptyVehicleWeight"
                  label="Tare Weight (Empty) in kg"
                  required
                  type="number"
                  placeholder="0.00"
                  prefix={<Weight size={18} className="text-app-muted" />}
                  disabled={isReadOnly}
                />
              )}

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-app-muted">Net Weight (Auto)</label>
                <div
                  className={`h-10 px-4 flex items-center border border-app-default rounded-xl font-bold ${netWeight >= 0 ? 'bg-app-primary/10 text-app-primary' : 'bg-app-error/10 text-app-error'}`}
                >
                  <Scale size={18} className="mr-2 opacity-50" />
                  {netWeight.toLocaleString()} kg
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-4 border-t border-app-default pt-6">
              <Button
                size="large"
                className="px-8 font-medium h-12"
                disabled={submitting}
                onClick={() => router.back()}
              >
                {isReadOnly ? 'Back' : 'Cancel'}
              </Button>
              {!isReadOnly && (
                <Button
                  type="primary"
                  size="large"
                  htmlType="submit"
                  loading={submitting}
                  disabled={submitting || !formik.isValid}
                  icon={<Save size={20} />}
                  className="h-12 border-none bg-app-primary px-10 font-bold shadow-theme-sm hover:!bg-[var(--color-app-secondary)]"
                >
                  {isEdit ? 'Update Record' : 'Save Record'}
                </Button>
              )}
            </div>
          </Form>
        </FormikProvider>
      </Card>
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm">
          <Spin size="large" spinning={true}>
            <div className="min-h-[1px]" />
          </Spin>
        </div>
      )}
    </div>
  );
};

export default WeighbridgeForm;
