'use client';
import { Button, Card, Spin } from 'antd';
import { useFormik, FormikProvider, Form } from 'formik';
import { buildVehicleEntrySchema } from '@/validations/vehicle-entry.validator';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { useMemo, useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { toasts } from '@/hooks/useToast';
import { VehicleEntryService } from '@/services/vehicles/vehicle-entry.service';
import { WarehouseService, Warehouse } from '@/services/warehouse/warehouse.service';
import { ShedService } from '@/services/warehouse/shed.service';
import { ChamberService } from '@/services/warehouse/chamber.service';
import { GateService } from '@/services/warehouse/gate.service';
import { VehicleService } from '@/services/vehicles/vehicle.service';
import { handleApiError } from '@/lib/http/handleApiError';
import {
  Truck,
  Save,
  LogIn,
  User,
  Phone,
  Factory,
  Package,
  Warehouse as WarehouseIcon,
  Clock,
  FileText as FileTextIcon,
  Edit,
} from 'lucide-react';
import { Shed } from '@/types/shed.types';
import { Chamber } from '@/types/chamber.types';
import { Gate } from '@/types/gate.types';
import { Vehicle } from '@/types/vehicle.types';

const VehicleEntryForm = () => {
  const router = useRouter();
  const params = useParams();
  const entryId = params?.entryId ? Number(params.entryId) : null;
  const isEdit = !!entryId;

  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);

  // Data states
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [sheds, setSheds] = useState<Shed[]>([]);
  const [chambers, setChambers] = useState<Chamber[]>([]);
  const [gates, setGates] = useState<Gate[]>([]);

  const initialValues = {
    challanNo: '',
    vehicleId: null as number | null,
    driverName: '',
    driverMobile: '',
    transporterName: '',
    materialName: '',
    warehouseId: null as number | null,
    shedId: null as number | null,
    chamberId: null as number | null,
    sectionId: null as number | null,
    entryGateId: null as number | null,
    entryTime: new Date().toISOString().slice(0, 16), // YYYY-MM-DDTHH:mm
  };

  const validationSchema = useMemo(() => buildVehicleEntrySchema(), []);

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async values => {
      setSubmitting(true);
      try {
        if (isEdit && entryId) {
          await VehicleEntryService.update(entryId, values as any);
          toasts.success('Vehicle entry updated successfully');
        } else {
          await VehicleEntryService.create(values as any);
          toasts.success('Vehicle entry recorded successfully');
        }
        router.push('/admin/vehicle-entry');
      } catch (e) {
        handleApiError(e, toasts);
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Fetch Sheds and Gates when Warehouse changes
  const fetchWarehouseDependencies = useCallback(async (warehouseId: number) => {
    try {
      const [shedsRes, gatesRes] = await Promise.all([
        ShedService.fetchList({ warehouseId, limit: 1000 }),
        GateService.fetchList({ warehouseId, limit: 1000 } as any),
      ]);
      setSheds(shedsRes.data || []);
      setGates(gatesRes.data || []);
    } catch (error) {
      console.error('Error fetching warehouse dependencies:', error);
    }
  }, []);

  // Fetch Chambers when Shed changes
  const fetchShedDependencies = useCallback(async (shedId: number) => {
    try {
      const chambersRes = await ChamberService.fetchList({ shedId, limit: 1000 });
      setChambers(chambersRes.data || []);
    } catch (error) {
      console.error('Error fetching shed dependencies:', error);
    }
  }, []);

  // Initial data fetch (Masters)
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [vRes, wRes] = await Promise.all([
          VehicleService.fetchList({ limit: 1000 }),
          WarehouseService.fetchList({ limit: 1000 }),
        ]);
        setVehicles(vRes.data || []);
        setWarehouses(wRes.data || []);

        // If Edit Mode, fetch entry record
        if (isEdit && entryId) {
          const entry = await VehicleEntryService.fetchById(entryId);
          if (entry) {
            formik.setValues({
              challanNo: entry.challanNo || '',
              vehicleId: entry.vehicleId || null,
              driverName: entry.driverName || '',
              driverMobile: entry.driverMobile || '',
              transporterName: entry.transporterName || '',
              materialName: entry.materialName || '',
              warehouseId: entry.warehouseId || null,
              shedId: entry.shedId || null,
              chamberId: entry.chamberId || null,
              sectionId: entry.sectionId || null,
              entryGateId: entry.entryGateId || null,
              entryTime: entry.entryTime
                ? new Date(entry.entryTime).toISOString().slice(0, 16)
                : '',
            });

            // Parallel fetch dependencies
            if (entry.warehouseId) fetchWarehouseDependencies(entry.warehouseId);
            if (entry.shedId) fetchShedDependencies(entry.shedId);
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
  }, [isEdit, entryId]);

  // Options
  const vehicleOptions = useMemo(
    () => vehicles.map(v => ({ label: v.truckNumber, value: v.id })),
    [vehicles],
  );
  const warehouseOptions = useMemo(
    () => warehouses.map(w => ({ label: w.warehouseName, value: w.id })),
    [warehouses],
  );
  const shedOptions = useMemo(() => sheds.map(s => ({ label: s.shedName, value: s.id })), [sheds]);
  const chamberOptions = useMemo(
    () => chambers.map(c => ({ label: c.chamberName, value: c.id })),
    [chambers],
  );
  const gateOptions = useMemo(() => gates.map(g => ({ label: g.gateName, value: g.id })), [gates]);

  return (
    <div className="w-full pb-10">
      <Card
        className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-md"
        title={
          <div className="flex items-center gap-3 py-1">
            {isEdit ? (
              <Edit className="text-app-primary" size={24} />
            ) : (
              <LogIn className="text-app-primary" size={24} />
            )}
            <span className="text-xl font-bold text-[var(--color-app-text-primary)]">
              {isEdit ? 'Edit Vehicle Entry' : 'Vehicle Entry Record'}
            </span>
          </div>
        }
      >
        <FormikProvider value={formik}>
          <Form className="flex flex-col gap-8">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <TextInput
                name="challanNo"
                label="Challan No"
                required
                placeholder="Enter challan number"
                prefix={<FileTextIcon size={18} className="text-app-muted" />}
              />
              <SelectInput
                name="vehicleId"
                label="Vehicle Number"
                required
                placeholder="Select vehicle"
                options={vehicleOptions}
                searchEnabled
              />
              <TextInput
                name="transporterName"
                label="Transporter"
                required
                placeholder="Enter transporter name"
                prefix={<Factory size={18} className="text-app-muted" />}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <TextInput
                name="driverName"
                label="Driver Name"
                required
                placeholder="Enter driver name"
                prefix={<User size={18} className="text-app-muted" />}
              />
              <TextInput
                name="driverMobile"
                label="Driver Mobile"
                required
                placeholder="Enter 10 digit mobile"
                prefix={<Phone size={18} className="text-app-muted" />}
              />
              <TextInput
                name="materialName"
                label="Material"
                required
                placeholder="Enter material (e.g. Wheat, Rice)"
                prefix={<Package size={18} className="text-app-muted" />}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <SelectInput
                name="warehouseId"
                label="Warehouse"
                required
                placeholder="Select warehouse"
                options={warehouseOptions}
                onChange={value => {
                  formik.setFieldValue('warehouseId', value);
                  formik.setFieldValue('shedId', null);
                  formik.setFieldValue('chamberId', null);
                  formik.setFieldValue('entryGateId', null);
                  if (value) fetchWarehouseDependencies(value);
                  else {
                    setSheds([]);
                    setGates([]);
                  }
                }}
              />
              <SelectInput
                name="shedId"
                label="Shed"
                required
                placeholder={formik.values.warehouseId ? 'Select shed' : 'Select warehouse first'}
                disabled={!formik.values.warehouseId}
                options={shedOptions}
                onChange={value => {
                  formik.setFieldValue('shedId', value);
                  formik.setFieldValue('chamberId', null);
                  if (value) fetchShedDependencies(value);
                  else setChambers([]);
                }}
              />
              <SelectInput
                name="chamberId"
                label="Section / Chamber"
                placeholder={
                  formik.values.shedId ? 'Select Section / Chamber' : 'Select shed first'
                }
                disabled={!formik.values.shedId}
                options={chamberOptions}
              />
              <SelectInput
                name="entryGateId"
                label="Entry Gate"
                required
                placeholder={
                  formik.values.warehouseId ? 'Select Entry Gate' : 'Select warehouse first'
                }
                disabled={!formik.values.warehouseId}
                options={gateOptions}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TextInput
                name="entryTime"
                label="Entry Time"
                type={'datetime-local' as any}
                required
              />
            </div>

            {/* Form Actions */}
            <div className="mt-4 flex justify-end gap-4 border-t border-app-default pt-6">
              <Button
                size="large"
                className="px-8 font-medium h-12"
                disabled={submitting}
                onClick={() => router.back()}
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
                {isEdit ? 'Update Entry' : 'Submit Entry'}
              </Button>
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

export default VehicleEntryForm;

// Dummy icons since some might be missing in lucide-react or custom icons
const FileText = ({ size, className }: any) => <Truck size={size} className={className} />;
