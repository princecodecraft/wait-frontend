'use client';
import { Button, Card, Spin, DatePicker } from 'antd';
import { useFormik, FormikProvider, Form } from 'formik';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { useMemo, useState, useEffect } from 'react';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { toasts } from '@/hooks/useToast';
import { VehicleUnloadingService } from '@/services/vehicles/vehicle-unloading.service';
import { VehicleEntryService } from '@/services/vehicles/vehicle-entry.service';
import { WarehouseService } from '@/services/warehouse/warehouse.service';
import { ShedService } from '@/services/warehouse/shed.service';
import { SectionService } from '@/services/warehouse/section.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { buildLoadingUnloadingSchema } from '@/validations/loading-unloading.validator';
import {
  Download,
  Upload,
  Save,
  Truck,
  User,
  Warehouse as WarehouseIcon,
  Package,
  Calendar,
  Clock,
  Weight,
  Scale,
} from 'lucide-react';
import { VehicleEntry } from '@/types/vehicle-entry.types';
import { Warehouse } from '@/services/warehouse/warehouse.service';
import { Shed } from '@/types/shed.types';
import { Section } from '@/types/section.types';
import dayjs from 'dayjs';

const VehicleUnloadingForm = () => {
  const router = useRouter();
  const params = useParams();
  const unloadingId = params?.id ? Number(params.id) : null;
  const isEdit = !!unloadingId;

  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [vehicleEntries, setVehicleEntries] = useState<VehicleEntry[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [sheds, setSheds] = useState<Shed[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [isReadOnly, setIsReadOnly] = useState(isEdit);
  const pathname = usePathname();

  const isUnloading = pathname.includes('vehicle-unloading');
  const operationType = isUnloading ? 'UNLOADING' : 'LOADING';
  const labelPrefix = isUnloading ? 'Unloading' : 'Loading';
  const opPrefix = isUnloading ? 'Unload' : 'Load';
  const personLabel = isUnloading ? 'Unloaded By' : 'Loaded By';

  const initialValues = {
    vehicleEntryId: null as number | null,
    visitId: '',
    operationType: 'UNLOADING',
    warehouseId: null as number | null,
    shedId: null as number | null,
    sectionId: null as number | null,
    material: '',
    boraCount: 0,
    weightPerBora: 50,
    totalWeight: 0,
    operatorName: '',
    operationTime: dayjs().toISOString(),
    remarks: '',
  };

  const validationSchema = useMemo(() => buildLoadingUnloadingSchema(), []);

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async values => {
      setSubmitting(true);
      try {
        const payload = {
          ...values,
          operationType,
          boraCount: Number(values.boraCount),
          weightPerBora: Number(values.weightPerBora),
          totalWeight: Number(values.boraCount) * Number(values.weightPerBora),
          material: values.material,
          operationTime: values.operationTime,
          commodity: values.material,
          bagsMoved: Number(values.boraCount),
          workerName: values.operatorName,
          supervisorName: values.operatorName,
        };
        if (isEdit && unloadingId) {
          await VehicleUnloadingService.update(unloadingId, payload as any);
          toasts.success(`${labelPrefix} record updated successfully`);
        } else {
          await VehicleUnloadingService.create(payload as any);
          toasts.success(`${labelPrefix} record saved successfully`);
        }
        router.push(isUnloading ? '/admin/vehicle-unloading' : '/admin/vehicle-loading');
      } catch (e) {
        handleApiError(e, toasts);
      } finally {
        setSubmitting(false);
      }
    },
  });

  const totalWeight = useMemo(() => {
    return (Number(formik.values.boraCount) || 0) * (Number(formik.values.weightPerBora) || 0);
  }, [formik.values.boraCount, formik.values.weightPerBora]);

  useEffect(() => {
    if (!isReadOnly) {
      formik.setFieldValue('totalWeight', totalWeight);
    }
  }, [totalWeight, isReadOnly]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [vRes, wRes] = await Promise.all([
          VehicleEntryService.fetchList({ limit: 1000 }),
          WarehouseService.fetchList({ limit: 1000 }),
        ]);
        setVehicleEntries(vRes.data || []);
        setWarehouses(wRes.data || []);

        if (isEdit && unloadingId) {
          const record = await VehicleUnloadingService.fetchById(unloadingId);
          if (record) {
            formik.setValues({
              vehicleEntryId: record.vehicleEntryId || record.vehicleEntry?.id || null,
              visitId: record.visitId,
              operationType: record.operationType || 'UNLOADING',
              warehouseId: record.warehouseId || record.warehouse?.id || null,
              shedId: record.shedId || record.shed?.id || null,
              sectionId: record.sectionId || record.section?.id || null,
              material: record.material || record.commodity || '',
              boraCount: record.boraCount || record.bagsMoved || 0,
              weightPerBora: record.weightPerBora || 50,
              totalWeight: record.totalWeight || 0,
              operatorName: record.operatorName || record.workerName || '',
              operationTime: record.operationTime || record.createdAt || dayjs().toISOString(),
              remarks: record.remarks || '',
            });

            if (record.warehouseId || record.warehouse?.id) {
              const sRes = await ShedService.fetchList({
                warehouseId: record.warehouseId || record.warehouse?.id,
              });
              setSheds(sRes.data || []);
            }
            if (record.shedId || record.shed?.id) {
              const secRes = await SectionService.fetchList({
                shedId: record.shedId || record.shed?.id,
              });
              setSections(secRes.data || []);
            }
          }
        }
      } catch (error) {
        handleApiError(error, toasts);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isEdit, unloadingId]);

  useEffect(() => {
    if (formik.values.warehouseId && !isReadOnly) {
      ShedService.fetchList({ warehouseId: formik.values.warehouseId }).then(res => {
        setSheds(res.data || []);
      });
    }
  }, [formik.values.warehouseId, isReadOnly]);

  useEffect(() => {
    if (formik.values.shedId && !isReadOnly) {
      SectionService.fetchList({ shedId: formik.values.shedId }).then(res => {
        setSections(res.data || []);
      });
    }
  }, [formik.values.shedId, isReadOnly]);

  const vehicleEntryOptions = useMemo(
    () =>
      vehicleEntries.map(entry => ({
        label: `${entry.visitId || entry.id} - ${entry.vehicle?.truckNumber}`,
        value: entry.id,
        visitId: entry.visitId,
        truckNumber: entry.vehicle?.truckNumber,
      })),
    [vehicleEntries],
  );

  const selectedVehicleNumber = useMemo(() => {
    const entry = vehicleEntries.find(e => Number(e.id) === Number(formik.values.vehicleEntryId));
    return entry?.vehicle?.truckNumber || '-';
  }, [formik.values.vehicleEntryId, vehicleEntries]);

  useEffect(() => {
    const entry = vehicleEntries.find(e => Number(e.id) === Number(formik.values.vehicleEntryId));
    if (entry && !isReadOnly) {
      formik.setFieldValue('visitId', entry.visitId || String(entry.id));
    }
  }, [formik.values.vehicleEntryId, vehicleEntries, isReadOnly]);

  return (
    <div className="w-full pb-10">
      <Card
        className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-md"
        title={
          <div className="flex items-center gap-3 py-1">
            {isUnloading ? (
              <Download className="text-app-primary" size={24} />
            ) : (
              <Upload className="text-app-primary" size={24} />
            )}
            <span className="text-xl font-bold text-[var(--color-app-text-primary)]">
              {isEdit
                ? isReadOnly
                  ? `View ${labelPrefix} Record`
                  : `Edit ${labelPrefix} Record`
                : `New Vehicle ${labelPrefix}`}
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
              <SelectInput
                name="vehicleEntryId"
                label="Entry ID / visitId (Reference)"
                required
                placeholder="Select entry reference"
                options={vehicleEntryOptions}
                searchEnabled
                disabled={isReadOnly}
              />
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-app-muted">Vehicle Number (Auto)</label>
                <div className="h-11 px-4 flex items-center bg-gray-50 border border-app-default rounded-xl font-semibold text-app-primary dark:bg-gray-700">
                  <Truck size={18} className="mr-2 opacity-50" />
                  {selectedVehicleNumber}
                </div>
              </div>
              <TextInput
                name="material"
                label="Material"
                required
                placeholder="Enter material type"
                prefix={<Package size={18} className="text-app-muted" />}
                disabled={isReadOnly}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6 bg-app-muted/5 rounded-2xl border border-app-default dark:bg-gray-800/20">
              <SelectInput
                name="warehouseId"
                label="Warehouse"
                required
                placeholder="Select warehouse"
                options={warehouses.map(w => ({ label: w.warehouseName, value: w.id }))}
                disabled={isReadOnly}
              />
              <SelectInput
                name="shedId"
                label="Shed"
                required
                disabled={isReadOnly || !formik.values.warehouseId}
                placeholder={formik.values.warehouseId ? 'Select shed' : 'Select warehouse first'}
                options={sheds.map(s => ({ label: s.shedName, value: s.id }))}
              />
              <SelectInput
                name="sectionId"
                label="Section"
                required
                disabled={isReadOnly || !formik.values.shedId}
                placeholder={formik.values.shedId ? 'Select section' : 'Select shed first'}
                options={sections.map(s => ({ label: s.sectionName, value: s.id }))}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <TextInput
                name="boraCount"
                label="Bora Count"
                required
                type="number"
                placeholder="0"
                prefix={<Package size={18} className="text-app-muted" />}
                disabled={isReadOnly}
              />
              <TextInput
                name="weightPerBora"
                label="Weight Per Bora (kg)"
                required
                type="number"
                placeholder="50"
                prefix={<Scale size={18} className="text-app-muted" />}
                disabled={isReadOnly}
              />
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-app-muted">Total Weight (Auto)</label>
                <div className="h-11 px-4 flex items-center bg-app-primary/10 border border-app-primary/20 rounded-xl font-bold text-app-primary dark:bg-emerald-900/20">
                  <Weight size={18} className="mr-2 opacity-50" />
                  {formik.values.totalWeight.toLocaleString()} kg
                </div>
              </div>
              <TextInput
                name="operatorName"
                label={personLabel}
                required
                placeholder="Operator name"
                prefix={<User size={18} className="text-app-muted" />}
                disabled={isReadOnly}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-[var(--color-app-text-primary)] dark:text-gray-200">
                  {opPrefix} Time
                </label>
                <DatePicker
                  showTime
                  size="large"
                  className="w-full h-11 rounded-xl dark:bg-gray-800 dark:border-gray-700"
                  value={formik.values.operationTime ? dayjs(formik.values.operationTime) : null}
                  disabled={isReadOnly}
                  onChange={date =>
                    formik.setFieldValue('operationTime', date ? date.toISOString() : '')
                  }
                />
              </div>
              <TextInput
                name="remarks"
                label="Remarks (Optional)"
                placeholder="Enter any additional notes"
                disabled={isReadOnly}
              />
            </div>

            <div className="mt-4 flex justify-end gap-4 border-t border-app-default pt-6 dark:border-gray-700">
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

export default VehicleUnloadingForm;
