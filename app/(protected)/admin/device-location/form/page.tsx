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
      <div className="w-full mt-4">
        <DeviceLocationForm mode="create" />
      </div>
    </>
  );
};

export default CreateDeviceLocationPage;
