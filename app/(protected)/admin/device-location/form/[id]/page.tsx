'use client';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import DeviceLocationForm from '@/components/admin/device-location/DeviceLocationForm';

const mockData = {
  id: 1,
  cameraName: 'Camera-01',
  deviceType: 'DOME',
  warehouse: 'Warehouse A',
  floor: 1,
  section: 'A',
  mountingType: 'CEILING',
  height: 4,
  direction: 'NORTH',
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
