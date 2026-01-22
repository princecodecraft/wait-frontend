'use client';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import DeviceLocationForm from '@/components/admin/device-location/DeviceLocationForm';

export default function DeviceLocationCreatePage() {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Create Device Location"
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Device Locations', href: '/admin/device-location' },
        ]}
      />
      <div className="w-full bg-gray-100 rounded-xl p-4">
        <DeviceLocationForm mode="create" />
      </div>
    </>
  );
}
