import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import WeighbridgeList from '@/components/admin/weighbridge/WeighbridgeList';

const VehicleWeightbridgeListPage = () => {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Weighbridge Management"
        pageDescription="Monitor and manage weighbridge records (Gross/Tare/Net weights)."
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Vehicle Management', href: '#' },
          { label: 'Weighbridge', href: '/admin/vehicle-weightbridge' },
        ]}
      />
      <WeighbridgeList />
    </>
  );
};

export default VehicleWeightbridgeListPage;
