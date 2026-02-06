'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import DeviceLocationForm from '@/components/admin/device-location/DeviceLocationForm';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import {
  DeviceLocation,
  DeviceLocationService,
} from '@/services/deviceLocation/deviceLocation.service';
import { Spin } from 'antd';
import { toasts } from '@/hooks/useToast';
import { handleApiError } from '@/lib/http/handleApiError';

const UpdateDeviceLocationPage = () => {
  const params = useParams();
  const id = params.id as string;
  const [data, setData] = useState<DeviceLocation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        const res = await DeviceLocationService.fetchById(id);
        setData(res);
      } catch (error) {
        handleApiError(error, toasts);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <Spin className="flex justify-center mt-10" />;

  return (
    <>
      <PageBreadCrumb
        pageTitle="Update Device Location"
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Device Locations', href: '/admin/device-location' },
        ]}
      />
      <div className="mt-4 max-w-6xl">
        {data && <DeviceLocationForm mode="update" data={data} />}
      </div>
    </>
  );
};

export default UpdateDeviceLocationPage;
