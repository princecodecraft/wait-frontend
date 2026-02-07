'use client';

import { WarningOutlined, CloseOutlined, LinkOutlined } from '@ant-design/icons';
import { Formik, Form } from 'formik';
import SelectInput from '@/components/common/form/SelectInput';
import { useEffect, useRef } from 'react';
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Legend,
  Tooltip,
} from 'chart.js';
import { DatePicker } from 'antd';
import CameraWall from '@/components/admin/camera/CameraWall';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Legend, Tooltip);

interface CameraData {
  id: number;
  warehouse: string;
  camera: string;
  thumbnail: string;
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

const cameraData: CameraData[] = [
  {
    id: 1,
    warehouse: 'Warehouse1',
    camera: 'Cam 1',
    thumbnail:
      'https://i.ytimg.com/an_webp/cNPrGBh7CI8/mqdefault_6s.webp?du=3000&sqp=CNieucYG&rs=AOn4CLB1rvSAzOSRHU-amU0EG8zWqPqX3A',
    videoURL: 'https://stream.indicsoft.com/api/stream.m3u8?src=cam1&mp4=flac',
  },
  {
    id: 2,
    warehouse: 'Warehouse2',
    camera: 'Cam 2',
    thumbnail:
      'https://i.ytimg.com/an_webp/cNPrGBh7CI8/mqdefault_6s.webp?du=3000&sqp=CNieucYG&rs=AOn4CLB1rvSAzOSRHU-amU0EG8zWqPqX3A',
    videoURL: 'https://stream.indicsoft.com/api/stream.m3u8?src=cam2&mp4=flac',
  },
  {
    id: 3,
    warehouse: 'Warehouse3',
    camera: 'Cam 3',
    thumbnail:
      'https://i.ytimg.com/an_webp/cNPrGBh7CI8/mqdefault_6s.webp?du=3000&sqp=CNieucYG&rs=AOn4CLB1rvSAzOSRHU-amU0EG8zWqPqX3A',
    videoURL: 'https://stream.indicsoft.com/api/stream.m3u8?src=cam3&mp4=flac',
  },
];

const operationRanges = ['Today', 'Last one week', 'Last one month'];

const getPriorityRowTone = (priority: AlertItem['priority']) => {
  switch (priority) {
    case 'high':
      return 'bg-error-100';
    case 'medium':
      return 'bg-error-50';
    case 'low':
      return 'bg-warning-100';
    default:
      return 'bg-app-surface';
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
      ? 'border-error-700 bg-error-700 text-[var(--color-app-text-inverse)]'
      : tone === 'soft-danger'
        ? 'border-error-200 bg-error-50 text-[var(--color-app-secondary)]'
        : tone === 'muted'
          ? 'border-app-default bg-[var(--color-app-surface-muted)] text-[var(--color-app-secondary)]'
          : 'border-app-default bg-[var(--color-app-surface-elevated)] text-[var(--color-app-secondary)]';

  return (
    <div
      className={`flex aspect-square items-center justify-center rounded-xl border font-semibold ${toneClass}`}
    >
      {value}
    </div>
  );
};

const OperationalSnapshot = ({ rangeLabel }: { rangeLabel: string }) => (
  <section className="border-b border-app-default p-4 last:border-b-0 sm:p-5">
    <div className="mb-2">
      <DatePicker placeholder={rangeLabel} className="w-full rounded-lg sm:w-56" />
    </div>

    <div className="grid grid-cols-1 gap-4 md:grid-cols-4 lg:grid-cols-5">
      <div className="min-w-0 rounded-md bg-blue-100 px-4 py-4 md:col-span-1">
        <h4 className="mb-2 text-center text-sm font-semibold text-gray-700">Vehicles</h4>
        <div className="flex items-center justify-between text-sm">
          <div className="flex flex-col items-center">
            <div className="flex items-center">
              <span className="mr-1 text-xl">↓</span>
              <span className="font-semibold">Entry</span>
            </div>
            <span className="text-xl font-bold">2</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex items-center">
              <span className="mr-1 text-xl">↑</span>
              <span className="font-semibold">Exit</span>
            </div>
            <span className="text-xl font-bold">1</span>
          </div>
        </div>
      </div>

      <div className="rounded-md bg-yellow-100 p-4 md:col-span-2">
        <h5 className="mb-2 text-center text-sm font-semibold text-gray-700">Grains</h5>
        <div className="flex flex-col items-center justify-center gap-3 md:flex-row">
          <div className="w-full flex-1 rounded-md bg-orange-200 p-2 text-center">
            <span className="block text-xs font-semibold text-gray-700">Unloading</span>
            <span className="block text-sm font-bold text-gray-900">50MT | 1000 Bora</span>
          </div>
          <div className="w-full flex-1 rounded-md bg-green-200 p-2 text-center">
            <span className="block text-xs font-semibold text-gray-700">Loading</span>
            <span className="block text-sm font-bold text-gray-900">50 MT | 1000 Bora</span>
          </div>
        </div>
      </div>

      <div className="rounded-md bg-gray-100 p-4 md:col-span-2">
        <h5 className="mb-2 text-center text-sm font-semibold text-gray-700">Operational Efficiency</h5>
        <div className="flex flex-col items-stretch justify-center gap-3 md:flex-row">
          <div className="flex flex-1 items-center justify-center rounded-md border border-gray-200 bg-white p-3 text-center">
            <div className="flex flex-col items-center justify-center">
              <h6 className="text-xs font-semibold text-gray-700">Average Entry/Exit</h6>
              <span className="text-lg font-bold">2.5 Hrs</span>
            </div>
          </div>
          <div className="flex flex-1 flex-col rounded-md border border-gray-200 bg-white p-3">
            <h6 className="mb-1 text-center text-xs font-semibold text-gray-700">Vehicles</h6>
            <div className="flex h-full items-center justify-around">
              <div className="flex flex-col items-center">
                <span className="mb-1 text-xs font-semibold text-gray-700">Loading</span>
                <span className="text-sm font-bold">1.5 Hrs</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="mb-1 text-xs font-semibold text-gray-700">Unloading</span>
                <span className="text-sm font-bold">2 Hrs</span>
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

  useEffect(() => {
    const ctx = chartRef.current?.getContext('2d');
    if (!ctx) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
      chartInstanceRef.current = null;
    }

    const computedStyles = getComputedStyle(document.documentElement);
    const brandPrimary = computedStyles.getPropertyValue('--color-app-primary').trim() || '#2f7d67';
    const brandAccent = computedStyles.getPropertyValue('--color-app-accent').trim() || '#2563eb';
    const textSubtle =
      computedStyles.getPropertyValue('--color-app-text-subtle').trim() || '#64748b';
    const borderDefault =
      computedStyles.getPropertyValue('--color-app-border-default').trim() || '#e2e8f0';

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
    <div className="w-full space-y-4 rounded-2xl border border-app-default bg-[var(--color-app-surface-canvas)] p-3 text-[var(--color-app-text-primary)] sm:space-y-6 sm:p-5">
      <h2 className="text-center text-2xl font-semibold tracking-tight sm:text-3xl">Video.js HLS Test</h2>

      <div className="flex flex-col gap-3 rounded-xl border border-error-200 bg-error-50 px-4 py-3 shadow-theme-xs sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-sm leading-relaxed">
          <WarningOutlined
            style={{ fontSize: '20px', color: 'var(--color-app-status-danger)' }}
          />{' '}
          <span className="font-bold">Warning 1 -</span>{' '}
          <span>(Fire alert) - Camera 1 has observed fire in the premises.</span>{' '}
          <span className="text-[var(--color-app-status-danger)]">Immediate attention required!</span>
        </h2>
        <button className="self-end sm:self-auto" aria-label="Dismiss warning">
          <CloseOutlined className="text-xl text-app-muted" />
        </button>
      </div>

      <div className="space-y-4 sm:space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h4 className="text-xl font-semibold tracking-tight sm:text-2xl">Dashboard</h4>
          <div className="w-full sm:w-32">
            <Formik initialValues={{ warehouse: 1 }} onSubmit={() => {}}>
              <Form>
                <SelectInput
                  name="warehouse"
                  label=""
                  options={[
                    { label: '1', value: 1 },
                    { label: '2', value: 2 },
                    { label: '3', value: 3 },
                    { label: '4', value: 4 },
                  ]}
                />
              </Form>
            </Formik>
          </div>
        </div>

        <div className="grid w-full grid-cols-1 gap-5 xl:grid-cols-2">
          <div className="rounded-2xl border border-app-default bg-app-surface p-4 shadow-theme-xs sm:p-5">
            <h5
              className="rounded-xl py-2 text-center text-base font-semibold sm:text-lg"
              style={{
                backgroundColor: 'rgba(47, 125, 103, 0.18)',
                color: 'var(--color-app-secondary)',
              }}
            >
              No. of Warehouses: 5
            </h5>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-app-default bg-app-surface p-4">
                <h5 className="font-semibold tracking-tight">Planned Capacity</h5>
                <div className="my-4 grid grid-cols-2 gap-3 sm:gap-4">
                  <ValueTile value="6L (MT)" tone="base" />
                  <ValueTile value="1,20L Bags" tone="muted" />
                </div>
                <h5 className="font-semibold tracking-tight">As per State ERP</h5>
                <div className="my-4 grid grid-cols-2 gap-3 sm:gap-4">
                  <ValueTile value="6L (MT)" tone="base" />
                  <ValueTile value="1,20L Bags" tone="muted" />
                </div>
              </div>

              <div className="rounded-xl border border-app-default bg-app-surface p-4">
                <h5 className="font-semibold tracking-tight">Current Status</h5>
                <div className="my-4 grid grid-cols-2 gap-3 sm:gap-4">
                  <ValueTile value="4.5L (MT)" tone="soft-danger" />
                  <ValueTile value="90K Bags" tone="danger" />
                </div>
                <h5 className="font-semibold tracking-tight">As per State ERP</h5>
                <div className="my-4 grid grid-cols-2 gap-3 sm:gap-4">
                  <ValueTile value="5L (MT)" tone="base" />
                  <ValueTile value="1L Bags" tone="muted" />
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-app-default bg-app-surface p-4 shadow-theme-xs sm:p-5">
            <h4 className="text-xl font-semibold tracking-tight sm:text-2xl">ICT Devices</h4>
            <div className="relative mt-4 h-[280px] w-full rounded-xl border border-app-default bg-app-surface p-3 sm:h-[320px] lg:h-[360px]">
              <canvas ref={chartRef} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-app-default bg-app-surface shadow-theme-xs">
          <div className="border-b border-app-default p-4 sm:p-5">
            <h5 className="text-lg font-semibold tracking-tight sm:text-xl">
              Vehicle Entry Exit and Operational Efficiency
            </h5>
          </div>
          {operationRanges.map(range => (
            <OperationalSnapshot key={range} rangeLabel={range} />
          ))}
        </div>

        <div className="my-2 w-full rounded-xl border border-app-default bg-app-surface p-4">
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <h4 className="text-lg font-semibold text-[var(--color-app-text-primary)]">Recent Alerts (2)</h4>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-medium text-app-muted">Priority</span>
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 rounded bg-error-100" />
                <span className="text-xs text-app-muted">High</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 rounded bg-error-50" />
                <span className="text-xs text-app-muted">Medium</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 rounded bg-app-surface-elevated" />
                <span className="text-xs text-app-muted">Normal</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 rounded bg-warning-100" />
                <span className="text-xs text-app-muted">Low</span>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[980px]">
              <div className="my-2 rounded-md border border-app-default bg-app-elevated">
                <div className="grid grid-cols-7 gap-4 p-4">
                  <div className="text-sm font-semibold text-app-muted">Location</div>
                  <div className="text-sm font-semibold text-app-muted">Type</div>
                  <div className="text-sm font-semibold text-app-muted">Message</div>
                  <div className="text-sm font-semibold text-app-muted">Video/Pic Url</div>
                  <div className="text-sm font-semibold text-app-muted">Date/Time</div>
                  <div className="text-sm font-semibold text-app-muted">Accountable Person</div>
                  <div className="text-sm font-semibold text-app-muted">Action</div>
                </div>
              </div>

              <div className="space-y-2">
                {alertRows.map((alert, index) => (
                  <div
                    key={index}
                    className={`grid grid-cols-7 gap-4 rounded-md border border-app-default p-4 ${getPriorityRowTone(alert.priority)}`}
                  >
                    <div className="text-sm font-medium text-[var(--color-app-text-primary)]">
                      {alert.location}
                    </div>
                    <div className="text-sm text-app-muted">{alert.type}</div>
                    <div className="text-sm text-app-muted">{alert.message}</div>
                    <div className="flex justify-center">
                      <LinkOutlined className="cursor-pointer text-lg text-app-muted transition-colors hover:text-[var(--color-app-accent)]" />
                    </div>
                    <div className="text-sm text-app-muted">{alert.dateTime}</div>
                    <div className="text-sm text-app-muted">{alert.accountablePerson}</div>
                    <div className="text-sm text-app-muted">{alert.action}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <CameraWall cameras={cameraData} />
      </div>
    </div>
  );
}
