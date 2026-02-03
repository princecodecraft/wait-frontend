'use client';
import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';

const WarehouseConfigForm = dynamic(
  () => import('@/components/admin/warehouse-config/WarehouseConfigForm'),
  { ssr: false },
);

const WarehouseConfigViewPage = () => {
  const params = useParams();
  const id = params?.id as string;

  return <WarehouseConfigForm mode="view" id={id} />;
};

export default WarehouseConfigViewPage;
