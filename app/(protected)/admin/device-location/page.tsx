'use client';

import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import DeviceLocationList from '@/components/admin/device-location/DeviceLocationList';

const DeviceLocationListPage = () => {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Device Locations"
        pageDescription="Manage warehouse device placement and mounting metadata."
        breadcrumbs={[{ label: 'Admin', href: '/admin' }]}
      />
      <DeviceLocationList />
    </>
  );
};

export default DeviceLocationListPage;
