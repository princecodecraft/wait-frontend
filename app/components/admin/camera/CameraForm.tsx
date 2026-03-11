'use client';

import { useFormik, FormikProvider, Form } from 'formik';
import * as Yup from 'yup';
import { useState, useMemo, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  CameraDeviceService,
  CreateCameraDevicePayload,
  UpdateCameraDevicePayload,
} from '@/services/cameras/camera.service';
import { StreamingService } from '@/services/streaming/streaming.service';
import { WarehouseService, Warehouse } from '@/services/warehouse/warehouse.service';
import { ShedService } from '@/services/warehouse/shed.service';
import { ChamberService } from '@/services/warehouse/chamber.service';
import { SectionService } from '@/services/warehouse/section.service';
import { GateService } from '@/services/warehouse/gate.service';
import { Shed } from '@/types/shed.types';
import { Chamber } from '@/types/chamber.types';
import { Section } from '@/types/section.types';
import { Gate } from '@/types/gate.types';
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
  deviceTypeId: number | null;
  deviceSubTypeId: number | null;
  warehouseId: number | null;
  cameraMappingId: number | null;
  shedId: number | null;
  chamberId: number | null;
  sectionId: number | null;
  gateId: number | null;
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

  // Hierarchy states
  const [sheds, setSheds] = useState<Shed[]>([]);
  const [chambers, setChambers] = useState<Chamber[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [gates, setGates] = useState<Gate[]>([]);
  const [shedsLoading, setShedsLoading] = useState(false);
  const [chambersLoading, setChambersLoading] = useState(false);
  const [sectionsLoading, setSectionsLoading] = useState(false);
  const [gatesLoading, setGatesLoading] = useState(false);

  const initialValues: FormValues = useMemo(
    () => ({
      deviceName: device?.deviceName ?? null,
      deviceCode: device?.deviceCode ?? null,
      deviceType:
        typeof device?.deviceType === 'object'
          ? (device.deviceType as any).key || (device.deviceType as any).value
          : (device?.deviceType ?? null),
      deviceTypeId: device?.deviceTypeId ?? null,
      deviceSubTypeId: device?.deviceSubTypeId ?? null,
      warehouseId: device?.warehouseId ?? null,
      cameraMappingId: device?.cameraMappingId ?? null,
      shedId: device?.shedId ?? null,
      chamberId: device?.chamberId ?? null,
      sectionId: device?.sectionId ?? null,
      gateId: device?.gateId ?? null,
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

  const safeTrim = (val: any) => (typeof val === 'string' ? val.trim() : val);

  const formik = useFormik<FormValues>({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async values => {
      const selectedWarehouse = warehouses.find(w => w.id === values.warehouseId);
      try {
        if (mode === 'create') {
          const createPayload: CreateCameraDevicePayload = {
            deviceName: safeTrim(values.deviceName)!,
            deviceCode: safeTrim(values.deviceCode)!,
            deviceType: (values.deviceType as string)!,
            warehouseId: values.warehouseId!,
            warehouse: selectedWarehouse || null,
            firmwareVersion: safeTrim(values.firmwareVersion) || null,
            ipAddress: safeTrim(values.ipAddress) || null,
            manufacturer: safeTrim(values.manufacturer) || null,
            model: safeTrim(values.model) || null,
            channel: safeTrim(values.channel) || null,
            token: safeTrim(values.token) || null,
            rtspUrl: safeTrim(values.rtspUrl) || null,
            deviceTypeId: values.deviceTypeId,
            deviceSubTypeId: values.deviceSubTypeId,
            cameraMappingId: values.cameraMappingId,
            shedId: values.shedId,
            ShedId: values.shedId,
            chamberId: values.chamberId,
            sectionId: values.sectionId,
            gateId: values.gateId,
            WarehouseId: values.warehouseId,
            description: safeTrim(values.description) || null,
            config: {
              ...(values.config || {}),
              name: safeTrim(values.deviceName),
              rtsp_url: safeTrim(values.rtspUrl),
              channel: safeTrim(values.channel),
              manufacturer: safeTrim(values.manufacturer),
              model: safeTrim(values.model),
              firmware: safeTrim(values.firmwareVersion),
              token: safeTrim(values.token),
            },
            configStreaming: {
              rtsp_url: safeTrim(values.rtspUrl),
              stream: null,
              hls_url: null,
            },
            isActive: true,
          };

          // Initialize stream first
          try {
            const streamRes = await StreamingService.addStream({
              name: createPayload.deviceName,
              rtsp: values.rtspUrl!,
            });
            if (streamRes) {
              createPayload.configStreaming = {
                stream: streamRes.stream || null,
                hls_url: streamRes.hls_url || null,
              };
            }
          } catch (e) {
            console.error('Failed to initialize stream:', e);
          }

          await CameraDeviceService.create(createPayload);
          toasts.success('Camera created');
        } else if (mode === 'update' && device?.id) {
          const updatePayload: UpdateCameraDevicePayload = {
            warehouseId: values.warehouseId,
            warehouse: selectedWarehouse || null,
            deviceTypeId: values.deviceTypeId,
            deviceSubTypeId: values.deviceSubTypeId,
            cameraMappingId: values.cameraMappingId,
            shedId: values.shedId,
            ShedId: values.shedId,
            WarehouseId: values.warehouseId,
            chamberId: values.chamberId,
            sectionId: values.sectionId,
            gateId: values.gateId,
            firmwareVersion: safeTrim(values.firmwareVersion) || null,
            ipAddress: safeTrim(values.ipAddress) || null,
            manufacturer: safeTrim(values.manufacturer) || null,
            model: safeTrim(values.model) || null,
            channel: safeTrim(values.channel) || null,
            token: safeTrim(values.token) || null,
            rtspUrl: safeTrim(values.rtspUrl) || null,
            description: safeTrim(values.description) || null,
            config: {
              ...(values.config || {}),
              name: safeTrim(values.deviceName),
              rtsp_url: safeTrim(values.rtspUrl),
              channel: safeTrim(values.channel),
              manufacturer: safeTrim(values.manufacturer),
              model: safeTrim(values.model),
              firmware: safeTrim(values.firmwareVersion),
              token: safeTrim(values.token),
            },
            configStreaming: {
              rtsp_url: safeTrim(values.rtspUrl),
              stream: null,
              hls_url: null,
            },
          };

          // Initialize stream first
          try {
            const streamRes = await StreamingService.addStream({
              name: safeTrim(values.deviceName) || '',
              rtsp: values.rtspUrl!,
            });
            if (streamRes) {
              updatePayload.configStreaming = {
                stream: streamRes.stream || null,
                hls_url: streamRes.hls_url || null,
              };
            }
          } catch (e) {
            console.error('Failed to initialize stream:', e);
          }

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

  // Hierarchy Fetchers
  const fetchSheds = useCallback(async (warehouseId: number) => {
    setShedsLoading(true);
    try {
      const res = await ShedService.fetchList({ warehouseId, limit: 1000 });
      setSheds(res.data || []);
    } catch (error) {
      handleApiError(error, toasts);
    } finally {
      setShedsLoading(false);
    }
  }, []);

  const fetchChambers = useCallback(async (shedId: number) => {
    setChambersLoading(true);
    try {
      const res = await ChamberService.fetchList({ shedId, limit: 1000 });
      setChambers(res.data || []);
    } catch (error) {
      handleApiError(error, toasts);
    } finally {
      setChambersLoading(false);
    }
  }, []);

  const fetchSections = useCallback(async (chamberId: number) => {
    setSectionsLoading(true);
    try {
      const res = await SectionService.fetchList({ chamberId, limit: 1000 });
      setSections(res.data || []);
    } catch (error) {
      handleApiError(error, toasts);
    } finally {
      setSectionsLoading(false);
    }
  }, []);

  const fetchGates = useCallback(async (sectionId: number) => {
    setGatesLoading(true);
    try {
      const res = await GateService.fetchList({ sectionId, limit: 1000 });
      setGates(res.data || []);
    } catch (error) {
      handleApiError(error, toasts);
    } finally {
      setGatesLoading(false);
    }
  }, []);

  // Initial hierarchy data fetch (for edit mode)
  useEffect(() => {
    if (mode === 'update' && device) {
      if (device.warehouseId) fetchSheds(device.warehouseId);
      if (device.shedId) fetchChambers(device.shedId);
      if (device.chamberId) fetchSections(device.chamberId);
      if (device.sectionId) fetchGates(device.sectionId);
    }
  }, [mode, device, fetchSheds, fetchChambers, fetchSections, fetchGates]);

  const selectedDeviceType = useMemo(() => {
    return deviceTypes.find(dt => dt.id === formik.values.deviceTypeId);
  }, [deviceTypes, formik.values.deviceTypeId]);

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
    const selectedSubTypeId = formik.values.deviceSubTypeId;

    if (!selectedSubTypeId) return;

    const isValid = filteredSubTypes.some(st => st.id === selectedSubTypeId);

    if (!isValid) {
      formik.setFieldValue('deviceSubTypeId', null);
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
                onChange={value => {
                  formik.setFieldValue('warehouseId', value);
                  formik.setFieldValue('shedId', null);
                  formik.setFieldValue('chamberId', null);
                  formik.setFieldValue('sectionId', null);
                  formik.setFieldValue('gateId', null);
                  if (value) fetchSheds(Number(value));
                  else setSheds([]);
                }}
                disabled={formik.isSubmitting}
                placeholder={warehousesLoading ? 'Loading...' : 'Select warehouse'}
              />
              <SelectInput
                label="Shed"
                name="shedId"
                placeholder={formik.values.warehouseId ? 'Select shed' : 'Select warehouse first'}
                options={sheds.map(s => ({
                  label: s.shedName,
                  value: s.id,
                }))}
                onChange={value => {
                  formik.setFieldValue('shedId', value);
                  formik.setFieldValue('chamberId', null);
                  formik.setFieldValue('sectionId', null);
                  formik.setFieldValue('gateId', null);
                  if (value) fetchChambers(Number(value));
                  else setChambers([]);
                }}
                disabled={!formik.values.warehouseId || shedsLoading}
              />
              <SelectInput
                label="Chamber"
                name="chamberId"
                placeholder={formik.values.shedId ? 'Select chamber' : 'Select shed first'}
                options={chambers.map(c => ({
                  label: c.chamberName,
                  value: c.id,
                }))}
                onChange={value => {
                  formik.setFieldValue('chamberId', value);
                  formik.setFieldValue('sectionId', null);
                  formik.setFieldValue('gateId', null);
                  if (value) fetchSections(Number(value));
                  else setSections([]);
                }}
                disabled={!formik.values.shedId || chambersLoading}
              />
              <SelectInput
                label="Section"
                name="sectionId"
                placeholder={formik.values.chamberId ? 'Select section' : 'Select chamber first'}
                options={sections.map(s => ({
                  label: s.sectionName,
                  value: s.id,
                }))}
                onChange={value => {
                  formik.setFieldValue('sectionId', value);
                  formik.setFieldValue('gateId', null);
                  if (value) fetchGates(Number(value));
                  else setGates([]);
                }}
                disabled={!formik.values.chamberId || sectionsLoading}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <SelectInput
                label="Gate"
                name="gateId"
                placeholder={formik.values.sectionId ? 'Select gate' : 'Select section first'}
                options={gates.map(g => ({
                  label: g.gateName,
                  value: g.id,
                }))}
                disabled={!formik.values.sectionId || gatesLoading}
              />
              <SelectInput
                label="Device Type"
                name="deviceTypeId"
                placeholder={loadingTypes ? 'Loading types...' : 'Select type'}
                required
                options={deviceTypes.map(dt => ({
                  label: dt.value,
                  value: dt.id,
                }))}
                onChange={value => {
                  formik.setFieldValue('deviceTypeId', value);
                  const selected = deviceTypes.find(dt => dt.id === value);
                  formik.setFieldValue('deviceType', selected?.key || null);
                  formik.setFieldValue('deviceSubTypeId', null);
                }}
                disabled={formik.isSubmitting || mode === 'update'}
              />
              <SelectInput
                label="Device Sub Type"
                name="deviceSubTypeId"
                placeholder={
                  !formik.values.deviceTypeId
                    ? 'Select type first'
                    : !deviceSubTypes.length
                      ? 'Loading...'
                      : 'Select sub type'
                }
                options={filteredSubTypes.map(st => ({
                  label: st.value,
                  value: st.id,
                }))}
                onChange={value => {
                  formik.setFieldValue('deviceSubTypeId', value);
                }}
                disabled={!formik.values.deviceTypeId}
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
        warehouse={warehouses.find(w => w.id === formik.values.warehouseId) || null}
        existingCameraCount={0}
        deviceType={formik.values.deviceType || undefined}
        deviceTypeId={formik.values.deviceTypeId || undefined}
        deviceSubTypeId={formik.values.deviceSubTypeId || undefined}
        shedId={formik.values.shedId}
        chamberId={formik.values.chamberId}
        sectionId={formik.values.sectionId}
        gateId={formik.values.gateId}
      />
    </div>
  );
};

export default CameraForm;
