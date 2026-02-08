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
        pageTitle="Warehouses"
        pageDescription="View, search, and manage warehouse records."
        breadcrumbs={[{ label: 'Admin', href: '/admin' }]}
      />
      <WarehouseList />
    </>
  );
};

export default WarehousePage;
