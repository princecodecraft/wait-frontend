'use client';

import {
  WarningOutlined,
  CloseOutlined,
  LinkOutlined,
  PlayCircleOutlined,
} from '@ant-design/icons';
import { Formik, Form } from 'formik';
import SelectInput from '@/components/common/form/SelectInput';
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
import { DatePicker, Spin, Table, Tag, Typography, Button, Modal, Drawer, Timeline } from 'antd';
import {
  Clock,
  History,
  PlayCircle,
  TrendingUp,
  Truck,
  Scale,
  BaggageClaim,
  AlertCircle,
  ArrowLeftRight,
} from 'lucide-react';
import CameraWall from '@/components/admin/camera/CameraWall';
import { WarehouseService, Warehouse } from '@/services/warehouse/warehouse.service';
import { CameraDeviceService } from '@/services/cameras/camera.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';

const { Title, Text } = Typography;

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Legend, Tooltip);

interface CameraData {
  id: number;
  warehouse: string;
  camera: string;
  thumbnail?: string;
  videoURL?: string;
}

interface AlertItem {
  location: string;
  type: string;
  message: string;
  dateTime: string;
  accountablePerson: string;
  action: string;
  priority: 'high' | 'medium' | 'normal' | 'low';
}

const alertRows: AlertItem[] = [
  {
    location: 'Warehouse 1',
    type: 'Fire Alert',
    message: 'Camera 1 has observed fire in the premise.',
    dateTime: '22 June | 11:00 PM',
    accountablePerson: 'ABC Kumar',
    action: 'Raised',
    priority: 'high',
  },
  {
    location: 'Warehouse 2',
    type: 'Vehicle Entry',
    message: 'ANPR 1 has observed entry of vehicle No. abc123',
    dateTime: '22 June | 09:00 AM',
    accountablePerson: 'XYZ Kumar',
    action: 'Informed',
    priority: 'medium',
  },
  {
    location: 'Warehouse 4',
    type: 'Device Failure',
    message: 'No response from Camera No 1 since 2hr. Installed at Gate no 1',
    dateTime: '22 June | 11:00 PM',
    accountablePerson: 'ABC Kumar',
    action: 'Escalated',
    priority: 'normal',
  },
  {
    location: 'Warehouse 6',
    type: 'Human Entry',
    message: 'Gate camera has observed a human entry from the side gate.',
    dateTime: '22 June | 11:00 PM',
    accountablePerson: 'ABC Kumar',
    action: 'Escalated',
    priority: 'low',
  },
];

const operationRanges = ['Today', 'Last one week', 'Last one month'];

const getPriorityRowTone = (priority: AlertItem['priority']) => {
  switch (priority) {
    case 'high':
      return 'bg-error-100 dark:bg-red-900/20 dark:border-red-900/30';
    case 'medium':
      return 'bg-error-50 dark:bg-red-900/10 dark:border-red-900/20';
    case 'low':
      return 'bg-warning-100 dark:bg-amber-900/20 dark:border-amber-900/30';
    default:
      return 'bg-app-surface dark:bg-gray-800 dark:border-gray-700';
  }
};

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

const OperationalSnapshot = ({ rangeLabel }: { rangeLabel: string }) => (
  <section className="border-b border-app-default p-4 last:border-b-0 sm:p-5 dark:border-gray-700">
    <div className="mb-2">
      <DatePicker
        placeholder={rangeLabel}
        aria-label={`${rangeLabel} operational snapshot range`}
        className="w-full rounded-lg sm:w-56 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
      />
    </div>

    <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
      <div className="flex min-w-0 h-full flex-col rounded-xl border border-app-default bg-app-elevated p-4 dark:bg-gray-900 dark:border-gray-700">
        <h4 className="mb-3 text-center text-theme-xs font-semibold uppercase tracking-[0.14em] text-app-muted dark:text-gray-400">
          Vehicles
        </h4>
        <div className="mt-auto grid grid-cols-2 items-stretch gap-3 text-sm">
          <div className="flex min-h-[120px] h-full flex-col items-center justify-center rounded-lg border border-app-default bg-app-surface px-3 py-2 text-center dark:bg-gray-800 dark:border-gray-600">
            <div className="mb-2 flex items-center justify-center gap-1">
              <span className="text-theme-xs leading-none text-app-muted dark:text-gray-400">
                ↓
              </span>
              <span className="text-theme-xs font-semibold text-app-muted dark:text-gray-400">
                Entry
              </span>
            </div>
            <span className="text-xl font-bold text-[var(--color-app-text-primary)] dark:text-white">
              2
            </span>
          </div>
          <div className="flex min-h-[120px] h-full flex-col items-center justify-center rounded-lg border border-app-default bg-app-surface px-3 py-2 text-center dark:bg-gray-800 dark:border-gray-600">
            <div className="mb-2 flex items-center justify-center gap-1">
              <span className="text-theme-xs leading-none text-app-muted dark:text-gray-400">
                ↑
              </span>
              <span className="text-theme-xs font-semibold text-app-muted dark:text-gray-400">
                Exit
              </span>
            </div>
            <span className="text-xl font-bold text-[var(--color-app-text-primary)] dark:text-white">
              1
            </span>
          </div>
        </div>
      </div>

      <div className="flex h-full flex-col rounded-xl border border-app-default bg-app-elevated p-4 dark:bg-gray-900 dark:border-gray-700">
        <h5 className="mb-3 text-center text-theme-xs font-semibold uppercase tracking-[0.14em] text-app-muted dark:text-gray-400">
          Grains
        </h5>
        <div className="mt-auto grid grid-cols-2 items-stretch gap-3">
          <div className="flex min-h-[120px] w-full flex-col items-center justify-center rounded-lg border border-warning-200 bg-warning-100 p-3 text-center dark:bg-amber-900/20 dark:border-amber-900/30">
            <span className="block text-theme-xs font-semibold text-[var(--color-app-secondary)] dark:text-amber-200">
              Unloading
            </span>
            <span className="block text-sm font-bold text-[var(--color-app-secondary)] dark:text-amber-100">
              50MT | 1000 Bora
            </span>
          </div>
          <div className="flex min-h-[120px] w-full flex-col items-center justify-center rounded-lg border border-success-200 bg-success-100 p-3 text-center dark:bg-green-900/20 dark:border-green-900/30">
            <span className="block text-theme-xs font-semibold text-[var(--color-app-secondary)] dark:text-green-200">
              Loading
            </span>
            <span className="block text-sm font-bold text-[var(--color-app-secondary)] dark:text-green-100">
              50 MT | 1000 Bora
            </span>
          </div>
        </div>
      </div>

      <div className="flex h-full flex-col rounded-xl border border-app-default bg-app-elevated p-4 dark:bg-gray-900 dark:border-gray-700">
        <h5 className="mb-3 text-center text-theme-xs font-semibold uppercase tracking-[0.14em] text-app-muted dark:text-gray-400">
          Operational Efficiency
        </h5>
        <div className="mt-auto grid grid-cols-2 items-stretch gap-3">
          <div className="flex min-h-[120px] items-center justify-center rounded-lg border border-app-default bg-app-surface p-3 text-center dark:bg-gray-800 dark:border-gray-600">
            <div className="flex flex-col items-center justify-center">
              <h6 className="text-theme-xs font-semibold text-app-muted dark:text-gray-400">
                Average Entry/Exit
              </h6>
              <span className="text-lg font-bold text-[var(--color-app-text-primary)] dark:text-white">
                2.5 Hrs
              </span>
            </div>
          </div>
          <div className="relative flex min-h-[120px] items-center justify-center rounded-lg border border-app-default bg-app-surface p-3 dark:bg-gray-800 dark:border-gray-600">
            <h6 className="absolute left-1/2 top-3 -translate-x-1/2 text-theme-xs font-semibold text-app-muted dark:text-gray-400">
              Vehicles
            </h6>
            <div className="flex items-center justify-center gap-8">
              <div className="flex flex-col items-center">
                <span className="mb-1 text-theme-xs font-semibold text-app-muted dark:text-gray-400">
                  Loading
                </span>
                <span className="text-sm font-bold text-[var(--color-app-text-primary)] dark:text-white">
                  1.5 Hrs
                </span>
              </div>
              <div className="flex flex-col items-center">
                <span className="mb-1 text-theme-xs font-semibold text-app-muted dark:text-gray-400">
                  Unloading
                </span>
                <span className="text-sm font-bold text-[var(--color-app-text-primary)] dark:text-white">
                  2 Hrs
                </span>
              </div>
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
  const [loading, setLoading] = useState(false);
  const [camerasLoading, setCamerasLoading] = useState(false);

  // Vehicle History State
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [currentVideoTimestamp, setCurrentVideoTimestamp] = useState('');

  const fetchWarehouses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await WarehouseService.fetchList({ limit: 100 });
      const data = res.data || [];
      setWarehouses(data);
      // Default to "All Warehouses" (0)
      setSelectedWarehouseId(0);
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

  // Vehicle History Data Source
  const dataSource = useMemo(
    () => [
      {
        key: '1',
        purpose: 'Loading',
        status: 'In Progress',
        entryTime: '10:30 AM',
        exitTime: '--:--',
        expectedQty: '500 Bags',
        actualQty: '120 Bags',
        vehicleNo: 'WB 23 A 1234',
      },
      {
        key: '2',
        purpose: 'Unloading',
        status: 'Completed',
        entryTime: '09:15 AM',
        exitTime: '11:45 AM',
        expectedQty: '15 MT',
        actualQty: '14.8 MT',
        vehicleNo: 'BR 01 B 5678',
      },
      {
        key: '3',
        purpose: 'Loading',
        status: 'Pending Weighment',
        entryTime: '11:00 AM',
        exitTime: '--:--',
        expectedQty: '200 Boxes',
        actualQty: '0 Boxes',
        vehicleNo: 'JH 05 C 9012',
      },
      {
        key: '4',
        purpose: 'Unloading',
        status: 'Completed',
        entryTime: '08:30 AM',
        exitTime: '10:00 AM',
        expectedQty: '1000 Kg',
        actualQty: '1000 Kg',
        vehicleNo: 'UP 32 D 3456',
      },
      {
        key: '5',
        purpose: 'Loading',
        status: 'Gate Out',
        entryTime: '07:45 AM',
        exitTime: '09:30 AM',
        expectedQty: '50 MT',
        actualQty: '5.1 MT',
        vehicleNo: 'DL 10 E 7890',
      },
    ],
    [],
  );

  const columns = useMemo(
    () => [
      {
        title: 'Purpose',
        dataIndex: 'purpose',
        key: 'purpose',
        render: (purpose: string) => (
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider border shadow-sm ${
              purpose === 'Loading'
                ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-800'
                : 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/40 dark:text-purple-300 dark:border-purple-800'
            }`}
          >
            {purpose}
          </span>
        ),
      },
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (status: string) => {
          let styles =
            'text-gray-600 bg-gray-50 border-gray-200 dark:text-gray-400 dark:bg-gray-800 dark:border-gray-700';
          if (status === 'Completed' || status === 'Gate Out')
            styles =
              'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-900/30 dark:border-emerald-800';
          if (status === 'In Progress')
            styles =
              'text-sky-700 bg-sky-50 border-sky-200 dark:text-sky-400 dark:bg-sky-900/30 dark:border-sky-800';
          if (status === 'Pending Weighment')
            styles =
              'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-400 dark:bg-amber-900/30 dark:border-amber-800';

          return (
            <span
              className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${styles}`}
            >
              {status}
            </span>
          );
        },
      },
      {
        title: 'Entry Time',
        dataIndex: 'entryTime',
        key: 'entryTime',
        render: (text: string) => (
          <div className="flex items-center gap-2 font-medium text-gray-500 dark:text-gray-400">
            <Clock className="h-4 w-4 text-[var(--color-app-primary)]" />
            <span>{text}</span>
          </div>
        ),
      },
      {
        title: 'Exit Time',
        dataIndex: 'exitTime',
        key: 'exitTime',
        render: (text: string) => (
          <span
            className={`font-medium ${text === '--:--' ? 'text-app-muted italic opacity-50' : 'text-gray-500 dark:text-gray-400'}`}
          >
            {text}
          </span>
        ),
      },
      {
        title: 'Expected Qty',
        dataIndex: 'expectedQty',
        key: 'expectedQty',
        render: (text: string) => (
          <span className="text-sm font-semibold text-gray-600 dark:text-gray-300 tracking-tight">
            {text}
          </span>
        ),
      },
      {
        title: 'Actual Qty',
        dataIndex: 'actualQty',
        key: 'actualQty',
        render: (text: string) => (
          <span className="text-base font-black text-[var(--color-app-primary)] dark:text-white tabular-nums">
            {text}
          </span>
        ),
      },
    ],
    [],
  );

  useEffect(() => {
    fetchWarehouses();
  }, [fetchWarehouses]);

  useEffect(() => {
    fetchDevices(selectedWarehouseId);
  }, [selectedWarehouseId, fetchDevices]);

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
        labels: ['Servers', 'Storage', 'NVR', 'ANPR', 'Bullet Camera', 'Dome Camera', 'PTZ'],
        datasets: [
          {
            label: 'No of devices',
            data: [8, 8, 8, 38, 62, 40, 42],
            backgroundColor: brandPrimary,
            borderRadius: 6,
          },
          {
            label: 'Working',
            data: [8, 8, 8, 38, 25, 35, 33],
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
  }, []);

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

          {/* <div className="flex flex-col gap-3 rounded-xl border border-error-200 bg-error-50 px-4 py-3 sm:flex-row sm:justify-between items-center dark:bg-red-900/10 dark:border-red-900/30">
            <p className="text-sm leading-relaxed text-[var(--color-app-text-primary)] dark:text-red-200">
              <WarningOutlined className="mr-2 text-base text-app-danger" />
              <span className="font-semibold">Warning 1 -</span>{' '}
              <span>(Fire alert) - Camera 1 has observed fire in the premises.</span>{' '}
              <span className="text-app-danger dark:text-red-400">
                Immediate attention required!
              </span>
            </p>
            <button
              type="button"
              className="self-end rounded-lg p-1 text-app-muted transition-colors hover:bg-app-surface hover:text-[var(--color-app-text-primary)] sm:self-start dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800"
              aria-label="Dismiss warning"
            >
              <CloseOutlined className="text-base" />
            </button>
          </div> */}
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
                No. of Warehouses: 5
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-app-default bg-app-surface p-4 shadow-theme-xs dark:bg-gray-900 dark:border-gray-700">
                <h5 className="font-semibold tracking-tight text-[var(--color-app-text-primary)] dark:text-white">
                  Planned Capacity
                </h5>
                <div className="my-4 grid grid-cols-2 gap-3 sm:gap-4">
                  <ValueTile value="6L (MT)" tone="base" />
                  <ValueTile value="1,20L Bags" tone="muted" />
                </div>
                <h5 className="font-semibold tracking-tight text-[var(--color-app-text-primary)] dark:text-white">
                  As per State ERP
                </h5>
                <div className="my-4 grid grid-cols-2 gap-3 sm:gap-4">
                  <ValueTile value="6L (MT)" tone="base" />
                  <ValueTile value="1,20L Bags" tone="muted" />
                </div>
              </div>

              <div className="rounded-xl border border-app-default bg-app-surface p-4 shadow-theme-xs dark:bg-gray-900 dark:border-gray-700">
                <h5 className="font-semibold tracking-tight text-[var(--color-app-text-primary)] dark:text-white">
                  Current Status
                </h5>
                <div className="my-4 grid grid-cols-2 gap-3 sm:gap-4">
                  <ValueTile value="4.5L (MT)" tone="soft-danger" />
                  <ValueTile value="90K Bags" tone="danger" />
                </div>
                <h5 className="font-semibold tracking-tight text-[var(--color-app-text-primary)] dark:text-white">
                  As per State ERP
                </h5>
                <div className="my-4 grid grid-cols-2 gap-3 sm:gap-4">
                  <ValueTile value="5L (MT)" tone="base" />
                  <ValueTile value="1L Bags" tone="muted" />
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
            <div className="space-y-4">
              {operationRanges.map(range => (
                <OperationalSnapshot key={range} rangeLabel={range} />
              ))}
            </div>

            <div className="pt-8 border-t border-app-default dark:border-gray-700">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 p-2.5 text-white shadow-lg shadow-orange-200 dark:shadow-none">
                    <History className="h-6 w-6" />
                  </div>
                  <div className="space-y-0.5">
                    <h2 className="text-xl font-bold tracking-tight sm:text-2xl dark:text-white">
                      Recent Vehicle History
                    </h2>
                    <p className="text-sm font-medium text-app-muted dark:text-gray-400">
                      Live tracking of latest logistics movements
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button className="rounded-xl border-app-default font-semibold hover:border-[var(--color-app-primary)] hover:text-[var(--color-app-primary)] dark:bg-gray-800 dark:border-gray-700 dark:text-white">
                    Export Log
                  </Button>
                  <Button
                    type="primary"
                    className="rounded-xl font-bold shadow-md shadow-blue-200 dark:shadow-none bg-[var(--color-app-primary)]"
                  >
                    View Full Inventory
                  </Button>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-app-default bg-app-elevated/30 p-1 dark:bg-gray-900/50 dark:border-gray-800">
                <Table
                  dataSource={dataSource}
                  columns={columns}
                  pagination={{ pageSize: 5 }}
                  size="middle"
                  scroll={{ x: 900 }}
                  onRow={record => ({
                    onClick: () => {
                      setSelectedRecord(record);
                      setHistoryDrawerOpen(true);
                    },
                  })}
                  rowClassName="cursor-pointer transition-all duration-200 hover:bg-app-surface dark:hover:bg-gray-800/80 group"
                  className="modern-dashboard-table"
                />
              </div>
            </div>
          </div>
        </div>

        {/* <div className="w-full rounded-2xl border border-app-default bg-app-surface p-4 shadow-theme-xs sm:p-5 dark:bg-gray-800 dark:border-gray-800">
          <div className="mb-4 flex flex-col gap-3 border-b border-app-default pb-4 lg:flex-row lg:items-center lg:justify-between dark:border-gray-700">
            <div className="space-y-0.5">
              <h2 className="text-lg font-semibold text-[var(--color-app-text-primary)] sm:text-xl dark:text-white">
                Recent Alerts (2)
              </h2>
              <p className="text-theme-xs text-app-muted dark:text-gray-400">
                Latest critical and operational notifications
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-theme-xs font-medium text-app-muted dark:text-gray-400">
                Priority
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-app-default bg-app-elevated px-2.5 py-1 text-theme-xs text-app-muted dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300">
                <span className="h-2 w-2 rounded-full bg-error-100" />
                High
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-app-default bg-app-elevated px-2.5 py-1 text-theme-xs text-app-muted dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300">
                <span className="h-2 w-2 rounded-full bg-error-50" />
                Medium
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-app-default bg-app-elevated px-2.5 py-1 text-theme-xs text-app-muted dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300">
                <span className="h-2 w-2 rounded-full bg-app-surface-elevated dark:bg-white/10" />
                Normal
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-app-default bg-app-elevated px-2.5 py-1 text-theme-xs text-app-muted dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300">
                <span className="h-2 w-2 rounded-full bg-warning-100" />
                Low
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[980px]">
              <div className="rounded-lg border border-app-default bg-app-elevated dark:bg-gray-900 dark:border-gray-700">
                <div className="grid grid-cols-7 gap-4 px-4 py-3">
                  <div className="text-theme-xs font-semibold uppercase tracking-wide text-app-muted dark:text-gray-400">
                    Location
                  </div>
                  <div className="text-theme-xs font-semibold uppercase tracking-wide text-app-muted dark:text-gray-400">
                    Type
                  </div>
                  <div className="text-theme-xs font-semibold uppercase tracking-wide text-app-muted dark:text-gray-400">
                    Message
                  </div>
                  <div className="text-theme-xs font-semibold uppercase tracking-wide text-app-muted dark:text-gray-400">
                    Video/Pic Url
                  </div>
                  <div className="text-theme-xs font-semibold uppercase tracking-wide text-app-muted dark:text-gray-400">
                    Date/Time
                  </div>
                  <div className="text-theme-xs font-semibold uppercase tracking-wide text-app-muted dark:text-gray-400">
                    Accountable Person
                  </div>
                  <div className="text-theme-xs font-semibold uppercase tracking-wide text-app-muted dark:text-gray-400">
                    Action
                  </div>
                </div>
              </div>

              <div className="mt-2 space-y-2">
                {alertRows.map((alert, index) => (
                  <div
                    key={index}
                    className={`grid grid-cols-7 gap-4 rounded-lg border border-app-default px-4 py-3 dark:border-gray-700 ${getPriorityRowTone(alert.priority)}`}
                  >
                    <div className="text-sm font-semibold text-[var(--color-app-text-primary)] dark:text-white">
                      {alert.location}
                    </div>
                    <div className="text-sm text-app-muted dark:text-gray-400">{alert.type}</div>
                    <div className="text-sm text-app-muted dark:text-gray-400">{alert.message}</div>
                    <div className="flex justify-center">
                      <button
                        type="button"
                        aria-label={`Open alert media for ${alert.location}`}
                        className="rounded-md p-1 text-app-muted transition-colors hover:bg-app-surface hover:text-[var(--color-app-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-app-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-app-surface)] dark:text-gray-400 dark:hover:text-white"
                      >
                        <LinkOutlined className="text-base" />
                      </button>
                    </div>
                    <div className="text-sm text-app-muted dark:text-gray-400">
                      {alert.dateTime}
                    </div>
                    <div className="text-sm text-app-muted dark:text-gray-400">
                      {alert.accountablePerson}
                    </div>
                    <div className="text-sm text-app-muted dark:text-gray-400">{alert.action}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div> */}

        <div className="relative">
          {camerasLoading && (
            <div className="absolute inset-x-0 top-0 z-10 flex h-full items-center justify-center bg-app-surface/50 backdrop-blur-[1px]">
              <Spin size="large" tip="Loading camera feeds...">
                <div />
              </Spin>
            </div>
          )}
          <CameraWall
            cameras={cameras}
            warehouses={warehouses}
            selectedWarehouseId={selectedWarehouseId}
            onWarehouseChange={id => setSelectedWarehouseId(id)}
          />
        </div>
      </div>

      {/* Modal for Video Playback */}
      <Modal
        open={videoModalOpen}
        onCancel={() => setVideoModalOpen(false)}
        footer={null}
        centered
        width={800}
        className="p-0 rounded-2xl overflow-hidden"
        title={
          <div className="flex items-center gap-2">
            <PlayCircle className="h-5 w-5 text-red-500" />
            <span className="dark:text-white">Event Recording - {currentVideoTimestamp}</span>
          </div>
        }
      >
        <div className="aspect-video w-full bg-black rounded-b-lg overflow-hidden flex items-center justify-center">
          <video controls autoPlay className="w-full h-full">
            <source
              src="http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
              type="video/mp4"
            />
            Your browser does not support the video tag.
          </video>
        </div>
      </Modal>

      {/* History Drawer */}
      <Drawer
        title={
          <div className="flex flex-col gap-1">
            <h3 className="text-xl font-black dark:text-white tracking-tight">
              Visit Intelligence Log
            </h3>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-black uppercase dark:bg-blue-900/40 dark:text-blue-300">
                Live Tracking
              </span>
              <span className="text-sm font-medium text-app-muted dark:text-gray-400">
                {selectedRecord ? `Vehicle: ${selectedRecord.vehicleNo}` : 'Details'}
              </span>
            </div>
          </div>
        }
        placement="right"
        size="large"
        onClose={() => setHistoryDrawerOpen(false)}
        open={historyDrawerOpen}
        className="modern-drawer"
        classNames={{
          header: 'dark:bg-gray-900 dark:border-gray-800 border-b border-app-default p-6',
          body: 'dark:bg-gray-950 bg-app-surface/50 p-6',
        }}
      >
        {selectedRecord && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 bg-white dark:bg-gray-900 rounded-2xl border border-app-default shadow-sm dark:border-gray-800">
                <span className="text-[10px] font-black uppercase tracking-widest text-app-muted block mb-2 dark:text-gray-500">
                  Expected Load
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-black dark:text-white">
                    {selectedRecord.expectedQty.split(' ')[0]}
                  </span>
                  <span className="text-sm font-bold text-app-muted dark:text-gray-400">
                    {selectedRecord.expectedQty.split(' ')[1]}
                  </span>
                </div>
              </div>
              <div className="p-5 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl border border-blue-500 shadow-lg shadow-blue-100 dark:shadow-none">
                <span className="text-[10px] font-black uppercase tracking-widest text-blue-100 block mb-2 opacity-80">
                  Actual Load
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-black text-white">
                    {selectedRecord.actualQty.split(' ')[0]}
                  </span>
                  <span className="text-sm font-bold text-blue-100">
                    {selectedRecord.actualQty.split(' ')[1]}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-black uppercase tracking-[0.2em] text-app-muted dark:text-gray-500 mb-6">
                Operation Roadmap
              </h4>
              <Timeline
                mode="start"
                className="custom-intelligence-timeline"
                items={[
                  {
                    dot: (
                      <div className="p-1.5 bg-emerald-500 rounded-full border-4 border-emerald-100 dark:border-emerald-900/30 shadow-sm" />
                    ),
                    children: (
                      <div className="pl-2 pb-8">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-black text-sm dark:text-white uppercase tracking-tight">
                            Gate Entry
                          </span>
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded dark:bg-emerald-900/20 dark:text-emerald-400">
                            {selectedRecord.entryTime}
                          </span>
                        </div>
                        <p className="text-sm text-app-muted leading-relaxed dark:text-gray-400">
                          Automated ANPR identification completed. Digital entry pass issued to
                          driver mobile.
                        </p>
                      </div>
                    ),
                  },
                  {
                    dot: (
                      <div className="p-1.5 bg-blue-500 rounded-full border-4 border-blue-100 dark:border-blue-900/30 shadow-sm" />
                    ),
                    children: (
                      <div className="pl-2 pb-8">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-black text-sm dark:text-white uppercase tracking-tight">
                            Tare Weight
                          </span>
                          <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded dark:bg-blue-900/20 dark:text-blue-400">
                            10:35 AM
                          </span>
                        </div>
                        <p className="text-sm text-app-muted leading-relaxed dark:text-gray-400">
                          Empty vehicle weighing verified.{' '}
                          <span className="font-bold text-gray-700 dark:text-gray-300">
                            4,500 Kg
                          </span>{' '}
                          recorded at Weighbridge #1.
                        </p>
                      </div>
                    ),
                  },
                  {
                    dot: (
                      <div
                        className={`p-1.5 rounded-full border-4 shadow-sm ${selectedRecord.status === 'Pending Weighment' ? 'bg-amber-500 border-amber-100 dark:border-amber-900/30' : 'bg-blue-500 border-blue-100 dark:border-blue-900/30'}`}
                      />
                    ),
                    children: (
                      <div className="pl-2 pb-8">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-black text-sm dark:text-white uppercase tracking-tight">
                            {selectedRecord.purpose} Phase
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${selectedRecord.status === 'Pending Weighment' ? 'text-amber-600 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400' : 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400'}`}
                          >
                            {selectedRecord.status === 'Pending Weighment' ? 'Awaiting' : 'Active'}
                          </span>
                        </div>
                        <p className="text-sm text-app-muted leading-relaxed dark:text-gray-400">
                          {selectedRecord.purpose === 'Loading'
                            ? 'Loading premium wheat from Silo-A using automated conveyor system.'
                            : 'Unloading stock into primary storage chamber.'}
                        </p>
                        <button
                          type="button"
                          className="mt-3 group flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400 border border-blue-100 dark:border-blue-800 hover:bg-blue-100 transition-colors"
                          onClick={() => {
                            setCurrentVideoTimestamp(selectedRecord.entryTime);
                            setVideoModalOpen(true);
                          }}
                        >
                          <PlayCircle className="w-4 h-4" />
                          <span className="text-xs font-bold uppercase tracking-wider">
                            Play Event Recording
                          </span>
                        </button>
                      </div>
                    ),
                  },
                  {
                    dot: (
                      <div
                        className={`p-1.5 rounded-full border-4 shadow-sm ${selectedRecord.status === 'Completed' || selectedRecord.status === 'Gate Out' ? 'bg-emerald-500 border-emerald-100 dark:border-emerald-900/30' : 'bg-gray-300 border-gray-100 dark:bg-gray-700 dark:border-gray-800'}`}
                      />
                    ),
                    children: (
                      <div className="pl-2">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-black text-sm dark:text-white uppercase tracking-tight">
                            Gate Checkout
                          </span>
                          {selectedRecord.exitTime !== '--:--' && (
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded dark:bg-emerald-900/20 dark:text-emerald-400">
                              {selectedRecord.exitTime}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-app-muted dark:text-gray-500">
                          {selectedRecord.exitTime === '--:--'
                            ? 'Awaiting final clearance and exit weight verification.'
                            : 'Final load verification completed. Vehicle dispatched.'}
                        </p>
                      </div>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
