'use client';

import { useCallback, useEffect, useState } from 'react';
import { Spin } from 'antd';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import CameraWall from '@/components/admin/camera/CameraWall';
import { WarehouseService, Warehouse } from '@/services/warehouse/warehouse.service';
import { CameraDeviceService } from '@/services/cameras/camera.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';

interface CameraData {
  id: number;
  warehouse: string;
  camera: string;
  thumbnail?: string;
  videoURL?: string;
}

export default function LiveStreamingPage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [cameras, setCameras] = useState<CameraData[]>([]);
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<number | null>(0);
  const [loading, setLoading] = useState(false);
  const [camerasLoading, setCamerasLoading] = useState(false);

  const fetchWarehouses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await WarehouseService.fetchList({ limit: 100 });
      const data = res.data || [];
      setWarehouses(data);
    } catch (e) {
      handleApiError(e, toasts);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchDevices = useCallback(async (warehouseId: number | null) => {
    setCamerasLoading(true);
    try {
      let devices: any[] = [];
      let sourceName = 'System';

      if (warehouseId && warehouseId !== 0) {
        const res = await WarehouseService.fetchWarehouseDevices(warehouseId);
        devices = res?.devices || [];
        sourceName = res?.warehouseName || 'Warehouse';
      } else {
        const res = await CameraDeviceService.fetchList({ limit: 100 });
        devices = res.data || [];
        sourceName = 'All Warehouses';
      }

      const mapped = devices.map((d: any) => ({
        id: d.id,
        warehouse: d.warehouse?.warehouseName || sourceName,
        camera: d.deviceName,
        videoURL: d.configStreaming?.hls_url || '',
      }));
      setCameras(mapped);
    } catch (e) {
      handleApiError(e, toasts);
      setCameras([]);
    } finally {
      setCamerasLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWarehouses();
  }, [fetchWarehouses]);

  useEffect(() => {
    fetchDevices(selectedWarehouseId);
  }, [selectedWarehouseId, fetchDevices]);

  return (
    <div className="w-full space-y-6">
      <PageBreadCrumb
        pageTitle="Live Streaming"
        pageDescription="Monitor real-time warehouse feeds and surveillance command center."
        breadcrumbs={[{ label: 'Admin', href: '/admin' }]}
      />

      <div className="relative">

        <div className="relative">
          <CameraWall
            cameras={cameras}
            warehouses={warehouses}
            selectedWarehouseId={selectedWarehouseId}
            onWarehouseChange={(id) => setSelectedWarehouseId(id)}
            hideHeader={true}
          />
        </div>
      </div>
    </div>
  );
}
