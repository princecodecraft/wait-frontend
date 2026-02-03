'use client';

import { Modal, Button, Alert, Select, Input } from 'antd';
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
          console.log("FETCH CAMERA FOMR NVR", res);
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
    <Modal open={open} onCancel={resetAndClose} footer={null} width={1300} centered>
      <FormikProvider value={formik}>
        <Form className="space-y-6">
          {/* STEP INDICATOR */}
          <div className="flex gap-6 font-medium text-sm">
            <span className={step === 1 ? 'text-blue-600' : 'text-gray-400'}>1. Connect NVR</span>
            <span className={step === 2 ? 'text-blue-600' : 'text-gray-400'}>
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
                <Button type="primary" htmlType="submit">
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
                message={`Connected to NVR ${formik.values.nvr_ip}:${formik.values.port}`}
                action={
                  <Button
                    type="link"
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
                />
              </div>

              {/* CAMERA GRID */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto">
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
              <div className="flex justify-between items-center border-t pt-4">
                <span>
                  Selected {Object.values(selected).filter(Boolean).length} / {remaining}
                </span>
                <div className="flex gap-3">
                  <Button onClick={resetAndClose}>Cancel</Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    disabled={!Object.values(selected).some(Boolean)}
                  >
                    Add Cameras
                  </Button>
                </div>
              </div>
            </>
          )}
        </Form>
      </FormikProvider>
    </Modal>
  );
}

// 'use client';

// import { Modal, Button, Alert, Select, Input } from 'antd';
// import { FormikProvider, Form, useFormik } from 'formik';
// import * as Yup from 'yup';
// import { useState } from 'react';
// import TextInput from '@/components/common/form/TextInput';
// import { NvrService } from '@/services/nvr/nvr.service';
// import { StreamingService } from '@/services/streaming/streaming.service';
// import { CameraDeviceService } from '@/services/cameras/camera.service';
// import { useRouter } from 'next/navigation';
// import NvrCameraCard from './NvrCameraCard';
// import { handleApiError } from '@/lib/http/handleApiError';
// import { toasts } from '@/hooks/useToast';
// import { isCanceledError } from '@/lib/error-handler';

// const MAX_CAMERAS = 50;

// interface Props {
//   open: boolean;
//   onClose: () => void;
//   warehouseId: number;
//   existingCameraCount: number;
// }

// export default function NvrConnectModal({
//   open,
//   onClose,
//   warehouseId,
//   existingCameraCount,
// }: Props) {
//   const router = useRouter();

//   const [step, setStep] = useState<1 | 2>(1);
//   const [cameras, setCameras] = useState<any[]>([]);
//   const [selected, setSelected] = useState<Record<string, boolean>>({});
//   const [channelFilter, setChannelFilter] = useState<string | 'all'>('all');
//   const [search, setSearch] = useState('');

//   const remaining = MAX_CAMERAS - existingCameraCount;

//   const formik = useFormik({
//     initialValues: {
//       nvr_ip: '',
//       port: 554,
//       username: '',
//       password: '',
//       meta: {},
//     },
//     validationSchema: Yup.object({
//       nvr_ip: Yup.string().required(),
//       port: Yup.number().required(),
//       username: Yup.string().required(),
//       password: Yup.string().required(),
//     }),
//     onSubmit: async values => {
//       try {
//         if (step === 1) {
//           const res = await NvrService.fetchCameras(values);
//           setCameras(res.cameras || []);
//           console.log(res.cameras ,"hjfgfj")
//           setStep(2);
//           toasts.success('Cameras fetched successfully');
//           return;
//         }

//         // const payload = cameras
//         //   .filter(c => selected[c.token])
//         //   .map(c => ({
//         //     deviceType: 'camera',
//         //     deviceName: c.camera_name,
//         //     deviceCode: `CAM_${warehouseId}_CH${c.channel}`,
//         //     warehouseId,
//         //     location: values.meta[c.token].location,
//         //     description: values.meta[c.token].description,
//         //     manufacturer: c.manufacturer,
//         //     model: c.model,
//         //     firmware: c.firmware,
//         //     channel: c.channel,
//         //     token: c.token,
//         //     isActive: true,
//         //   }));
//         const payload = cameras
//           .filter(c => selected[c.token])
//           .map(c => ({
//             deviceType: 'camera',
//             deviceName: c.camera_name,
//             deviceCode: `CAM_${warehouseId}_CH${c.channel}`,
//             warehouseId,
//             firmwareVersion: c.firmware,
//             ipAddress: formik.values.nvr_ip,
//             rtsp: c.rtsp,
//             location: values.meta[c.token].location,
//             description: values.meta[c.token].description,
//             manufacturer: c.manufacturer,
//             model: c.model,
//             channel: c.channel,
//             token: c.token,
//             isActive: true,
//           }));

//         await CameraDeviceService.create(payload);
//         toasts.success('Cameras added successfully');
//         resetAndClose();
//         router.push('/admin/cameras');
//       } catch (error) {
//         if (!isCanceledError(error)) {
//           handleApiError(error, toasts);
//         }
//         toasts.error(step === 1 ? 'Failed to fetch cameras' : 'Failed to add cameras');
//       }
//     },
//   });

//   const resetAndClose = () => {
//     formik.resetForm();
//     setStep(1);
//     setCameras([]);
//     setSelected({});
//     setChannelFilter('all');
//     setSearch('');
//     onClose();
//   };

//   const filteredCameras = cameras.filter(c => {
//     if (channelFilter !== 'all' && c.channel !== channelFilter) return false;
//     if (search && !c.camera_name.toLowerCase().includes(search.toLowerCase())) return false;
//     return true;
//   });

//   const channels = Array.from(new Set(cameras.map(c => c.channel)));

//   return (
//     <Modal open={open} onCancel={resetAndClose} footer={null} width={1300} centered>
//       <FormikProvider value={formik}>
//         <Form className="space-y-6">
//           {/* STEP INDICATOR */}
//           <div className="flex gap-6 font-medium text-sm">
//             <span className={step === 1 ? 'text-blue-600' : 'text-gray-400'}>1. Connect NVR</span>
//             <span className={step === 2 ? 'text-blue-600' : 'text-gray-400'}>
//               2. Select Cameras
//             </span>
//           </div>

//           {/* STEP 1 */}
//           {step === 1 && (
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <TextInput name="nvr_ip" label="IP Address" required />
//               <TextInput name="port" label="Port" type="number" required />
//               <TextInput name="username" label="Username" required />
//               <TextInput name="password" label="Password" type="password" required />

//               <div className="md:col-span-2 flex justify-end">
//                 <Button type="primary" htmlType="submit">
//                   Fetch Cameras
//                 </Button>
//               </div>
//             </div>
//           )}

//           {/* STEP 2 */}
//           {step === 2 && (
//             <>
//               <Alert
//                 type="success"
//                 message={`Connected to NVR ${formik.values.nvr_ip}:${formik.values.port}`}
//                 action={
//                   <Button
//                     type="link"
//                     onClick={() => {
//                       setStep(1);
//                       setCameras([]);
//                       setSelected({});
//                     }}
//                   >
//                     Edit NVR
//                   </Button>
//                 }
//               />

//               {/* FILTER BAR */}
//               <div className="flex flex-wrap gap-4 items-center py-2">
//                 <Select
//                   value={channelFilter}
//                   onChange={setChannelFilter}
//                   style={{ width: 160 }}
//                   options={[
//                     { label: 'All Channels', value: 'all' },
//                     ...channels.map(c => ({
//                       label: `Channel ${c}`,
//                       value: c,
//                     })),
//                   ]}
//                 />

//                 <Input.Search
//                   placeholder="Search camera"
//                   value={search}
//                   onChange={e => setSearch(e.target.value)}
//                   style={{ width: 260 }}
//                 />
//               </div>

//               {/* CAMERA GRID */}
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto">
//                 {filteredCameras.map(cam => (
//                   <NvrCameraCard
//                     key={cam.token}
//                     camera={cam}
//                     // streamUrl={StreamingService.getHlsUrl({
//                     //   cameraName: cam.camera_name,
//                     //   rtsp: cam.rtsp,
//                     // })}
//                     // previewActive={true}
//                     selected={!!selected[cam.token]}
//                     disabled={
//                       !selected[cam.token] &&
//                       Object.values(selected).filter(Boolean).length >= remaining
//                     }
//                     onSelect={checked => setSelected(prev => ({ ...prev, [cam.token]: checked }))}
//                   />
//                 ))}
//               </div>

//               {/* FOOTER */}
//               <div className="flex justify-between items-center border-t pt-4">
//                 <span>
//                   Selected {Object.values(selected).filter(Boolean).length} / {remaining}
//                 </span>
//                 <div className="flex gap-3">
//                   <Button onClick={resetAndClose}>Cancel</Button>
//                   <Button
//                     type="primary"
//                     htmlType="submit"
//                     disabled={!Object.values(selected).some(Boolean)}
//                   >
//                     Add Cameras
//                   </Button>
//                 </div>
//               </div>
//             </>
//           )}
//         </Form>
//       </FormikProvider>
//     </Modal>
//   );
// }
