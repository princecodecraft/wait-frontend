'use client';
import dynamic from 'next/dynamic';

const WarehouseConfigForm = dynamic(
  () => import('@/components/admin/warehouse-config/WarehouseConfigForm'),
  { ssr: false },
);

const WarehouseConfigCreatePage = () => {
  return <WarehouseConfigForm mode="create" />;
};

export default WarehouseConfigCreatePage;
