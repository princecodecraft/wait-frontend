'use client';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import dynamic from 'next/dynamic';
const CameraList = dynamic(() => import('@/components/admin/camera/CameraList'), { ssr: false });
const CamerasPage = () => {
  return (
    <>
      <PageBreadCrumb
        isTablePage
        pageTitle="Devices"
        breadcrumbs={[{ label: 'Admin', href: '/admin' }]}
      />
      <div className="w-full bg-gray-100 rounded-xl p-4">
        <CameraList />
      </div>
    </>
  );
};
export default CamerasPage;
