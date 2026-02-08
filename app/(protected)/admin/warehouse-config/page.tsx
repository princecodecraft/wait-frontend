'use client';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import dynamic from 'next/dynamic';

const WarehouseConfigList = dynamic(
  () => import('@/components/admin/warehouse-config/WarehouseConfigList'),
  {
    ssr: false,
  },
);

const WarehouseConfigPage = () => {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Warehouse Config"
        pageDescription="Review and manage warehouse database connection configurations."
        breadcrumbs={[{ label: 'Admin', href: '/admin' }]}
      />
      <WarehouseConfigList />
    </>
  );
};

export default WarehouseConfigPage;
