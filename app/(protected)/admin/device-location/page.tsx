'use client';

import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import DeviceLocationList from '@/components/admin/device-location/DeviceLocationList';

const DeviceLocationListPage = () => {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Device Locations"
        breadcrumbs={[{ label: 'Admin', href: '/admin' }]}
      />

      <div className="mt-4">
        <DeviceLocationList />
      </div>
    </>
  );
};

export default DeviceLocationListPage;
