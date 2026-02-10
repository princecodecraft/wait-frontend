'use client';

import { useFormik, FormikProvider, Form } from 'formik';
import * as Yup from 'yup';
import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  CameraDeviceService,
  CreateCameraDevicePayload,
  UpdateCameraDevicePayload,
} from '@/services/cameras/camera.service';
import { WarehouseService, Warehouse } from '@/services/warehouse/warehouse.service';
import { CameraDevice, DEVICE_TYPES } from '@/types/camera.types';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import TextAreaInput from '@/components/common/form/TextAreaInput';
import { Button, Card, Spin, Divider } from 'antd';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { DEVICE_TYPE_CONFIG_FIELDS } from '@/types/camera.types';
import NvrConnectModal from './NvrConnectModal';
import { Save, Camera, Cpu, Globe } from 'lucide-react';

type Mode = 'create' | 'update';
type CameraCreateMode = 'manual' | 'nvr';

interface Props {
  mode: Mode;
  device?: CameraDevice | null;
}

interface FormValues {
  deviceName: string | null;
  deviceCode: string | null;
  deviceType: string | null;
  warehouseId: number | null;
  location: string | null;
  firmwareVersion: string | null;
  ipAddress: string | null;
  description: string | null;
  config: { [key: string]: any };
}

const CameraForm = ({ mode, device }: Props) => {
  const router = useRouter();

  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [warehousesLoading, setWarehousesLoading] = useState(false);
  const [cameraMode, setCameraMode] = useState<CameraCreateMode>('manual');
  const [isNvrModalOpen, setIsNvrModalOpen] = useState(false);
  const [deviceTypes, setDeviceTypes] = useState<any[]>([]);
  const [deviceSubTypes, setDeviceSubTypes] = useState<any[]>([]);
  const [loadingTypes, setLoadingTypes] = useState(false);

  const initialValues: FormValues = useMemo(
    () => ({
      deviceName: device?.deviceName ?? null,
      deviceCode: device?.deviceCode ?? null,
      deviceType: device?.deviceType ?? null,
      warehouseId: device?.warehouseId ?? null,
      location: device?.location ?? null,
      description: device?.description ?? null,
      firmwareVersion: device?.firmwareVersion ?? null,
      ipAddress: device?.ipAddress ?? null,
      config: device?.config ?? {},
    }),
    [device],
  );

  useEffect(() => {
    const fetchWarehouses = async () => {
      setWarehousesLoading(true);
      try {
        const res = await WarehouseService.fetchList({ page: 1, limit: 100 });
        setWarehouses(res.data || []);
      } catch (error) {
        handleApiError(error, toasts);
      } finally {
        setWarehousesLoading(false);
      }
    };
    fetchWarehouses();
  }, []);

  const validationSchema = Yup.object({
    warehouseId: Yup.number().required('Warehouse is required'),
    deviceType: Yup.string().required('Device type is required'),
    deviceName: Yup.string().required('Device name is required'),
    deviceCode: Yup.string().required('Device code is required'),
  });

  const formik = useFormik<FormValues>({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async values => {
      try {
        if (mode === 'create') {
          const createPayload: CreateCameraDevicePayload = {
            deviceName: values.deviceName!.trim(),
            deviceCode: values.deviceCode!.trim(),
            deviceType: values.deviceType!,
            warehouseId: values.warehouseId!,
            location: values.location?.trim() || null,
            firmwareVersion: values.firmwareVersion?.trim() || null,
            ipAddress: values.ipAddress?.trim() || null,
            description: values.description?.trim() || null,
            config: values.config || {},
            isActive: true,
          };
          await CameraDeviceService.create(createPayload);
          toasts.success('Camera created');
        } else if (mode === 'update' && device?.id) {
          const updatePayload: UpdateCameraDevicePayload = {
            location: values.location?.trim() || null,
            firmwareVersion: values.firmwareVersion?.trim() || null,
            ipAddress: values.ipAddress?.trim() || null,
            description: values.description?.trim() || null,
            config: values.config || {},
          };

          await CameraDeviceService.update(device.id, updatePayload);
          toasts.success('Camera updated');
        }

        router.push('/admin/cameras');
      } catch (e) {
        handleApiError(e, toasts);
      }
    },
  });

  useEffect(() => {
    const loadDeviceTypes = async () => {
      setLoadingTypes(true);
      try {
        const res = await CameraDeviceService.fetchDeviceTypes({
          page: 1,
          limit: 0,
          isActive: true,
        });
        setDeviceTypes(res.data || []);
      } catch (error) {
        handleApiError(error, toasts);
      } finally {
        setLoadingTypes(false);
      }
    };

    loadDeviceTypes();
  }, []);

  const selectedDeviceType = useMemo(() => {
    return deviceTypes.find(dt => dt.key === formik.values.deviceType);
  }, [deviceTypes, formik.values.deviceType]);

  useEffect(() => {
    if (!selectedDeviceType?.id) return;

    const loadDeviceSubTypes = async () => {
      const res = await CameraDeviceService.fetchDeviceSubTypes({
        deviceTypeId: selectedDeviceType.id,
        page: 1,
        limit: 0,
        isActive: true,
      });

      setDeviceSubTypes(res.data || []);
    };

    loadDeviceSubTypes();
  }, [selectedDeviceType]);

  const filteredSubTypes = useMemo(() => {
    if (!selectedDeviceType?.id) return [];

    return deviceSubTypes.filter(st => st.deviceTypeId === selectedDeviceType.id);
  }, [deviceSubTypes, selectedDeviceType]);

  useEffect(() => {
    const selectedSubType = formik.values.config?.deviceSubType;

    if (!selectedSubType) return;

    const isValid = filteredSubTypes.some(st => st.key === selectedSubType);

    if (!isValid) {
      formik.setFieldValue('config.deviceSubType', null);
    }
  }, [filteredSubTypes, formik]);

  const isManual = cameraMode === 'manual';

  return (
    <div className="w-full">
      <Card
        className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-xs"
        title={
          <div className="flex items-center gap-2 py-2">
            <Camera className="text-app-primary" size={20} />
            <span className="text-lg font-bold text-[var(--color-app-text-primary)]">
              {mode === 'create' ? 'Add New Device' : 'Device Details'}
            </span>
          </div>
        }
        extra={
          formik.values.deviceType === 'camera' &&
          mode === 'create' && (
            <Button
              type="primary"
              ghost
              onClick={() => {
                setCameraMode('nvr');
                setIsNvrModalOpen(true);
              }}
              className="!rounded-xl border-dashed hover:!border-app-primary"
            >
              Fetch from NVR
            </Button>
          )
        }
      >
        <FormikProvider value={formik}>
          <Form className="flex flex-col gap-6">
            {/* Basic Info Segment */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-app-muted font-semibold">
                <Globe size={16} />
                <span>Primary Configuration</span>
              </div>
              <Divider className="my-2" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <SelectInput
                  label="Warehouse"
                  name="warehouseId"
                  required
                  options={warehouses.map(w => ({
                    label: w.warehouseName,
                    value: w.id,
                  }))}
                  disabled={formik.isSubmitting}
                  placeholder={warehousesLoading ? 'Loading...' : 'Select warehouse'}
                />
                <SelectInput
                  label="Device Type"
                  name="deviceType"
                  placeholder={loadingTypes ? 'Loading types...' : 'Select type'}
                  required
                  options={deviceTypes.map(dt => ({
                    label: dt.value,
                    value: dt.key,
                  }))}
                  disabled={formik.isSubmitting || mode === 'update'}
                />
                <SelectInput
                  label="Device Sub Type"
                  name="config.deviceSubType"
                  placeholder={
                    !formik.values.deviceType
                      ? 'Select type first'
                      : !deviceSubTypes.length
                        ? 'Loading...'
                        : 'Select sub type'
                  }
                  options={filteredSubTypes.map(st => ({
                    label: st.value,
                    value: st.key,
                  }))}
                  disabled={!formik.values.deviceType}
                />
              </div>
            </div>

            {/* Device Identity Segment */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-app-muted font-semibold">
                <Cpu size={16} />
                <span>Device Identity</span>
              </div>
              <Divider className="my-2" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <TextInput
                  label="Device Name"
                  name="deviceName"
                  required
                  disabled={!isManual || mode === 'update'}
                  placeholder="e.g. Front Gate Camera"
                />
                <TextInput
                  label="Device Code"
                  name="deviceCode"
                  required
                  disabled={!isManual || mode === 'update'}
                  placeholder="e.g. CAM-001"
                />
              </div>
            </div>

            {/* Network & Hardware Segment */}
            <div className="space-y-4">
              <Divider className="my-2" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <TextInput label="Location" name="location" placeholder="e.g. Zone A, Rack 4" />
                <TextInput label="Firmware Version" name="firmwareVersion" placeholder="v1.0.0" />
                <TextInput label="IP Address" name="ipAddress" placeholder="192.168.1.10" />
              </div>
            </div>

            {/* Additional Segment */}
            <div className="md:col-span-3">
              <TextAreaInput
                label="Description"
                name="description"
                rows={4}
                placeholder="Optional notes about the device..."
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end pt-4 border-t border-app-default">
              <div className="flex gap-3">
                <Button
                  onClick={() => router.back()}
                  className="!h-10 border-app-default text-app-muted hover:!border-app-primary hover:!text-app-primary rounded-lg px-6"
                >
                  Cancel
                </Button>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={formik.isSubmitting}
                  disabled={!formik.isValid}
                  icon={<Save size={16} />}
                  className="!h-10 !border-none !bg-[var(--color-app-primary)] hover:!bg-[var(--color-app-secondary)] !rounded-lg !px-8 font-semibold shadow-theme-sm"
                >
                  {mode === 'create' ? 'Create Device' : 'Save Changes'}
                </Button>
              </div>
            </div>
          </Form>
        </FormikProvider>
      </Card>

      <NvrConnectModal
        open={isNvrModalOpen}
        onClose={() => {
          setIsNvrModalOpen(false);
          setCameraMode('manual');
        }}
        warehouseId={formik.values.warehouseId!}
        existingCameraCount={0}
      />
    </div>
  );
};

export default CameraForm;
