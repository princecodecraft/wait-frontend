'use client';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import dynamic from 'next/dynamic';
const WarehouseList = dynamic(() => import('@/components/admin/warehouse/WarehouseList'), {
  ssr: false,
});

const WarehousePage = () => {
  return (
    <>
      <PageBreadCrumb
        isTablePage
        pageTitle="Warehouses"
        breadcrumbs={[{ label: 'Admin', href: '/admin' }]}
      />
      <div className="w-full bg-gray-100 rounded-xl p-4">
        <WarehouseList />
      </div>
    </>
  );
};

export default WarehousePage;
