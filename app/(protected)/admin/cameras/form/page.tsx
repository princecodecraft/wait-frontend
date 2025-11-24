'use client';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import CameraForm from '@/components/admin/camera/CameraForm';
const CameraAddFormPage = () => {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Add Device"
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Devices', href: '/admin/cameras' },
        ]}
      />
      <div className="w-full bg-gray-100 rounded-xl p-4">
        <CameraForm mode="create" />
      </div>
    </>
  );
};
export default CameraAddFormPage;
