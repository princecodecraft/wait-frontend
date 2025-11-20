'use client';
import '@ant-design/v5-patch-for-react-19';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Spin } from 'antd';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import WarehouseForm from '@/components/admin/warehouse/WarehouseForm';
import { WarehouseService, Warehouse } from '@/services/warehouse/warehouse.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';

const WarehouseUpdateFormPage = () => {
  const { warehouseId } = useParams() as { warehouseId: string };
  const router = useRouter();
  const [warehouse, setWarehouse] = useState<Warehouse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!warehouseId) return;
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const w: any = await WarehouseService.fetchById(warehouseId);
        const mapped: any = {
          ...w,
          stateId: w.state?.id ?? w.stateId ?? null,
          districtId: w.district?.id ?? w.districtId ?? null,
          commissionaryId: w.commissionary?.id ?? w.commissionaryId ?? null,
          inchargeUserId: w.incharges?.id ?? w.inchargeUserId ?? null,
        };
        console.log('Fetched warehouse:', mapped);
        if (mounted) setWarehouse(mapped);
      } catch (err: any) {
        const apiErr = handleApiError(err, toasts, { router, redirectOnAuth: false });
        if (apiErr.status === 404) {
          toasts.error('Warehouse Not Found', `ID ${warehouseId} not found`);
          router.replace('/admin/warehouse');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [warehouseId, router]);

  return (
    <>
      <PageBreadCrumb
        pageTitle={`Update Warehouse ${warehouse?.warehouseName || warehouseId}`}
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Warehouses', href: '/admin/warehouse' },
        ]}
      />
      <div className="w-full bg-gray-100 rounded-xl p-4">
        {!loading && warehouse && <WarehouseForm mode="update" warehouse={warehouse} />}
        {!loading && !warehouse && <Spin tip="Redirecting..." fullscreen={true} />}
      </div>
    </>
  );
};

export default WarehouseUpdateFormPage;
