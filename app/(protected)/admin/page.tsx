'use client';

import { PlayCircleOutlined } from '@ant-design/icons';
import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Legend,
  Tooltip,
} from 'chart.js';
import { DatePicker, Typography, Segmented } from 'antd';
import CameraWall from '@/components/admin/camera/CameraWall';
import { WarehouseService, Warehouse } from '@/services/warehouse/warehouse.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import {
  DashboardData,
  DashboardService,
  PeriodStats,
} from '@/services/dashboard/dashboard.service';

const { Title, Text } = Typography;

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Legend, Tooltip);

interface CameraData {
  id: number;
  warehouse: string;
  camera: string;
  thumbnail?: string;
  videoURL?: string;
}

const ValueTile = ({
  value,
  tone,
}: {
  value: string;
  tone: 'base' | 'muted' | 'soft-danger' | 'danger';
}) => {
  const toneClass =
    tone === 'danger'
      ? 'border-error-700 bg-error-700 text-[var(--color-app-text-inverse)] dark:bg-red-900 dark:border-red-800 dark:text-white'
      : tone === 'soft-danger'
        ? 'border-error-200 bg-error-50 text-[var(--color-app-secondary)] dark:bg-red-900/20 dark:border-red-900/30 dark:text-red-200'
        : tone === 'muted'
          ? 'border-app-default bg-[var(--color-app-surface-muted)] text-[var(--color-app-secondary)] dark:bg-gray-800/50 dark:border-gray-700 dark:text-gray-400'
          : 'border-app-default bg-[var(--color-app-surface-elevated)] text-[var(--color-app-secondary)] dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300';

  return (
    <div
      className={`flex aspect-square items-center justify-center rounded-xl border font-semibold ${toneClass}`}
    >
      {value}
    </div>
  );
};

const OperationalSnapshot = ({ rangeLabel, data }: { rangeLabel: string; data?: PeriodStats }) => (
  <section className="bg-app-surface dark:bg-gray-800/40 rounded-xl border border-app-default dark:border-gray-700/50 p-4 sm:p-5 shadow-sm space-y-5">
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-app-default pb-4 dark:border-gray-700/50">
      <h3 className="text-lg font-bold tracking-tight text-[var(--color-app-text-primary)] dark:text-gray-100 flex items-center gap-2">
        <span className="w-1.5 h-6 bg-[var(--color-app-primary)] rounded-full block"></span>
        Snapshot: {rangeLabel}
      </h3>
      <DatePicker
        placeholder={rangeLabel}
        aria-label={`${rangeLabel} operational snapshot range`}
        className="w-full sm:w-56 rounded-lg dark:bg-gray-900 dark:border-gray-700 dark:text-white"
      />
    </div>

    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Vehicles Block */}
      <div className="flex flex-col gap-3 rounded-lg bg-gray-50/50 p-4 border border-app-default dark:bg-gray-800/20 dark:border-gray-700/60">
        <h4 className="text-xs font-bold uppercase tracking-widest text-app-muted dark:text-gray-400">
          Vehicles
        </h4>
        <div className="grid grid-cols-2 gap-3 mt-auto">
          <div className="flex flex-col items-center justify-center rounded-lg bg-white p-3 shadow-sm border border-app-default/50 dark:bg-gray-800/50 dark:border-gray-700/50">
            <span className="text-[10px] font-bold uppercase text-app-muted dark:text-gray-400 mb-1">
              ↓ Entry
            </span>
            <span className="text-2xl font-black text-[var(--color-app-primary)] dark:text-white">
              {data?.vehicles.entry ?? 0}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center rounded-lg bg-white p-3 shadow-sm border border-app-default/50 dark:bg-gray-800/50 dark:border-gray-700/50">
            <span className="text-[10px] font-bold uppercase text-app-muted dark:text-gray-400 mb-1">
              ↑ Exit
            </span>
            <span className="text-2xl font-black text-[var(--color-app-primary)] dark:text-white">
              {data?.vehicles.exit ?? 0}
            </span>
          </div>
        </div>
      </div>

      {/* Grains Block */}
      <div className="flex flex-col gap-3 rounded-lg bg-gray-50/50 p-4 border border-app-default dark:bg-gray-800/20 dark:border-gray-700/60">
        <h4 className="text-xs font-bold uppercase tracking-widest text-app-muted dark:text-gray-400">
          Grains Movement
        </h4>
        <div className="grid grid-cols-2 gap-3 mt-auto">
          <div className="flex flex-col items-center justify-center rounded-lg bg-warning-50 p-3 shadow-sm border border-warning-100 dark:bg-orange-900/10 dark:border-orange-900/30">
            <span className="text-[10px] font-bold uppercase text-orange-600 dark:text-orange-400 mb-1">
              Unloading
            </span>
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-lg font-black text-orange-700 dark:text-orange-300">
                {data?.grains.unloading.metric_tons ?? 0} MT
              </span>
              <span className="text-xs font-semibold text-orange-600/70 dark:text-orange-400/80">
                {data?.grains.unloading.bags ?? 0} Bags
              </span>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center rounded-lg bg-success-50 p-3 shadow-sm border border-success-100 dark:bg-emerald-900/10 dark:border-emerald-900/30">
            <span className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400 mb-1">
              Loading
            </span>
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-lg font-black text-emerald-700 dark:text-emerald-300">
                {data?.grains.loading.metric_tons ?? 0} MT
              </span>
              <span className="text-xs font-semibold text-emerald-600/70 dark:text-emerald-400/80">
                {data?.grains.loading.bags ?? 0} Bags
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Efficiency Block */}
      <div className="flex flex-col gap-3 rounded-lg bg-gray-50/50 p-4 border border-app-default dark:bg-gray-800/20 dark:border-gray-700/60">
        <h4 className="text-xs font-bold uppercase tracking-widest text-app-muted dark:text-gray-400">
          Efficiency metrics
        </h4>
        <div className="grid grid-cols-2 gap-3 mt-auto">
          <div className="flex flex-col items-center justify-center rounded-lg bg-white p-3 shadow-sm border border-app-default/50 dark:bg-gray-800/50 dark:border-gray-700/50">
            <span className="text-[10px] font-bold uppercase text-center text-app-muted dark:text-gray-400 mb-1 leading-tight">
              Avg Turnaround
            </span>
            <span className="text-lg font-black text-[var(--color-app-text-primary)] dark:text-white">
              {data?.operational_efficiency.average_entry_exit_hours.toFixed(1) ?? 0}{' '}
              <span className="text-xs opacity-70 font-bold">Hrs</span>
            </span>
          </div>
          <div className="flex flex-col rounded-lg bg-white p-2 shadow-sm border border-app-default/50 dark:bg-gray-800/50 dark:border-gray-700/50 justify-center gap-1.5">
            <div className="flex justify-between items-center px-1">
              <span className="text-[10px] font-bold uppercase text-app-muted dark:text-gray-400">
                Load
              </span>
              <span className="text-xs font-bold text-[var(--color-app-text-primary)] dark:text-white">
                {data?.operational_efficiency.vehicles.loading_hours.toFixed(1) ?? 0}h
              </span>
            </div>
            <div className="h-px bg-app-default dark:bg-gray-700/50 w-full" />
            <div className="flex justify-between items-center px-1">
              <span className="text-[10px] font-bold uppercase text-app-muted dark:text-gray-400">
                Unload
              </span>
              <span className="text-xs font-bold text-[var(--color-app-text-primary)] dark:text-white">
                {data?.operational_efficiency.vehicles.unloading_hours.toFixed(1) ?? 0}h
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default function AdminPage() {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstanceRef = useRef<Chart<'bar'> | null>(null);

  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [cameras, setCameras] = useState<CameraData[]>([]);
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<number | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [operationalTab, setOperationalTab] = useState<string>('Today');

  const fetchDashboard = useCallback(async () => {
    try {
      const data = await DashboardService.fetchDashboardData();
      setDashboardData(data);
    } catch (e) {
      handleApiError(e, toasts);
    }
  }, []);

  const fetchWarehouses = useCallback(async () => {
    try {
      const res = await WarehouseService.fetchList({ limit: 100 });
      const data = res.data || [];
      setWarehouses(data);
      // Default to "All Warehouses" (0)
      setSelectedWarehouseId(0);
    } catch (e) {
      handleApiError(e, toasts);
    }
  }, []);

  // Remove fetchDevices since we get this from dashboard data now
  useEffect(() => {
    if (!dashboardData) return;

    let devices = dashboardData.device_streams || [];

    if (selectedWarehouseId && selectedWarehouseId !== 0) {
      // Find the warehouse name to filter by
      const selectedWh = warehouses.find(w => w.id === selectedWarehouseId);
      if (selectedWh) {
        devices = devices.filter(d => d.warehouseName === selectedWh.warehouseName);
      }
    }

    const mapped = devices.map(d => ({
      id: d.id,
      warehouse: d.warehouseName || 'Unknown',
      camera: d.deviceName,
      videoURL: d.streamingUrl || d.configStreaming?.hls_url || '',
    }));
    setCameras(mapped);
  }, [dashboardData, selectedWarehouseId, warehouses]);

  useEffect(() => {
    fetchWarehouses();
    fetchDashboard();
  }, [fetchWarehouses, fetchDashboard]);

  useEffect(() => {
    const ctx = chartRef.current?.getContext('2d');
    if (!ctx) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
      chartInstanceRef.current = null;
    }

    const computedStyles = getComputedStyle(document.documentElement);
    const getTokenColor = (primaryToken: string, fallbackToken: string) =>
      computedStyles.getPropertyValue(primaryToken).trim() ||
      computedStyles.getPropertyValue(fallbackToken).trim();

    const brandPrimary = getTokenColor('--color-app-primary', '--color-app-secondary');
    const brandAccent = getTokenColor('--color-app-accent', '--color-app-status-info');
    const textSubtle = getTokenColor('--color-app-text-subtle', '--color-app-text-muted');
    const borderDefault = getTokenColor('--color-app-border-default', '--color-app-border-strong');

    const chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: dashboardData?.ict_devices.map(d => d.device_type) || [
          'Servers',
          'Storage',
          'NVR',
          'ANPR',
          'Bullet Camera',
          'Dome Camera',
          'PTZ',
        ],
        datasets: [
          {
            label: 'No of devices',
            data: dashboardData?.ict_devices.map(d => d.total_devices) || [8, 8, 8, 38, 62, 40, 42],
            backgroundColor: brandPrimary,
            borderRadius: 6,
          },
          {
            label: 'Working',
            data: dashboardData?.ict_devices.map(d => d.working_devices) || [
              8, 8, 8, 38, 25, 35, 33,
            ],
            backgroundColor: brandAccent,
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              color: textSubtle,
              boxWidth: 18,
              boxHeight: 10,
              borderRadius: 4,
            },
          },
          tooltip: { enabled: true },
        },
        scales: {
          y: {
            type: 'linear',
            beginAtZero: true,
            max: 70,
            ticks: { stepSize: 10, color: textSubtle },
            grid: { color: borderDefault },
          },
          x: { type: 'category', ticks: { color: textSubtle }, grid: { display: false } },
        },
      },
    });
    chartInstanceRef.current = chart;

    return () => {
      chartInstanceRef.current?.destroy();
      chartInstanceRef.current = null;
    };
  }, [dashboardData]);

  return (
    <div className="w-full space-y-5 dark:bg-gray-900 text-[var(--color-app-text-primary)] sm:space-y-6">
      <section className="rounded-2xl border dark:bg-gray-800 dark:border-gray-800 border-app-default bg-app-surface px-4 py-4 shadow-theme-xs sm:px-5 sm:py-5">
        <div className="space-y-4 sm:space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[var(--color-app-primary)] mb-1">
                <PlayCircleOutlined className="text-xl" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">
                  Live Monitoring
                </span>
              </div>
              <h1 className="text-2xl font-bold dark:text-white tracking-tight sm:text-4xl text-[var(--color-app-text-primary)]">
                Surveillance Command Center
              </h1>
              <p className="text-sm font-medium text-app-muted">
                Real-time intelligence and visual monitoring
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="space-y-4 sm:space-y-5">
        <div className="grid w-full grid-cols-1 gap-5 xl:grid-cols-2 xl:items-stretch">
          <div className="flex flex-col rounded-2xl border border-app-default bg-app-surface p-4 shadow-theme-xs sm:p-5 dark:bg-gray-800 dark:border-gray-800">
            <div className="mb-4 space-y-1">
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl dark:text-white">
                Warehouse Capacity
              </h2>
              <p className="text-theme-xs text-app-muted dark:text-gray-400">
                Planned vs current capacity snapshot
              </p>
            </div>

            <div className="rounded-xl border border-app-default bg-app-elevated px-4 py-2.5 text-center dark:bg-gray-900 dark:border-gray-700">
              <p className="text-base font-semibold text-[var(--color-app-secondary)] sm:text-lg dark:text-gray-300">
                No. of Warehouses: {dashboardData?.warehouse_capacity.total_warehouses ?? 0}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-app-default bg-app-surface p-4 shadow-theme-xs dark:bg-gray-900 dark:border-gray-700">
                <h5 className="font-semibold tracking-tight text-[var(--color-app-text-primary)] dark:text-white">
                  Planned Capacity
                </h5>
                <div className="my-4 grid grid-cols-2 gap-3 sm:gap-4">
                  <ValueTile
                    value={`${dashboardData?.warehouse_capacity.planned_capacity.metric_tons ?? 0} (MT)`}
                    tone="base"
                  />
                  <ValueTile
                    value={`${dashboardData?.warehouse_capacity.planned_capacity.bags ?? 0} Bags`}
                    tone="muted"
                  />
                </div>
                <h5 className="font-semibold tracking-tight text-[var(--color-app-text-primary)] dark:text-white">
                  As per State ERP
                </h5>
                <div className="my-4 grid grid-cols-2 gap-3 sm:gap-4">
                  <ValueTile
                    value={`${dashboardData?.warehouse_capacity.state_erp.planned.metric_tons ?? 0} (MT)`}
                    tone="base"
                  />
                  <ValueTile
                    value={`${dashboardData?.warehouse_capacity.state_erp.planned.bags ?? 0} Bags`}
                    tone="muted"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-app-default bg-app-surface p-4 shadow-theme-xs dark:bg-gray-900 dark:border-gray-700">
                <h5 className="font-semibold tracking-tight text-[var(--color-app-text-primary)] dark:text-white">
                  Current Status
                </h5>
                <div className="my-4 grid grid-cols-2 gap-3 sm:gap-4">
                  <ValueTile
                    value={`${dashboardData?.warehouse_capacity.current_status.metric_tons ?? 0} (MT)`}
                    tone="soft-danger"
                  />
                  <ValueTile
                    value={`${dashboardData?.warehouse_capacity.current_status.bags ?? 0} Bags`}
                    tone="danger"
                  />
                </div>
                <h5 className="font-semibold tracking-tight text-[var(--color-app-text-primary)] dark:text-white">
                  As per State ERP
                </h5>
                <div className="my-4 grid grid-cols-2 gap-3 sm:gap-4">
                  <ValueTile
                    value={`${dashboardData?.warehouse_capacity.state_erp.current.metric_tons ?? 0} (MT)`}
                    tone="base"
                  />
                  <ValueTile
                    value={`${dashboardData?.warehouse_capacity.state_erp.current.bags ?? 0} Bags`}
                    tone="muted"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col rounded-2xl border border-app-default bg-app-surface p-4 shadow-theme-xs sm:p-5 dark:bg-gray-800 dark:border-gray-800">
            <div className="mb-4 space-y-1">
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl dark:text-white">
                ICT Devices
              </h2>
              <p className="text-theme-xs text-app-muted dark:text-gray-400">
                Total connected devices vs currently working devices
              </p>
            </div>
            <div className="relative mt-4 min-h-[300px] w-full flex-1 rounded-xl border border-app-default bg-app-elevated p-3 sm:min-h-[340px] sm:p-4 lg:min-h-[380px] dark:bg-gray-900 dark:border-gray-700">
              <canvas
                ref={chartRef}
                role="img"
                aria-label="Bar chart comparing connected and working ICT devices by category"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-app-default bg-app-surface shadow-theme-xs dark:bg-gray-800 dark:border-gray-800">
          <div className="border-b border-app-default p-4 sm:p-5 dark:border-gray-700">
            <h2 className="text-lg font-semibold tracking-tight sm:text-xl dark:text-white">
              Vehicle Entry Exit and Operational Efficiency
            </h2>
          </div>
          <div className="p-4 sm:p-5 space-y-6">
            <div className="flex items-center justify-between mb-4">
              <Segmented
                options={['Today', 'Last Week', 'Last Month']}
                value={operationalTab}
                onChange={value => setOperationalTab(value.toString())}
                className="dark:bg-gray-900 dark:text-gray-300"
              />
            </div>
            <div className="space-y-4">
              {operationalTab === 'Today' && (
                <OperationalSnapshot rangeLabel="Today" data={dashboardData?.today} />
              )}
              {operationalTab === 'Last Week' && (
                <OperationalSnapshot rangeLabel="Last Week" data={dashboardData?.last_week} />
              )}
              {operationalTab === 'Last Month' && (
                <OperationalSnapshot rangeLabel="Last Month" data={dashboardData?.last_month} />
              )}
            </div>
          </div>
        </div>

        <div className="relative">
          <CameraWall
            cameras={cameras}
            warehouses={warehouses}
            selectedWarehouseId={selectedWarehouseId}
            onWarehouseChange={id => setSelectedWarehouseId(id)}
          />
        </div>
      </div>
    </div>
  );
}
