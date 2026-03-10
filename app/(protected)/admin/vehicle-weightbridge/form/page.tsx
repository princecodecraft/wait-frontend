import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import WeighbridgeForm from '@/components/admin/weighbridge/WeighbridgeForm';

const WeighbridgeAddPage = () => {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Add Weighbridge Record"
        pageDescription="Record Gross and Tare weights for a vehicle entry."
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Weighbridge', href: '/admin/vehicle-weightbridge' },
          { label: 'Add Record', href: '#' },
        ]}
      />
      <WeighbridgeForm />
    </>
  );
};

export default WeighbridgeAddPage;
