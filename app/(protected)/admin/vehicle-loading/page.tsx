import VehicleLoadingList from '@/components/admin/vehicle-loading/VehicleLoadingList';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';

const VehicleUnloadingPage = () => {
  return (
    <div className="flex flex-col gap-8 w-full max-w-[1600px] mx-auto">
      <PageBreadCrumb
        pageTitle="Vehicle Loading"
        breadcrumbs={[{ label: 'Vehicle Management', href: '/admin/vehicle-entry' }]}
      />
      <VehicleLoadingList />
    </div>
  );
};

export default VehicleUnloadingPage;
