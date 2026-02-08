// 'use client';
// import { useEffect, useState } from 'react';
// import { useRouter, useParams } from 'next/navigation';
// import { Spin } from 'antd';
// import PageBreadCrumb from '@/components/common/PageBreadCrumb';
// import CameraForm from '@/components/admin/camera/CameraForm';
// import { CameraDeviceService } from '@/services/cameras/camera.service';
// import { CameraDevice } from '@/types/camera.types';
// import { handleApiError } from '@/lib/http/handleApiError';
// import { toasts } from '@/hooks/useToast';

// const CameraUpdateFormPage = () => {
//   const { deviceId } = useParams() as { deviceId: string };
//   const router = useRouter();
//   const [device, setDevice] = useState<CameraDevice | null>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     if (!deviceId) return;
//     let mounted = true;
//     (async () => {
//       setLoading(true);
//       try {
//         const d = await CameraDeviceService.fetchById(deviceId);
//         if (mounted) setDevice(d);
//       } catch (err) {
//         const apiErr = handleApiError(err, toasts, { router, redirectOnAuth: false });
//         if ((apiErr as any)?.status === 404) {
//           toasts.error('Device Not Found', `ID ${deviceId} not found`);
//           router.replace('/admin/cameras');
//         }
//       } finally {
//         if (mounted) setLoading(false);
//       }
//     })();
//     return () => {
//       mounted = false;
//     };
//   }, [deviceId, router]);

//   return (
//     <>
//       <PageBreadCrumb
//         pageTitle={`Update Device ${device?.deviceName || deviceId}`}
//         breadcrumbs={[
//           { label: 'Admin', href: '/admin' },
//           { label: 'Devices', href: '/admin/cameras' },
//         ]}
//       />
//       <div className="w-full bg-gray-100 rounded-xl p-4">
//         {!loading && device && <CameraForm mode="update" device={device} />}
//         {!loading && !device && <Spin tip="Redirecting..." fullscreen />}
//       </div>
//     </>
//   );
// };

// export default CameraUpdateFormPage;

'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Spin, Card, Descriptions, Input, Button, Divider } from 'antd';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { CameraDeviceService } from '@/services/cameras/camera.service';
import { CameraDevice } from '@/types/camera.types';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import NvrConnectModal from '@/components/admin/camera/NvrConnectModal';
import HlsPlayer from '@/components/admin/camera/HlsPlayer';
import { StreamingService } from '@/services/streaming/streaming.service';

const CameraDetailsPage = () => {
  const { deviceId } = useParams() as { deviceId: string };
  const router = useRouter();

  const [device, setDevice] = useState<CameraDevice | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [isNvrModalOpen, setIsNvrModalOpen] = useState(false);

  const [form, setForm] = useState({
    location: '',
    firmwareVersion: '',
    ipAddress: '',
    description: '',
  });

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const d = await CameraDeviceService.fetchById(deviceId);
        if (!mounted) return;

        setDevice(d);
        setForm({
          location: d.location || '',
          firmwareVersion: d.firmwareVersion || '',
          ipAddress: d.ipAddress || '',
          description: d.description || '',
        });
      } catch (err) {
        handleApiError(err, toasts, { router });
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [deviceId, router]);

  const handleUpdate = async () => {
    if (!device) return;

    setSaving(true);
    try {
      await CameraDeviceService.update(device.id, {
        location: form.location || null,
        firmwareVersion: form.firmwareVersion || null,
        ipAddress: form.ipAddress || null,
        description: form.description || null,
      });

      toasts.success('Camera updated successfully');
      router.refresh();
    } catch (err) {
      handleApiError(err, toasts);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spin fullscreen />;

  if (!device) return null;

  return (
    <>
      <PageBreadCrumb
        pageTitle={device.deviceName}
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Cameras', href: '/admin/cameras' },
        ]}
      />

      <div className="w-full space-y-4">
        <div className="rounded-xl border border-app-default bg-app-surface px-4 py-3 shadow-theme-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold text-[var(--color-app-text-primary)]">
                {device.deviceCode}
              </span>
              <span className="text-[var(--color-app-text-subtle)]">•</span>
              <span className="capitalize text-app-muted">{device.deviceType}</span>
            </div>
            <span
              className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${
                device.isActive
                  ? 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]'
                  : 'border-error-200 bg-error-50 text-[var(--color-app-status-danger)]'
              }`}
            >
              {device.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card
            title="Camera Preview"
            className="rounded-2xl border border-app-default bg-app-surface shadow-theme-xs"
          >
            <div className="h-[220px] overflow-hidden rounded bg-black">
              <HlsPlayer src={StreamingService.getHlsUrl(device.deviceName)} />
            </div>
          </Card>

          <Card
            title="Camera Info"
            className="rounded-2xl border border-app-default bg-app-surface shadow-theme-xs"
          >
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Location">{device.location || '-'}</Descriptions.Item>
              <Descriptions.Item label="Firmware">
                {device.firmwareVersion || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="IP Address">{device.ipAddress || '-'}</Descriptions.Item>
              <Descriptions.Item label="Warehouse ID">
                {device.warehouseId ?? '-'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </div>

        <Divider className="my-2 border-app-default" />

        <Card
          title="Update Camera"
          className="rounded-2xl border border-app-default bg-app-surface shadow-theme-xs"
        >
          <div className="app-form-grid-2">
            <Input
              placeholder="Location"
              value={form.location}
              onChange={e => setForm({ ...form, location: e.target.value })}
              className="!rounded-xl !border-app-default !bg-app-surface !text-[var(--color-app-text-primary)] placeholder:!text-[var(--color-app-text-subtle)]"
            />

            <Input
              placeholder="Firmware Version"
              value={form.firmwareVersion}
              onChange={e => setForm({ ...form, firmwareVersion: e.target.value })}
              className="!rounded-xl !border-app-default !bg-app-surface !text-[var(--color-app-text-primary)] placeholder:!text-[var(--color-app-text-subtle)]"
            />

            <Input
              placeholder="IP Address"
              value={form.ipAddress}
              onChange={e => setForm({ ...form, ipAddress: e.target.value })}
              className="!rounded-xl !border-app-default !bg-app-surface !text-[var(--color-app-text-primary)] placeholder:!text-[var(--color-app-text-subtle)]"
            />

            <Input.TextArea
              rows={4}
              placeholder="Description"
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="!rounded-xl !border-app-default !bg-app-surface !text-[var(--color-app-text-primary)] placeholder:!text-[var(--color-app-text-subtle)] md:col-span-2"
            />

            <div className="app-form-actions md:col-span-2">
              <Button
                type="primary"
                loading={saving}
                onClick={handleUpdate}
                className="!border-none !bg-[var(--color-app-primary)] px-6 hover:!bg-[var(--color-app-secondary)]"
              >
                Update Camera
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* NVR MODAL */}
      <NvrConnectModal
        open={isNvrModalOpen}
        onClose={() => setIsNvrModalOpen(false)}
        warehouseId={device.warehouseId!}
        existingCameraCount={0}
      />
    </>
  );
};

export default CameraDetailsPage;
