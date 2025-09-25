import WarehouseForm from '@/components/admin/warehouse/WarehouseForm';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';

const WarehouseUpdateFormPage = async ({ params }: { params: { warehouseId: string } }) => {
  const { warehouseId } = params;
  return (
    <>
      <PageBreadCrumb
        pageTitle={'Update Warehouse ' + warehouseId}
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Warehouses', href: '/admin/warehouse' },
        ]}
      />
      <div className="w-full bg-gray-100 rounded-xl p-4">
        <WarehouseForm mode="update" warehouse={warehouseId} />
      </div>
    </>
  );
};

export default WarehouseUpdateFormPage;
