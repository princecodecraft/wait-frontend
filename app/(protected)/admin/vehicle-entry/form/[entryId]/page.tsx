'use client';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import VehicleEntryForm from '@/components/admin/vehicle-entry/VehicleEntryForm';
import { useParams } from 'next/navigation';

const VehicleEntryEditPage = () => {
  const params = useParams();
  const entryId = params.entryId;

  return (
    <>
      <PageBreadCrumb
        pageTitle="Edit Vehicle Entry"
        pageDescription={`Editing record ID: ${entryId}`}
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Vehicle Entries', href: '/admin/vehicle-entry' },
          { label: 'Edit Entry', href: '#' },
        ]}
      />
      <VehicleEntryForm />
    </>
  );
};

export default VehicleEntryEditPage;
