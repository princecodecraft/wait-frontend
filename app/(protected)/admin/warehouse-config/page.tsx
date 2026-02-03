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
        isTablePage
        pageTitle="Warehouse Config"
        breadcrumbs={[{ label: 'Admin', href: '/admin' }]}
      />
      <div className="w-full bg-gray-100 rounded-xl p-4">
        <WarehouseConfigList />
      </div>
    </>
  );
};

export default WarehouseConfigPage;
