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
import {
  DeviceLocationService,
  DeviceLocation,
} from '@/services/deviceLocation/deviceLocation.service';
import { CameraDevice, DEVICE_TYPES } from '@/types/camera.types';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import TextAreaInput from '@/components/common/form/TextAreaInput';
import { Button, Card, Spin, Divider, Radio, Segmented, Tabs } from 'antd';
import type { TabsProps } from 'antd';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { DEVICE_TYPE_CONFIG_FIELDS } from '@/types/camera.types';
import NvrConnectModal from './NvrConnectModal';
import { Save, Camera, Cpu, Globe, Zap, Search } from 'lucide-react';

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
  manufacturer: string | null;
  model: string | null;
  channel: string | null;
  token: string | null;
  rtspUrl: string | null;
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
  const [deviceLocations, setDeviceLocations] = useState<DeviceLocation[]>([]);
  const [locationsLoading, setLocationsLoading] = useState(false);

  const initialValues: FormValues = useMemo(
    () => ({
      deviceName: device?.deviceName ?? null,
      deviceCode: device?.deviceCode ?? null,
      deviceType: device?.deviceType ?? null,
      warehouseId: device?.warehouseId ?? null,
      location: device?.location ?? null,
      firmwareVersion: device?.firmwareVersion ?? null,
      ipAddress: device?.ipAddress ?? null,
      manufacturer: device?.manufacturer ?? null,
      model: device?.model ?? null,
      channel: device?.channel ?? null,
      token: device?.token ?? null,
      rtspUrl: device?.rtspUrl ?? null,
      description: device?.description ?? null,
      config: device?.config ?? { port: '' },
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
            manufacturer: values.manufacturer?.trim() || null,
            model: values.model?.trim() || null,
            channel: values.channel?.trim() || null,
            token: values.token?.trim() || null,
            rtspUrl: values.rtspUrl?.trim() || null,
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
            manufacturer: values.manufacturer?.trim() || null,
            model: values.model?.trim() || null,
            channel: values.channel?.trim() || null,
            token: values.token?.trim() || null,
            rtspUrl: values.rtspUrl?.trim() || null,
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

  // Fetch Device Locations based on Warehouse
  useEffect(() => {
    if (!formik.values.warehouseId) {
      setDeviceLocations([]);
      return;
    }

    const fetchLocations = async () => {
      setLocationsLoading(true);
      try {
        const locations = await DeviceLocationService.fetchByWarehouseId(
          formik.values.warehouseId!,
        );
        setDeviceLocations(locations);
      } catch (error) {
        handleApiError(error, toasts);
      } finally {
        setLocationsLoading(false);
      }
    };

    fetchLocations();
  }, [formik.values.warehouseId]);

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
          mode === 'create' && (
            <Segmented
              value={cameraMode}
              onChange={val => setCameraMode(val as CameraCreateMode)}
              options={[
                { label: 'Single Camera', value: 'manual' },
                { label: 'Multiple Cameras', value: 'nvr' },
              ]}
              className="bg-app-elevated/50"
            />
          )
        }
      >
        <FormikProvider value={formik}>
          <Form className="flex flex-col gap-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
                label="Camera Location"
                name="location"
                placeholder={
                  !formik.values.warehouseId
                    ? 'Select warehouse first'
                    : locationsLoading
                      ? 'Loading...'
                      : 'Select location'
                }
                options={deviceLocations.map(loc => ({
                  label: loc.location,
                  value: loc.location,
                }))}
                disabled={!formik.values.warehouseId || locationsLoading}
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

            {isManual ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <TextInput
                    label="Device Name"
                    name="deviceName"
                    required
                    disabled={mode === 'update'}
                    placeholder="e.g. Front Gate Camera"
                  />
                  <TextInput
                    label="Device Code"
                    name="deviceCode"
                    required
                    disabled={mode === 'update'}
                    placeholder="e.g. CAM-001"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <TextInput label="Manufacturer" name="manufacturer" placeholder="e.g. CPPLUS" />
                  <TextInput label="Model" name="model" placeholder="e.g. CP-UNR-4K5082-FI" />
                  <TextInput label="Firmware" name="firmwareVersion" placeholder="v1.0.0" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <TextInput label="IP Address" name="ipAddress" placeholder="192.168.1.10" />
                  <TextInput label="Port" name="config.port" placeholder="554" />
                  <TextInput label="Channel" name="channel" placeholder="e.g. 1" />
                  <TextInput label="Token" name="token" placeholder="MediaProfile001" />
                </div>

                <div className="grid grid-cols-1 gap-6">
                  <TextInput
                    label="RTSP URL"
                    name="rtspUrl"
                    placeholder="rtsp://admin:password@115.246.131.14:554/live"
                  />
                </div>

                <div>
                  <TextAreaInput
                    label="Description"
                    name="description"
                    rows={4}
                    placeholder="Optional notes about the device..."
                  />
                </div>
              </>
            ) : (
              <div className="flex justify-end pt-2">
                <div className="flex flex-col items-end gap-3">
                  <Button
                    type="primary"
                    size="large"
                    onClick={() => setIsNvrModalOpen(true)}
                    disabled={!formik.values.warehouseId}
                    className="!h-10 !px-12 !rounded-lg !bg-app-primary hover:!bg-app-primary/90 shadow-md shadow-app-primary/10 border-none font-bold uppercase tracking-wider transition-all duration-300 hover:scale-[1.02] active:scale-95"
                  >
                    Start Scanner
                  </Button>
                  {!formik.values.warehouseId && (
                    <p className="text-[10px] font-bold text-red-500 uppercase italic tracking-widest animate-pulse px-2">
                      Please select warehouse to scan
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Actions */}
            {isManual && (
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
            )}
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
        deviceType={formik.values.deviceType || undefined}
        deviceSubType={formik.values.config?.deviceSubType || undefined}
      />
    </div>
  );
};

export default CameraForm;
