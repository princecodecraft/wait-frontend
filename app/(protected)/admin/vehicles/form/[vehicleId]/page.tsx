'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Spin } from 'antd';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import VehicleForm from '@/components/admin/vehicle/VehicleForm';
import { VehicleService } from '@/services/vehicles/vehicle.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';

const VehicleUpdateFormPage = () => {
  const { vehicleId } = useParams() as { vehicleId: string };
  const router = useRouter();
  const [vehicle, setVehicle] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!vehicleId) return;
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const v = await VehicleService.fetchById(vehicleId);
        if (mounted) setVehicle(v);
      } catch (err: any) {
        const apiErr = handleApiError(err, toasts, { router, redirectOnAuth: false });
        if (apiErr.status === 404) {
          toasts.error('Vehicle Not Found', `ID ${vehicleId} not found`);
          router.replace('/admin/vehicles');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [vehicleId, router]);

  return (
    <>
      <PageBreadCrumb
        pageTitle="Update Vehicle"
        breadcrumbs={[
          { label: 'Dashboard', href: '/admin' },
          { label: 'Vehicles', href: '/admin/vehicles' },
        ]}
      />
      <div className="w-full">
        {loading ? (
          <div className="flex justify-center py-14">
            <Spin size="large" />
          </div>
        ) : (
          <VehicleForm mode="update" vehicle={vehicle} vehicleId={vehicleId} />
        )}
      </div>
    </>
  );
};

export default VehicleUpdateFormPage;
