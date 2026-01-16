'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Spin } from 'antd';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import CameraForm from '@/components/admin/camera/CameraForm';
import { CameraDeviceService } from '@/services/cameras/camera.service';
import { CameraDevice } from '@/types/camera.types';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';

const CameraUpdateFormPage = () => {
  const { deviceId } = useParams() as { deviceId: string };
  const router = useRouter();
  const [device, setDevice] = useState<CameraDevice | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!deviceId) return;
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const d = await CameraDeviceService.fetchById(deviceId);
        if (mounted) setDevice(d);
      } catch (err) {
        const apiErr = handleApiError(err, toasts, { router, redirectOnAuth: false });
        if ((apiErr as any)?.status === 404) {
          toasts.error('Device Not Found', `ID ${deviceId} not found`);
          router.replace('/admin/cameras');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [deviceId, router]);

  return (
    <>
      <PageBreadCrumb
        pageTitle={`Update Device ${device?.deviceName || deviceId}`}
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Devices', href: '/admin/cameras' },
        ]}
      />
      <div className="w-full bg-gray-100 rounded-xl p-4">
        {!loading && device && <CameraForm mode="update" device={device} />}
        {!loading && !device && <Spin tip="Redirecting..." fullscreen />}
      </div>
    </>
  );
};

export default CameraUpdateFormPage;

// 'use client';

// import { useEffect, useState } from 'react';
// import { useRouter, useParams } from 'next/navigation';
// import {
//   Spin,
//   Tag,
//   Card,
//   Descriptions,
//   Input,
//   Button,
//   Divider,
// } from 'antd';
// import PageBreadCrumb from '@/components/common/PageBreadCrumb';
// import { CameraDeviceService } from '@/services/cameras/camera.service';
// import { CameraDevice } from '@/types/camera.types';
// import { handleApiError } from '@/lib/http/handleApiError';
// import { toasts } from '@/hooks/useToast';
// import NvrConnectModal from '@/components/admin/camera/NvrConnectModal';

// const CameraDetailsPage = () => {
//   const { deviceId } = useParams() as { deviceId: string };
//   const router = useRouter();

//   const [device, setDevice] = useState<CameraDevice | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);

//   const [isNvrModalOpen, setIsNvrModalOpen] = useState(false);

//   const [form, setForm] = useState({
//     location: '',
//     firmwareVersion: '',
//     ipAddress: '',
//     description: '',
//   });

//   /* ================= FETCH CAMERA ================= */
//   useEffect(() => {
//     let mounted = true;

//     (async () => {
//       try {
//         const d = await CameraDeviceService.fetchById(deviceId);
//         if (!mounted) return;

//         setDevice(d);
//         setForm({
//           location: d.location || '',
//           firmwareVersion: d.firmwareVersion || '',
//           ipAddress: d.ipAddress || '',
//           description: d.description || '',
//         });
//       } catch (err) {
//         handleApiError(err, toasts, { router });
//       } finally {
//         if (mounted) setLoading(false);
//       }
//     })();

//     return () => {
//       mounted = false;
//     };
//   }, [deviceId, router]);

//   /* ================= UPDATE CAMERA META ================= */
//   const handleUpdate = async () => {
//     if (!device) return;

//     setSaving(true);
//     try {
//       await CameraDeviceService.update(device.id, {
//         location: form.location || null,
//         firmwareVersion: form.firmwareVersion || null,
//         ipAddress: form.ipAddress || null,
//         description: form.description || null,
//       });

//       toasts.success('Camera updated successfully');
//       router.refresh();
//     } catch (err) {
//       handleApiError(err, toasts);
//     } finally {
//       setSaving(false);
//     }
//   };

//   if (loading) return <Spin fullscreen />;

//   if (!device) return null;

//   return (
//     <>
//       <PageBreadCrumb
//         pageTitle={device.deviceName}
//         breadcrumbs={[
//           { label: 'Admin', href: '/admin' },
//           { label: 'Cameras', href: '/admin/cameras' },
//         ]}
//       />

//       {/* HEADER */}
//       <div className="mb-4 flex items-center justify-between">
//         <div>
//           <p className="text-sm text-gray-500">
//             {device.deviceCode} • {device.deviceType}
//           </p>
//         </div>
//         <Tag color={device.isActive ? 'green' : 'red'}>
//           {device.isActive ? 'Active' : 'Inactive'}
//         </Tag>
//       </div>

//       {/* PREVIEW + INFO */}
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//         {/* CAMERA PREVIEW */}
//         <Card title="Camera Preview">
//           <div className="h-[220px] flex items-center justify-center bg-gray-100 rounded">
//             <span className="text-gray-500">HLS / RTSP Preview</span>
//           </div>
//         </Card>

//         {/* READ ONLY INFO */}
//         <Card title="Camera Info">
//           <Descriptions column={1} size="small">
//             <Descriptions.Item label="Location">
//               {device.location || '-'}
//             </Descriptions.Item>
//             <Descriptions.Item label="Firmware">
//               {device.firmwareVersion || '-'}
//             </Descriptions.Item>
//             <Descriptions.Item label="IP Address">
//               {device.ipAddress || '-'}
//             </Descriptions.Item>
//             <Descriptions.Item label="Warehouse ID">
//               {device.warehouseId ?? '-'}
//             </Descriptions.Item>
//           </Descriptions>
//         </Card>
//       </div>

//       <Divider />

//       {/* NVR SYNC */}
//       <Card>
//         <Button
//           type="dashed"
//           onClick={() => setIsNvrModalOpen(true)}
//         >
//           Sync Cameras from NVR
//         </Button>
//       </Card>

//       <Divider />

//       {/* UPDATE FORM */}
//       <Card title="Update Camera">
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           <Input
//             placeholder="Location"
//             value={form.location}
//             onChange={e => setForm({ ...form, location: e.target.value })}
//           />

//           <Input
//             placeholder="Firmware Version"
//             value={form.firmwareVersion}
//             onChange={e =>
//               setForm({ ...form, firmwareVersion: e.target.value })
//             }
//           />

//           <Input
//             placeholder="IP Address"
//             value={form.ipAddress}
//             onChange={e => setForm({ ...form, ipAddress: e.target.value })}
//           />

//           <Input.TextArea
//             rows={4}
//             placeholder="Description"
//             value={form.description}
//             onChange={e =>
//               setForm({ ...form, description: e.target.value })
//             }
//             className="md:col-span-2"
//           />

//           <div className="md:col-span-2 flex justify-end">
//             <Button
//               type="primary"
//               loading={saving}
//               onClick={handleUpdate}
//             >
//               Update Camera
//             </Button>
//           </div>
//         </div>
//       </Card>

//       {/* NVR MODAL */}
//       <NvrConnectModal
//         open={isNvrModalOpen}
//         onClose={() => setIsNvrModalOpen(false)}
//         warehouseId={device.warehouseId!}
//         existingCameraCount={0}
//       />
//     </>
//   );
// };

// export default CameraDetailsPage;
