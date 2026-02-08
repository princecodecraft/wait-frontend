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
      <div className="w-full">
        <CameraForm mode="create" />
      </div>
    </>
  );
};
export default CameraAddFormPage;
