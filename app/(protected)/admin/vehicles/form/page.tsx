'use client';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import VehicleForm from '@/components/admin/vehicle/VehicleForm';

const VehicleCreateFormPage = () => {
  return (
    <div className="p-6">
      <PageBreadCrumb
        pageTitle="Add Vehicle"
        breadcrumbs={[
          { label: 'Dashboard', href: '/admin' },
          { label: 'Vehicles', href: '/admin/vehicles' },
        ]}
      />
      <VehicleForm mode="create" />
    </div>
  );
};

export default VehicleCreateFormPage;
