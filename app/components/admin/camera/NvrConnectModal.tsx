'use client';

import { Drawer, Button, Alert, Select, Input } from 'antd';
import { FormikProvider, Form, useFormik } from 'formik';
import * as Yup from 'yup';
import { useState } from 'react';
import TextInput from '@/components/common/form/TextInput';
import { NvrService } from '@/services/nvr/nvr.service';
import { StreamingService } from '@/services/streaming/streaming.service';
import { CameraDeviceService } from '@/services/cameras/camera.service';
import { useRouter } from 'next/navigation';
import NvrCameraCard from './NvrCameraCard';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';

const MAX_CAMERAS = 50;

interface Props {
  open: boolean;
  onClose: () => void;
  warehouseId: number;
  existingCameraCount: number;
}

export default function NvrConnectModal({
  open,
  onClose,
  warehouseId,
  existingCameraCount,
}: Props) {
  const router = useRouter();

  const [step, setStep] = useState<1 | 2>(1);
  const [cameras, setCameras] = useState<any[]>([]);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [channelFilter, setChannelFilter] = useState<string | 'all'>('all');
  const [search, setSearch] = useState('');

  const remaining = MAX_CAMERAS - existingCameraCount;

  const formik = useFormik({
    initialValues: {
      nvr_ip: '',
      port: 554,
      username: '',
      password: '',
      meta: {},
    },
    validationSchema: Yup.object({
      nvr_ip: Yup.string().required(),
      port: Yup.number().required(),
      username: Yup.string().required(),
      password: Yup.string().required(),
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
        const payload = cameras
          .filter(c => selected[c.token])
          .map(c => ({
            deviceType: 'camera',
            deviceName: c.camera_name,
            deviceCode: `CAM_${warehouseId}_CH${c.channel}`,
            warehouseId,
            firmwareVersion: c.firmware,
            ipAddress: formik.values.nvr_ip,
            // rtsp: c.rtsp, // Removed top-level rtsp
            config: {
              rtsp_url: c.rtsp,
              name: c.camera_name,
            },
            location: values.meta[c.token].location,
            description: values.meta[c.token].description,
            manufacturer: c.manufacturer,
            model: c.model,
            channel: c.channel,
            token: c.token,
            isActive: true,
          }));

        // Add cameras in DB
        await CameraDeviceService.create(payload);

        // Fire & forget streaming add API
        payload.forEach(cam => {
          StreamingService.addStream({
            name: cam.deviceName,
            rtsp: cam.config.rtsp_url,
          }).catch(() => {
            // optional: silent fail, no UI block
          });
        });

        toasts.success('Cameras added & streaming initialized');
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
      title={step === 1 ? 'Connect to NVR' : 'Select Cameras from NVR'}
      open={open}
      onClose={resetAndClose}
      width={window.innerWidth > 1024 ? 900 : '100%'}
      destroyOnClose
    >
      <FormikProvider value={formik}>
        <Form className="space-y-6">
          {/* STEP INDICATOR */}
          <div className="flex gap-6 text-sm font-medium">
            <span className={step === 1 ? 'text-app-primary' : 'text-app-muted'}>
              1. Connect NVR
            </span>
            <span className={step === 2 ? 'text-app-primary' : 'text-app-muted'}>
              2. Select Cameras
            </span>
          </div>

          {/* STEP 1 */}
          {step === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput name="nvr_ip" label="IP Address" required />
              <TextInput name="port" label="Port" type="number" required />
              <TextInput name="username" label="Username" required />
              <TextInput name="password" label="Password" type="password" required />

              <div className="md:col-span-2 flex justify-end">
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  className="!border-none !bg-[var(--color-app-primary)] hover:!bg-[var(--color-app-secondary)] !h-12 !px-8 !rounded-xl"
                >
                  Fetch Cameras
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <>
              <Alert
                type="success"
                className="rounded-xl"
                message={`Connected to NVR ${formik.values.nvr_ip}:${formik.values.port}`}
                action={
                  <Button
                    type="link"
                    className="!text-app-primary hover:!text-[var(--color-app-secondary)]"
                    onClick={() => {
                      setStep(1);
                      setCameras([]);
                      setSelected({});
                    }}
                  >
                    Edit NVR
                  </Button>
                }
              />

              {/* FILTER BAR */}
              <div className="flex flex-wrap gap-4 items-center py-2">
                <Select
                  value={channelFilter}
                  onChange={setChannelFilter}
                  style={{ width: 160 }}
                  className="rounded-lg h-10"
                  options={[
                    { label: 'All Channels', value: 'all' },
                    ...channels.map(c => ({
                      label: `Channel ${c}`,
                      value: c,
                    })),
                  ]}
                />

                <Input.Search
                  placeholder="Search camera"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{ width: 260 }}
                  className="rounded-lg h-10"
                />
              </div>

              {/* CAMERA GRID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[calc(100vh-350px)] overflow-y-auto pr-2 custom-scrollbar">
                {filteredCameras.map(cam => (
                  <NvrCameraCard
                    key={cam.token}
                    camera={cam}
                    selected={!!selected[cam.token]}
                    disabled={
                      !selected[cam.token] &&
                      Object.values(selected).filter(Boolean).length >= remaining
                    }
                    onSelect={checked => setSelected(prev => ({ ...prev, [cam.token]: checked }))}
                  />
                ))}
              </div>

              {/* FOOTER */}
              <div className="flex flex-col sm:flex-row items-center justify-between border-t border-app-default pt-6 gap-4">
                <span className="text-sm font-semibold text-app-muted">
                  Selected {Object.values(selected).filter(Boolean).length} / {remaining}
                </span>
                <div className="flex gap-3 w-full sm:w-auto">
                  <Button onClick={resetAndClose} className="h-11 rounded-xl flex-1 sm:flex-none">
                    Cancel
                  </Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    disabled={!Object.values(selected).some(Boolean)}
                    className="!border-none !bg-[var(--color-app-primary)] hover:!bg-[var(--color-app-secondary)] h-11 px-8 rounded-xl flex-1 sm:flex-none font-bold"
                  >
                    Add Cameras
                  </Button>
                </div>
              </div>
            </>
          )}
        </Form>
      </FormikProvider>
    </Drawer>
  );
}
