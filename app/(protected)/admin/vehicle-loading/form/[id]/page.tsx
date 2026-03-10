import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import VehicleLoadingForm from '@/components/admin/vehicle-loading/VehicleLoadingForm';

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
      <VehicleLoadingForm />
    </div>
  );
};

export default EditLoadingPage;
