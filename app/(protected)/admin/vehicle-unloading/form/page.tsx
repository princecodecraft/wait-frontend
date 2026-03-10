import VehicleUnloadingForm from '@/components/admin/vehicle-unloading/VehicleUnloadingForm';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';

const NewUnloadingPage = () => {
  return (
    <div className="flex flex-col gap-8 w-full max-w-[1200px] mx-auto">
      <PageBreadCrumb
        pageTitle="New Unloading"
        breadcrumbs={[
          { label: 'Vehicle Management', href: '/admin/vehicle-entry' },
          { label: 'Unloading', href: '/admin/vehicle-unloading' },
        ]}
      />
      <VehicleUnloadingForm />
    </div>
  );
};

export default NewUnloadingPage;
