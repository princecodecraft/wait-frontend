'use client';
import React, { useMemo, useSyncExternalStore } from 'react';
import { Card, Typography, Table, Tag, Button, Modal, Drawer, Timeline } from 'antd';
import {
  Truck,
  Scale,
  BaggageClaim,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Activity,
  Calendar,
  PlayCircle,
  Package,
  FileText,
  History,
} from 'lucide-react';
import Link from 'next/link';

const { Title, Text } = Typography;
const subscribe = () => () => {};

const InventoryLogsSummaryPage = () => {
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [historyDrawerOpen, setHistoryDrawerOpen] = React.useState(false);
  const [selectedRecord, setSelectedRecord] = React.useState<any>(null);
  const [videoModalOpen, setVideoModalOpen] = React.useState(false);
  const [currentVideoTimestamp, setCurrentVideoTimestamp] = React.useState('');

  const todayLabel = useMemo(() => {
    if (!isClient) return '';
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date());
  }, [isClient]);

  // ... stats constant ...
  const stats = useMemo(
    () => [
      {
        title: 'Total Visits Today',
        value: 24,
        icon: <Truck className="h-8 w-8 text-white" />,
        gradient: 'from-blue-500 to-indigo-600',
        shadow: 'shadow-blue-200 dark:shadow-blue-900/20',
        trend: '+12% vs yesterday',
      },
      {
        title: 'Pending Weighment',
        value: 5,
        icon: <Scale className="h-8 w-8 text-white" />,
        gradient: 'from-orange-400 to-pink-500',
        shadow: 'shadow-orange-200 dark:shadow-orange-900/20',
        trend: '3 urgents',
      },
      {
        title: 'Loading / Unloading',
        value: 3,
        icon: <BaggageClaim className="h-8 w-8 text-white" />,
        gradient: 'from-app-primary to-app-secondary',
        shadow: 'shadow-theme-md',
        trend: 'On schedule',
      },
    ],
    [],
  );

  // Updated Data Source
  const dataSource = useMemo(
    () => [
      {
        key: '1',
        purpose: 'Loading',
        status: 'In Progress',
        entryTime: '10:30 AM',
        exitTime: '--:--',
        expectedQty: '500 Bags',
        actualQty: '120 Bags', // In progress
        vehicleNo: 'WB 23 A 1234', // For detail view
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
            className={`rounded-full px-3 py-1 text-xs font-semibold border ${
              purpose === 'Loading'
                ? 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800'
                : 'bg-purple-50 text-purple-600 border-purple-100 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800'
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
          let colorClass =
            'text-gray-600 bg-gray-50 border-gray-100 dark:text-gray-400 dark:bg-gray-800 dark:border-gray-700';
          if (status === 'Completed' || status === 'Gate Out')
            colorClass =
              'text-green-600 bg-green-50 border-green-100 dark:text-green-400 dark:bg-green-900/20 dark:border-green-800';
          if (status === 'In Progress')
            colorClass =
              'text-blue-600 bg-blue-50 border-blue-100 dark:text-blue-400 dark:bg-blue-900/20 dark:border-blue-800';
          if (status === 'Pending Weighment')
            colorClass =
              'text-orange-600 bg-orange-50 border-orange-100 dark:text-orange-400 dark:bg-orange-900/20 dark:border-orange-800';

          return (
            <span className={`px-2 py-1 rounded text-xs font-medium border ${colorClass}`}>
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
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <Clock className="h-3.5 w-3.5 text-app-muted dark:text-gray-500" />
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
            className={`${text === '--:--' ? 'text-app-muted italic dark:text-gray-500' : 'text-gray-600 dark:text-gray-400'}`}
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
          <span className="font-medium text-gray-700 dark:text-gray-300">{text}</span>
        ),
      },
      {
        title: 'Actual Qty',
        dataIndex: 'actualQty',
        key: 'actualQty',
        render: (text: string) => (
          <span className="font-bold text-[var(--color-app-text-primary)] dark:text-white">
            {text}
          </span>
        ),
      },
      {
        title: 'Action',
        key: 'action',
        render: (_: any, record: any) => (
          <Button
            type="text"
            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 font-medium dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-900/20"
            onClick={e => {
              e.stopPropagation();
              setSelectedRecord(record);
              setHistoryDrawerOpen(true);
            }}
          >
            View
          </Button>
        ),
      },
    ],
    [],
  );

  return (
    <div className="min-h-screen space-y-6 text-[var(--color-app-text-primary)] p-4 lg:p-6 dark:bg-gray-900">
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
          <div className="flex flex-col">
            <span className="text-lg font-bold dark:text-white">Visit History</span>
            <span className="text-sm font-normal text-app-muted dark:text-gray-400">
              {selectedRecord
                ? `Vehicle: ${selectedRecord.vehicleNo} • ${selectedRecord.purpose}`
                : 'Details'}
            </span>
          </div>
        }
        placement="right"
        size="large"
        onClose={() => setHistoryDrawerOpen(false)}
        open={historyDrawerOpen}
        classNames={{
          header: 'dark:bg-gray-900 dark:border-gray-800',
          body: 'dark:bg-gray-900',
        }}
      >
        {selectedRecord && (
          <div className="space-y-6">
            <div className="p-4 bg-app-elevated rounded-lg border border-app-default dark:bg-gray-800 dark:border-gray-700">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-app-muted block dark:text-gray-400">
                    Expected Quantity
                  </span>
                  <span className="font-semibold text-lg dark:text-white">
                    {selectedRecord.expectedQty}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-app-muted block dark:text-gray-400">
                    Actual Quantity
                  </span>
                  <span className="font-semibold text-lg text-blue-600 dark:text-blue-400">
                    {selectedRecord.actualQty}
                  </span>
                </div>
              </div>
            </div>

            <Timeline
              className="dark:text-gray-300"
              items={[
                {
                  color: 'green',
                  content: (
                    <div className="pb-4">
                      <div className="font-semibold dark:text-white">Gate In</div>
                      <div className="text-xs text-app-muted dark:text-gray-400">
                        {selectedRecord.entryTime}
                      </div>
                      <div className="text-sm mt-1 dark:text-gray-300">
                        Vehicle entry recorded. Slip #G-1023 generated.
                      </div>
                    </div>
                  ),
                },
                {
                  color: 'blue',
                  content: (
                    <div className="pb-4">
                      <div className="font-semibold dark:text-white">Empty Weight (Tare)</div>
                      <div className="text-xs text-app-muted dark:text-gray-400">10:35 AM</div>
                      <div className="text-sm mt-1 dark:text-gray-300">
                        Weight: 4,500 Kg. Confirmed by station 2.
                      </div>
                    </div>
                  ),
                },
                {
                  color: selectedRecord.status === 'Pending Weighment' ? 'gray' : 'blue',
                  content: (
                    <div className="pb-4">
                      <div className="font-semibold dark:text-white">
                        {selectedRecord.purpose} Operation
                      </div>
                      <div className="text-xs text-app-muted dark:text-gray-400">In Progress</div>
                      <div className="text-sm mt-1 dark:text-gray-300">
                        Loading items from Warehouse A.
                      </div>
                      <div
                        className="mt-2 text-xs flex items-center gap-1 text-blue-600 cursor-pointer hover:underline dark:text-blue-400"
                        onClick={() => {
                          setCurrentVideoTimestamp(selectedRecord.entryTime); // Or a specific timestamp for this event
                          setVideoModalOpen(true);
                        }}
                      >
                        <PlayCircle className="w-3 h-3" /> View Loading Clip
                      </div>
                    </div>
                  ),
                },
                {
                  color:
                    selectedRecord.status === 'Completed' || selectedRecord.status === 'Gate Out'
                      ? 'green'
                      : 'gray',
                  content: (
                    <div className="pb-4">
                      <div className="font-semibold dark:text-white">Gate Out</div>
                      <div className="text-xs text-app-muted dark:text-gray-400">
                        {selectedRecord.exitTime === '--:--' ? 'Pending' : selectedRecord.exitTime}
                      </div>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        )}
      </Drawer>

      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <Title
            level={2}
            className="!m-0 !font-semibold tracking-tight text-[var(--color-app-text-primary)] sm:text-3xl dark:text-white"
          >
            Inventory Overview
          </Title>
          <Text className="text-base text-app-muted dark:text-gray-400">
            Real-time monitoring and logistics management
          </Text>
        </div>
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-app-default bg-app-surface p-2 shadow-theme-xs dark:bg-gray-800 dark:border-gray-700">
          <Calendar className="ml-2 h-5 w-5 text-app-muted dark:text-gray-400" />
          <span className="text-sm font-medium text-[var(--color-app-text-primary)] dark:text-white">
            {todayLabel || 'Loading date...'}
          </span>
          <Tag
            color="blue"
            className="mr-0 rounded-lg px-3 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-300"
          >
            Today
          </Tag>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-6">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className="group relative overflow-hidden rounded-2xl border border-app-default bg-app-surface p-5 shadow-theme-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md md:p-6 dark:bg-gray-800 dark:border-gray-700"
          >
            <div className="mb-4 flex items-start justify-between">
              <div
                className={`rounded-xl p-3 shadow-sm transition-transform duration-300 group-hover:scale-110 ${
                  stat.title.includes('Total')
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                    : stat.title.includes('Pending')
                      ? 'bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400'
                      : 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400'
                }`}
              >
                {/* Clone element to override size/color if needed */}
                {React.cloneElement(stat.icon as React.ReactElement<any>, { className: 'h-6 w-6' })}
              </div>
              <div className="flex items-center gap-1 rounded-lg bg-success-50 px-2 py-1 text-xs font-semibold text-success-700 dark:bg-green-900/20 dark:text-green-400">
                <TrendingUp className="h-3 w-3" />
                {stat.trend}
              </div>
            </div>

            <div className="relative z-10">
              <Text className="mb-1 block font-medium text-app-muted dark:text-gray-400">
                {stat.title}
              </Text>
              <Title
                level={2}
                className="!m-0 !font-bold text-[var(--color-app-text-primary)] dark:text-white"
              >
                {stat.value}
              </Title>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
        <section className="rounded-2xl border border-app-default bg-app-surface p-5 shadow-theme-xs dark:bg-gray-800 dark:border-gray-700">
          <div className="mb-4 flex items-center gap-2">
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400">
              <Activity className="h-5 w-5" />
            </div>
            <Title
              level={4}
              className="!m-0 !text-lg !font-semibold text-[var(--color-app-text-primary)] dark:text-white"
            >
              Quick Operations
            </Title>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Link href="/admin/inventory-logs/entry-exit/vehicle/form" className="group">
              <div className="relative flex h-32 flex-col justify-between overflow-hidden rounded-xl border border-app-default bg-app-elevated p-6 transition-all duration-300 hover:border-blue-200 hover:bg-blue-50 hover:shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:hover:bg-gray-600 dark:hover:border-blue-500/30">
                <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 transform opacity-5 dark:opacity-10">
                  <Truck size={120} className="text-app-muted dark:text-gray-500" />
                </div>
                <div className="w-fit rounded-lg bg-blue-100 p-2 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                  <Truck className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[var(--color-app-text-primary)] dark:text-white">
                    New Entry / Exit
                  </h3>
                  <p className="text-sm text-app-muted dark:text-gray-400">Log vehicle movement</p>
                </div>
              </div>
            </Link>

            <Link href="/admin/inventory-logs/loading-unloading/form" className="group">
              <div className="relative flex h-32 flex-col justify-between overflow-hidden rounded-xl border border-app-default bg-app-elevated p-6 transition-all duration-300 hover:border-purple-200 hover:bg-purple-50 hover:shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:hover:bg-gray-600 dark:hover:border-purple-500/30">
                <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 transform opacity-5 dark:opacity-10">
                  <BaggageClaim size={120} className="text-app-muted dark:text-gray-500" />
                </div>
                <div className="w-fit rounded-lg bg-purple-100 p-2 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400">
                  <BaggageClaim className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[var(--color-app-text-primary)] dark:text-white">
                    Loading / Unloading
                  </h3>
                  <p className="text-sm text-app-muted dark:text-gray-400">Record operations</p>
                </div>
              </div>
            </Link>
          </div>
        </section>

        <section className="h-full rounded-2xl border border-app-default bg-app-surface p-5 shadow-theme-xs dark:bg-gray-800 dark:border-gray-700">
          <div className="mb-4 flex items-center gap-2">
            <div className="rounded-lg bg-red-50 p-2 text-red-600 dark:bg-red-900/20 dark:text-red-400">
              <AlertCircle className="h-5 w-5" />
            </div>
            <Title
              level={4}
              className="!m-0 !text-lg !font-semibold text-[var(--color-app-text-primary)] dark:text-white"
            >
              Live Alerts
            </Title>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="cursor-pointer rounded-xl border border-error-200 bg-error-50 p-4 transition-all hover:shadow-sm dark:bg-red-900/10 dark:border-red-900/30">
              <div className="flex gap-3">
                <div className="mt-1">
                  <div className="h-2 w-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)] animate-pulse" />
                </div>
                <div>
                  <Text
                    strong
                    className="block text-[var(--color-app-text-primary)] dark:text-gray-200"
                  >
                    Weight Mismatch
                  </Text>
                  <Text className="mb-2 block text-xs text-app-muted dark:text-gray-400">
                    Visit V-4485 • 2 mins ago
                  </Text>
                  <div className="inline-block rounded-md bg-white px-2 py-1 text-sm font-medium text-red-600 shadow-sm border border-red-100 dark:bg-gray-900 dark:border-red-900/40 dark:text-red-400">
                    2% Deviation detected
                  </div>
                </div>
              </div>
            </div>

            <div className="cursor-pointer rounded-xl border border-blue-200 bg-blue-50 p-4 transition-all hover:shadow-sm dark:bg-blue-900/10 dark:border-blue-900/30">
              <div className="flex gap-3">
                <div className="mt-1">
                  <CheckCircle2 className="h-4 w-4 text-blue-500" />
                </div>
                <div>
                  <Text
                    strong
                    className="block text-[var(--color-app-text-primary)] dark:text-gray-200"
                  >
                    Gate Pass Generated
                  </Text>
                  <Text className="block text-xs text-app-muted dark:text-gray-400">
                    V-4489 • 15 mins ago
                  </Text>
                  <Text className="mt-1 block text-sm text-[var(--color-app-text-primary)] dark:text-gray-300">
                    Pass sent to supervisor
                  </Text>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-app-default bg-app-surface p-5 shadow-theme-xs dark:bg-gray-800 dark:border-gray-700">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-app-default pb-4 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-orange-50 p-2 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400">
              <History className="h-5 w-5" />
            </div>
            <div className="space-y-0.5">
              <Title
                level={4}
                className="!m-0 !text-lg !font-semibold text-[var(--color-app-text-primary)] dark:text-white"
              >
                Recent Vehicle History
              </Title>
              <p className="text-theme-xs text-app-muted dark:text-gray-400">
                Latest vehicle entries and operations
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-48">
              <select className="w-full rounded-lg border border-app-default bg-app-elevated px-3 py-2 text-sm text-[var(--color-app-text-primary)] outline-none focus:border-[var(--color-app-primary)] focus:ring-1 focus:ring-[var(--color-app-primary)] dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                <option value="">All Warehouses</option>
                <option value="WH-001">Warehouse A</option>
                <option value="WH-002">Warehouse B</option>
                <option value="WH-003">Central Hub</option>
              </select>
            </div>
            <Button
              type="link"
              className="text-app-muted hover:text-[var(--color-app-text-primary)] dark:text-gray-400 dark:hover:text-white"
            >
              View Full History
            </Button>
          </div>
        </div>

        <div className="overflow-hidden">
          <Table
            dataSource={dataSource}
            columns={columns}
            pagination={{ pageSize: 5 }}
            size="middle"
            scroll={{ x: 900 }}
            rowClassName="cursor-pointer transition-colors hover:bg-app-elevated dark:hover:bg-gray-800 group"
            className="custom-table"
          />
        </div>
      </section>
    </div>
  );
};

export default InventoryLogsSummaryPage;
