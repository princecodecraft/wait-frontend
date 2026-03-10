import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import VehicleExitForm from '@/components/admin/vehicle-exit/VehicleExitForm';

const EditExitPage = () => {
  return (
    <div className="flex flex-col gap-8 w-full max-w-[1200px] mx-auto">
      <PageBreadCrumb
        pageTitle="Edit Vehicle Exit"
        breadcrumbs={[
          { label: 'Vehicle Management', href: '/admin/vehicle-entry' },
          { label: 'Vehicle Exit', href: '/admin/vehicle-exit' },
        ]}
      />
      <VehicleExitForm />
    </div>
  );
};

export default EditExitPage;
