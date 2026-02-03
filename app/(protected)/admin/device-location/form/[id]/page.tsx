'use client';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import DeviceLocationForm from '@/components/admin/device-location/DeviceLocationForm';

const mockData = {
  id: 1,
  warehouseId: 1,
  location: 'Floor 1, Section A',
};

export default function DeviceLocationEditPage() {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Edit Device Location"
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Device Locations', href: '/admin/device-location' },
        ]}
      />
      <div className="w-full bg-gray-100 rounded-xl p-4">
        <DeviceLocationForm mode="update" data={mockData} />
      </div>
    </>
  );
}
