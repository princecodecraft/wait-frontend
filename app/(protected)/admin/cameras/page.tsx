'use client';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import dynamic from 'next/dynamic';
import { Spin } from 'antd';

const CameraList = dynamic(() => import('@/components/admin/camera/CameraList'), {
  ssr: false,
  loading: () => (
    <div className="flex justify-center py-10">
      <Spin size="large" />
    </div>
  ),
});

const CamerasPage = () => {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Devices"
        pageDescription="View, search, and manage camera and IoT device records."
        breadcrumbs={[{ label: 'Admin', href: '/admin' }]}
      />
      <CameraList />
    </>
  );
};
export default CamerasPage;
