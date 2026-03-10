import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import VehicleUnloadingForm from '@/components/admin/vehicle-unloading/VehicleUnloadingForm';

const EditLoadingPage = () => {
  return (
    <div className="flex flex-col gap-8 w-full max-w-[1200px] mx-auto">
      <PageBreadCrumb
        pageTitle="Edit Loading"
        breadcrumbs={[
          { label: 'Vehicle Management', href: '/admin/vehicle-entry' },
          { label: 'Loading', href: '/admin/vehicle-loading' },
        ]}
      />
      <VehicleUnloadingForm />
    </div>
  );
};

export default EditLoadingPage;
