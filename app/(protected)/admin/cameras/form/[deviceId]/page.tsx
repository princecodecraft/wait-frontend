'use client';
import '@ant-design/v5-patch-for-react-19';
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
