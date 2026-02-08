'use client';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import VehicleForm from '@/components/admin/vehicle/VehicleForm';

const VehicleCreateFormPage = () => {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Add Vehicle"
        breadcrumbs={[
          { label: 'Dashboard', href: '/admin' },
          { label: 'Vehicles', href: '/admin/vehicles' },
        ]}
      />
      <div className="w-full">
        <VehicleForm mode="create" />
      </div>
    </>
  );
};

export default VehicleCreateFormPage;
