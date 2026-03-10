import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import VehicleUnloadingList from '@/components/admin/vehicle-unloading/VehicleUnloadingList';

const LoadingPage = () => {
  return (
    <div className="flex flex-col gap-8 w-full max-w-[1600px] mx-auto">
      <PageBreadCrumb
        pageTitle="Vehicle Loading"
        breadcrumbs={[
          { label: 'Vehicle Management', href: '/admin/vehicle-entry' },
        ]}
      />
      <VehicleUnloadingList />
    </div>
  );
};

export default LoadingPage;
