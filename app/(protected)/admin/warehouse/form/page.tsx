import WarehouseForm from '@/components/admin/warehouse/WarehouseForm';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';

const WarehouseAddFormPage = () => {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Add Warehouse"
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Warehouses', href: '/admin/warehouse' },
        ]}
      />
      <div className="w-full bg-gray-100 rounded-xl p-4">
        <WarehouseForm mode="create" />
      </div>
    </>
  );
};

export default WarehouseAddFormPage;
