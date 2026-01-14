'use client';

import { Modal, Button } from 'antd';
import { FormikProvider, Form, useFormik } from 'formik';
import * as Yup from 'yup';
import { useMemo, useState } from 'react';
import TextInput from '@/components/common/form/TextInput';
import dataCamera from '@/../dataCamera.json';

/* ================= TYPES ================= */

interface NvrConnectModalProps {
  open: boolean;
  onClose: () => void;
  onBulkAdd: (payload: any[]) => void;
}

interface NvrFormValues {
  nvr_ip: string;
  port: number;
  username: string;
  password: string;
}

interface NvrCamera {
  camera_name: string;
  token: string;
  rtsp: string;
  channel: string;
  manufacturer: string;
  model: string;
  firmware: string;
}

const NvrConnectModal = ({
  open,
  onClose,
  onBulkAdd,
}: NvrConnectModalProps) => {
  const [nvrCameras, setNvrCameras] = useState<NvrCamera[]>([]);
  const [selected, setSelected] = useState<NvrCamera[]>([]);

  const validationSchema = useMemo(() => {
    const ipv4Regex =
      /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.|$)){4}$/;

    return Yup.object({
      nvr_ip: Yup.string().required().matches(ipv4Regex),
      port: Yup.number().required().min(1).max(65535),
      username: Yup.string().required(),
      password: Yup.string().required(),
    });
  }, []);

  const formik = useFormik<NvrFormValues>({
    initialValues: {
      nvr_ip: '',
      port: 554,
      username: '',
      password: '',
    },
    validationSchema,
    onSubmit: () => {
      setNvrCameras(dataCamera.cameras || []);
    },
  });

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      centered
      width={900}
      title="Connect NVR"
    >
      <div
        className={`grid gap-6 ${
          nvrCameras.length > 0 ? 'grid-cols-2' : 'grid-cols-1'
        }`}
        style={{ height: '420px' }}
      >
        <FormikProvider value={formik}>
          <Form
            onSubmit={e => {
              e.preventDefault();
              formik.handleSubmit();
            }}
            className="space-y-4"
          >
            <div className="rounded-lg border bg-gray-50 p-4 space-y-4">
              <TextInput name="nvr_ip" label="IP Address" required />
              <TextInput name="port" label="Port" type="number" required />
              <TextInput name="username" label="Username" required />
              <TextInput
                name="password"
                label="Password"
                type="password"
                required
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button onClick={onClose}>Cancel</Button>
              <Button
                type="primary"
                htmlType="submit"
                disabled={!formik.isValid}
              >
                Fetch Cameras
              </Button>
            </div>
          </Form>
        </FormikProvider>
        {nvrCameras.length > 0 && (
          <div className="border rounded-lg p-4 bg-gray-50 flex flex-col">
            <h3 className="font-semibold mb-3">
              Available Cameras
            </h3>

            <div className="space-y-2 overflow-y-auto pr-1" style={{ maxHeight: '320px' }}>
              {nvrCameras.map(cam => {
                const isSelected = selected.some(
                  s => s.token === cam.token
                );

                return (
                  <div
                    key={cam.token}
                    className="flex items-center justify-between border rounded p-2 bg-white"
                  >
                    <div>
                      <div className="text-sm font-medium">
                        {cam.camera_name}
                      </div>
                      <div className="text-xs text-gray-500">
                        Channel {cam.channel} · {cam.manufacturer}
                      </div>
                    </div>

                    <Button
                      size="small"
                      type={isSelected ? 'primary' : 'default'}
                      onClick={() =>
                        setSelected(prev =>
                          isSelected
                            ? prev.filter(x => x.token !== cam.token)
                            : [...prev, cam]
                        )
                      }
                    >
                      {isSelected ? 'Selected' : 'Select'}
                    </Button>
                  </div>
                );
              })}
            </div>

            {selected.length > 0 && (
              <div className="pt-4 flex justify-end">
                <Button
                  type="primary"
                  onClick={() => {
                    const payload = selected.map(cam => ({
                      deviceType: 'camera',
                      deviceName: cam.camera_name,
                      deviceCode: cam.token,
                      rtsp: cam.rtsp,
                      channel: cam.channel,
                      manufacturer: cam.manufacturer,
                      model: cam.model,
                      firmware: cam.firmware,
                    }));

                    onBulkAdd(payload);
                    onClose();
                  }}
                >
                  Add {selected.length} Cameras
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default NvrConnectModal;