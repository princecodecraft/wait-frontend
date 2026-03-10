import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import VehicleEntryForm from '@/components/admin/vehicle-entry/VehicleEntryForm';

const VehicleEntryFormPage = () => {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Add Vehicle Entry"
        pageDescription="Record a new vehicle entry."
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Vehicle Entries', href: '/admin/vehicle-entry' },
          { label: 'Add Entry', href: '/admin/vehicle-entry/form' },
        ]}
      />
      <VehicleEntryForm />
    </>
  );
};

export default VehicleEntryFormPage;
