import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import VehicleExitList from '@/components/admin/vehicle-exit/VehicleExitList';

const VehicleExitPage = () => {
  return (
    <div className="flex flex-col gap-8 w-full max-w-[1600px] mx-auto">
      <PageBreadCrumb
        pageTitle="Vehicle Exit"
        breadcrumbs={[{ label: 'Vehicle Management', href: '/admin/vehicle-entry' }]}
      />
      <VehicleExitList />
    </div>
  );
};

export default VehicleExitPage;
