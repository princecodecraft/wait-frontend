'use client';
import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';

const WarehouseConfigForm = dynamic(
  () => import('@/components/admin/warehouse-config/WarehouseConfigForm'),
  { ssr: false },
);

const WarehouseConfigEditPage = () => {
  const params = useParams();
  const id = params?.warehouseConfig as string; // User named folder [warehouseConfig]

  return <WarehouseConfigForm mode="update" id={id} />;
};

export default WarehouseConfigEditPage;
