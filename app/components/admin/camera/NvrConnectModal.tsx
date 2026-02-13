'use client';

import { Drawer, Button, Alert, Select, Input, Divider } from 'antd';
import { FormikProvider, Form, useFormik } from 'formik';
import * as Yup from 'yup';
import { useState, useEffect } from 'react';
import TextInput from '@/components/common/form/TextInput';
import { NvrService } from '@/services/nvr/nvr.service';
import { StreamingService } from '@/services/streaming/streaming.service';
import { CameraDeviceService } from '@/services/cameras/camera.service';
import {
  DeviceLocation,
  DeviceLocationService,
} from '@/services/deviceLocation/deviceLocation.service';
import { useRouter } from 'next/navigation';
import NvrCameraCard from './NvrCameraCard';
import { Warehouse } from '@/services/warehouse/warehouse.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';
import {
  Search,
  Filter,
  Cpu,
  CheckCircle2,
  RotateCcw,
  ArrowLeft,
  ShieldCheck,
  Zap,
} from 'lucide-react';

const MAX_CAMERAS = 50;

interface Props {
  open: boolean;
  onClose: () => void;
  warehouseId: number;
  warehouse?: Warehouse | null;
  existingCameraCount: number;
  deviceType?: string;
  deviceTypeId?: number;
  deviceSubType?: string;
  deviceSubTypeId?: number;
}

export default function NvrConnectModal({
  open,
  onClose,
  warehouseId,
  warehouse,
  existingCameraCount,
  deviceType = 'camera',
  deviceTypeId,
  deviceSubType,
  deviceSubTypeId,
}: Props) {
  const router = useRouter();

  const [step, setStep] = useState<1 | 2>(1);
  const [cameras, setCameras] = useState<any[]>([]);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [channelFilter, setChannelFilter] = useState<string | 'all'>('all');
  const [search, setSearch] = useState('');
  const [deviceLocations, setDeviceLocations] = useState<DeviceLocation[]>([]);

  const remaining = MAX_CAMERAS - existingCameraCount;

  useEffect(() => {
    if (!open || !warehouseId) return;

    const fetchLocations = async () => {
      try {
        const locations = await DeviceLocationService.fetchByWarehouseId(warehouseId);
        setDeviceLocations(locations);
      } catch (error) {
        console.error('Failed to fetch locations:', error);
      }
    };

    fetchLocations();
  }, [open, warehouseId]);

  const formik = useFormik({
    initialValues: {
      nvr_ip: '',
      port: 554,
      username: '',
      password: '',
      meta: {},
    },
    validationSchema: Yup.object({
      nvr_ip: Yup.string()
        .matches(
          /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/,
          'Invalid IP Address',
        )
        .required('IP Address is required'),
      port: Yup.number()
        .min(1, 'Port must be between 1 and 65535')
        .max(65535, 'Port must be between 1 and 65535')
        .required('Port is required'),
      username: Yup.string().required('Username is required'),
      password: Yup.string().required('Password is required'),
    }),
    onSubmit: async values => {
      try {
        // STEP 1: Fetch cameras from NVR
        if (step === 1) {
          const res = await NvrService.fetchCameras(values);
          console.log('FETCH CAMERA FOMR NVR', res);
          setCameras(res.cameras || []);
          setStep(2);
          toasts.success('Cameras fetched successfully');
          return;
        }

        // STEP 2: Add selected cameras to DB
        const selectedCameras = cameras.filter(c => selected[c.token]);

        // Initialize streams for all selected cameras first
        const streamResults = await Promise.allSettled(
          selectedCameras.map(async c => {
            return StreamingService.addStream({
              name: c.camera_name,
              rtsp: c.rtsp,
            }).then(res => ({
              token: c.token,
              stream: res.stream,
              hls_url: res.hls_url,
            }));
          }),
        );

        // Create a map for quick lookup of stream results
        const streamMap: Record<string, { stream: string; hls_url: string }> = {};
        streamResults.forEach(result => {
          if (result.status === 'fulfilled') {
            streamMap[result.value.token] = {
              stream: result.value.stream,
              hls_url: result.value.hls_url,
            };
          }
        });

        const payload = selectedCameras.map(c => ({
          deviceType: deviceType,
          deviceTypeId: deviceTypeId,
          deviceSubTypeId: deviceSubTypeId,
          deviceName: c.camera_name,
          deviceCode: `CAM_${warehouseId}_CH${c.channel}`,
          warehouseId,
          warehouse: warehouse || null,
          firmwareVersion: c.firmware,
          ipAddress: formik.values.nvr_ip,
          config: {
            rtsp_url: c.rtsp,
            name: c.camera_name,
            channel: c.channel,
            manufacturer: c.manufacturer,
            model: c.model,
            firmware: c.firmware,
            port: c.port || formik.values.port,
            token: c.token,
          },
          configStreaming: {
            stream: streamMap[c.token]?.stream || null,
            hls_url: streamMap[c.token]?.hls_url || null,
          },
          cameraMappingId: values.meta[c.token]?.cameraMappingId,
          location: values.meta[c.token]?.location,
          description: values.meta[c.token]?.description,
          manufacturer: c.manufacturer,
          model: c.model,
          channel: c.channel,
          token: c.token,
          isActive: true,
        }));

        // Add cameras in DB
        await CameraDeviceService.create(payload);

        const successfulStreams = streamResults.filter(r => r.status === 'fulfilled').length;

        toasts.success(
          `Added ${payload.length} cameras and initialized ${successfulStreams} streams.`,
        );
        resetAndClose();
        router.push('/admin/cameras');
      } catch (error) {
        if (!isCanceledError(error)) {
          handleApiError(error, toasts);
        }
        toasts.error(step === 1 ? 'Failed to fetch cameras' : 'Failed to add cameras');
      }
    },
  });

  const resetAndClose = () => {
    formik.resetForm();
    setStep(1);
    setCameras([]);
    setSelected({});
    setChannelFilter('all');
    setSearch('');
    onClose();
  };

  const filteredCameras = cameras.filter(c => {
    if (channelFilter !== 'all' && c.channel !== channelFilter) return false;
    if (search && !c.camera_name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const channels = Array.from(new Set(cameras.map(c => c.channel)));

  return (
    <Drawer
      title={
        <div className="flex items-center gap-4 py-2">
          {step === 2 && (
            <Button
              type="text"
              icon={<ArrowLeft size={18} />}
              onClick={() => setStep(1)}
              className="flex items-center justify-center hover:bg-app-elevated rounded-lg h-9 w-9 -ml-2"
            />
          )}
          <div>
            <div className="text-lg font-bold leading-none mb-1">
              {step === 1 ? 'Connect to NVR' : 'Select Cameras'}
            </div>
            <div className="text-xs font-semibold text-app-muted uppercase tracking-wider">
              Step {step} of 2 • {step === 1 ? 'NVR Details' : 'Camera Selection'}
            </div>
          </div>
        </div>
      }
      open={open}
      onClose={resetAndClose}
      size={typeof window !== 'undefined' && window.innerWidth > 1024 ? 'large' : 'default'}
      destroyOnHidden
      styles={{
        header: { borderBottom: '1px solid var(--color-app-border)' },
        body: { padding: '24px' },
      }}
    >
      <FormikProvider value={formik}>
        <Form className="space-y-8">
          <div className="grid grid-cols-2 gap-4">
            <div
              className={`h-1.5 rounded-full transition-all duration-500 ${
                step >= 1 ? 'bg-app-primary' : 'bg-app-default'
              }`}
            />
            <div
              className={`h-1.5 rounded-full transition-all duration-500 ${
                step >= 2 ? 'bg-app-primary' : 'bg-app-default'
              }`}
            />
          </div>

          {step === 1 && (
            <div className="relative max-w-2xl mx-auto py-6 animate-in fade-in slide-in-from-bottom-6 duration-1000">
              {/* DECORATIVE BACKGROUND ELEMENTS */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] pointer-events-none overflow-hidden">
                <div className="absolute top-0 right-1/4 w-72 h-72 bg-app-primary/10 rounded-full blur-[100px] animate-pulse" />
                <div className="absolute bottom-1/4 left-0 w-72 h-72 bg-blue-500/10 rounded-full blur-[120px] animate-pulse delay-700" />
              </div>

              <div className="relative z-10">
                <div className="text-center mb-8">
                  <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-app-elevated border border-app-primary/20 text-app-primary mb-4 shadow-xl shadow-app-primary/10 transition-all hover:scale-110 hover:rotate-3 duration-500 group">
                    <Zap size={32} strokeWidth={1.5} className="group-hover:animate-bounce" />
                    <div className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-app-primary text-white flex items-center justify-center shadow-lg animate-bounce">
                      <Cpu size={10} />
                    </div>
                  </div>
                  <h3 className="text-3xl font-black text-app-text-primary tracking-tighter mb-1 uppercase">
                    Connect <span className="text-app-primary">NVR</span>
                  </h3>
                  <div className="flex items-center justify-center gap-3">
                    <div className="h-px w-10 bg-app-primary/20" />
                    <p className="text-[9px] font-black tracking-[0.3em] text-app-muted uppercase">
                      Network Architecture Setup
                    </p>
                    <div className="h-px w-10 bg-app-primary/20" />
                  </div>
                </div>

                <div className="bg-app-elevated/90 backdrop-blur-md rounded-3xl border border-app-default p-8 shadow-xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--color-app-primary-light),transparent_25%)] opacity-5" />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                    <TextInput
                      name="nvr_ip"
                      label="IP ADDRESS"
                      placeholder="192.168.1.100"
                      required
                      className="!rounded-2xl"
                    />
                    <TextInput
                      name="port"
                      label="PORT"
                      type="number"
                      placeholder="554"
                      required
                      className="!rounded-2xl"
                    />
                    <TextInput
                      name="username"
                      label="USERNAME"
                      placeholder="admin"
                      required
                      className="!rounded-2xl"
                    />
                    <TextInput
                      name="password"
                      label="PASSWORD"
                      type="password"
                      placeholder="••••••••"
                      required
                      className="!rounded-2xl"
                    />
                  </div>

                  <div className="mt-10 flex justify-center">
                    <Button
                      type="primary"
                      htmlType="submit"
                      size="large"
                      loading={formik.isSubmitting}
                      className="!h-10 !px-10 !rounded-2xl font-black italic tracking-widest !bg-app-primary hover:!bg-app-primary/90 shadow-xl shadow-app-primary/30 border-none transition-all duration-500 hover:scale-[1.05] hover:shadow-2xl active:scale-95 flex items-center gap-3 uppercase"
                    >
                      Fetch Cameras <Search size={20} />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 bg-app-elevated p-4 rounded-3xl border border-app-default shadow-theme-xs backdrop-blur-md">
                <div className="flex items-center gap-3 px-4 h-11 bg-app-surface rounded-2xl border border-app-default flex-1">
                  <Search size={18} className="text-app-muted" />
                  <input
                    placeholder="Search camera name..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="bg-transparent border-none outline-none text-sm w-full placeholder:text-app-muted"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Select
                    value={channelFilter}
                    onChange={setChannelFilter}
                    className="w-full md:w-44 h-11"
                    placeholder="Channels"
                    classNames={{
                      popup: {
                        root: 'rounded-xl border-app-default shadow-theme-lg',
                      },
                    }}
                    options={[
                      { label: 'All Channels', value: 'all' },
                      ...channels.map(c => ({
                        label: `Channel ${c}`,
                        value: c,
                      })),
                    ]}
                  />

                  <div className="flex items-center gap-2 bg-app-primary text-white px-5 h-11 rounded-2xl font-bold shadow-theme-sm whitespace-nowrap">
                    <CheckCircle2 size={16} />
                    <span>Selected: {Object.values(selected).filter(Boolean).length}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2 text-sm text-app-muted">
                  <Cpu size={14} />
                  <span>
                    NVR:{' '}
                    <span className="text-app-text-primary font-medium">
                      {formik.values.nvr_ip}
                    </span>
                  </span>
                </div>
                <div className="text-sm font-semibold text-app-primary/80">
                  Remaining Slot: {remaining}
                </div>
              </div>

              <Divider className="my-2" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar pb-10">
                {filteredCameras.map(cam => (
                  <NvrCameraCard
                    key={cam.token}
                    camera={cam}
                    selected={!!selected[cam.token]}
                    locations={deviceLocations}
                    disabled={
                      !selected[cam.token] &&
                      Object.values(selected).filter(Boolean).length >= remaining
                    }
                    onSelect={checked => setSelected(prev => ({ ...prev, [cam.token]: checked }))}
                  />
                ))}
              </div>

              <div className="sticky bottom-0 -mx-6 -mb-6 mt-6 bg-app-surface/95 backdrop-blur-md border-t border-app-default p-4 flex justify-end gap-3 shadow-[0_-10px_30px_rgba(0,0,0,0.05)] z-20">
                <Button
                  onClick={resetAndClose}
                  className="h-10 px-6 rounded-xl font-semibold border-app-default hover:!border-app-primary hover:!text-app-primary"
                >
                  Cancel
                </Button>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  loading={formik.isSubmitting}
                  disabled={!Object.values(selected).some(Boolean)}
                  className="!h-10 !px-10 !rounded-xl font-bold shadow-theme-sm !border-none !bg-[var(--color-app-primary)] hover:!bg-[var(--color-app-secondary)]"
                >
                  Add {Object.values(selected).filter(Boolean).length} Selected
                </Button>
              </div>
            </div>
          )}
        </Form>
      </FormikProvider>
    </Drawer>
  );
}
