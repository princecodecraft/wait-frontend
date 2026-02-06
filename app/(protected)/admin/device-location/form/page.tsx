'use client';

import DeviceLocationForm from '@/components/admin/device-location/DeviceLocationForm';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';

const CreateDeviceLocationPage = () => {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Create Device Location"
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Device Locations', href: '/admin/device-location' },
        ]}
      />
      <div className="mt-4 max-w-6xl">
        <DeviceLocationForm mode="create" />
      </div>
    </>
  );
};

export default CreateDeviceLocationPage;
