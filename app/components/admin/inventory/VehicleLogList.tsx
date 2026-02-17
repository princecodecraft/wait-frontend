'use client';
import React, { useMemo, useState, useCallback } from 'react';
import { Table, Button, Input, Pagination } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { ArrowDownLeft, ArrowUpRight, ArrowRightLeft, Search, Filter } from 'lucide-react';
import { Tooltip } from 'antd';
import RowActionsMenu from '@/components/common/RowActionsMenu';

const MOCK_VEHICLE_DATA = [
  {
    key: '1',
    visitId: 'V-4491',
    vehNo: 'WB 23 A 1234',
    transporter: 'Global Logistics',
    driver: 'Rajesh Kumar',
    status: 'In Gate',
    entryTime: '2026-02-05 10:30',
    type: 'Inbound',
  },
  {
    key: '2',
    visitId: 'V-4492',
    vehNo: 'BR 01 B 5678',
    transporter: 'Express Freight',
    driver: 'Sunil Singh',
    status: 'Weighing',
    entryTime: '2026-02-05 11:15',
    type: 'Outbound',
  },
  {
    key: '3',
    visitId: 'V-4489',
    vehNo: 'JH 05 C 9012',
    transporter: 'North Carriers',
    driver: 'Manoj Roy',
    status: 'Completed',
    entryTime: '2026-02-05 09:45',
    type: 'Transfer',
  },
  {
    key: '4',
    visitId: 'V-4501',
    vehNo: 'OD 02 D 3456',
    transporter: 'East India Cargo',
    driver: 'Deepak Das',
    status: 'In Gate',
    entryTime: '2026-02-05 12:00',
    type: 'Inbound',
  },
];

type VehicleLogRecord = {
  key: string;
  visitId: string;
  vehNo: string;
  transporter: string;
  driver: string;
  status: string;
  entryTime: string;
  type: string;
};

const getTypePillTone = (value?: string) => {
  const normalized = (value || '').toLowerCase();
  if (normalized === 'inbound')
    return 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]';
  if (normalized === 'outbound')
    return 'border-warning-200 bg-warning-100 text-[var(--color-app-status-warning)]';
  if (normalized === 'transfer')
    return 'border-info-200 bg-info-50 text-[var(--color-app-status-info)]';
  return 'border-app-default bg-app-elevated text-app-muted';
};

const getStatusPillTone = (value?: string) => {
  const normalized = (value || '').toLowerCase();
  if (normalized === 'completed')
    return 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]';
  if (normalized === 'weighing')
    return 'border-warning-200 bg-warning-100 text-[var(--color-app-status-warning)]';
  if (normalized === 'in gate')
    return 'border-info-200 bg-info-50 text-[var(--color-app-status-info)]';
  return 'border-app-default bg-app-elevated text-app-muted';
};

const VehicleLogList = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState(searchParams.get('search') || '');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [limit] = useState(10);

  const syncQuery = useCallback(
    (nextSearch: string, nextPage: number) => {
      const params = new URLSearchParams();
      if (nextSearch) params.set('search', nextSearch);
      if (nextPage > 1) params.set('page', String(nextPage));
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname);
    },
    [router, pathname],
  );

  const runRefresh = useCallback(() => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 350);
  }, []);

  const displayData = useMemo(() => {
    const term = searchText.toLowerCase();
    return MOCK_VEHICLE_DATA.filter(
      item => item.visitId.toLowerCase().includes(term) || item.vehNo.toLowerCase().includes(term),
    );
  }, [searchText]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchText(val);
    setPage(1);
    syncQuery(val, 1);
  };

  const handlePageChange = (p: number) => {
    setPage(p);
    syncQuery(searchText, p);
  };

  const columns = useMemo(
    () => [
      {
        title: 'Vehicle Number',
        dataIndex: 'vehNo',
        key: 'vehNo',
        render: (text: string) => (
          <span className="text-app-muted dark:text-gray-400">{text || '-'}</span>
        ),
      },
      {
        title: 'Driver',
        dataIndex: 'driver',
        key: 'driver',
        render: (text: string) => (
          <span className="text-app-muted dark:text-gray-400">{text || '-'}</span>
        ),
      },
      {
        title: 'Type',
        dataIndex: 'type',
        key: 'type',
        render: (t: string) => {
          const normalized = (t || '').toLowerCase();
          let Icon = ArrowRightLeft;
          let label = t || 'Unknown';

          if (normalized === 'inbound') {
            Icon = ArrowDownLeft;
            label = 'Inbound';
          } else if (normalized === 'outbound') {
            Icon = ArrowUpRight;
            label = 'Outbound';
          } else if (normalized === 'transfer') {
            Icon = ArrowRightLeft;
            label = 'Transfer';
          }

          return (
            <Tooltip title={label}>
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full border shadow-theme-xs ${getTypePillTone(t)} dark:border-gray-700`}
              >
                <Icon size={16} strokeWidth={2.5} />
              </span>
            </Tooltip>
          );
        },
      },
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (status: string) => (
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-theme-xs font-semibold ${getStatusPillTone(status)} dark:border-transparent`}
          >
            {status || 'Unknown'}
          </span>
        ),
      },
      {
        title: 'Entry Time',
        dataIndex: 'entryTime',
        key: 'entryTime',
        render: (text: string) => (
          <span className="text-app-muted dark:text-gray-400">{text || '-'}</span>
        ),
      },
      {
        title: 'Actions',
        key: 'actions',
        fixed: 'right' as const,
        width: 88,
        render: (_: unknown, row: VehicleLogRecord) => (
          <div className="flex w-full items-center justify-end">
            <RowActionsMenu
              entityLabel={row.visitId || 'vehicle log'}
              onView={() =>
                router.push(
                  `/admin/inventory-logs/entry-exit/vehicle/form?visitId=${encodeURIComponent(row.visitId)}`,
                )
              }
              onEdit={() =>
                router.push(
                  `/admin/inventory-logs/entry-exit/vehicle/form?visitId=${encodeURIComponent(row.visitId)}&edit=1`,
                )
              }
            />
          </div>
        ),
      },
    ],
    [router],
  );

  const showInitialLoadingState = loading && displayData.length === 0;

  return (
    <div className="space-y-4 sm:space-y-5">
      <section className="px-1 py-1 sm:px-0">
        <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Input
              prefix={
                <Search className="mr-2 h-4 w-4 text-[var(--color-app-text-subtle)] dark:text-gray-400" />
              }
              placeholder="Search by Visit ID or Vehicle No..."
              className="h-11 rounded-xl border-app-default shadow-theme-xs dark:bg-gray-800 dark:border-gray-700 dark:text-white dark:placeholder-gray-500"
              value={searchText}
              onChange={handleSearchChange}
              allowClear
            />
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
            <Button
              icon={<ReloadOutlined className={loading ? 'animate-spin' : ''} />}
              onClick={runRefresh}
              disabled={loading}
              aria-label="Refresh vehicle logs"
              className="h-11 rounded-xl border-app-default px-4 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)] dark:border-gray-700 dark:text-gray-400 dark:hover:!border-gray-500 dark:hover:!text-white dark:bg-transparent"
            >
              Refresh
            </Button>
            <Button
              icon={<Filter className="h-4 w-4" />}
              className="h-11 rounded-xl border-app-default px-6 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)] dark:border-gray-700 dark:text-gray-400 dark:hover:!border-gray-500 dark:hover:!text-white dark:bg-transparent"
            >
              Filters
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              className="flex h-11 items-center gap-2 rounded-xl border-none bg-app-primary px-6 font-semibold shadow-theme-sm hover:!bg-[var(--color-app-secondary)]"
              onClick={() => router.push('/admin/inventory-logs/entry-exit/vehicle/form')}
            >
              New Entry
            </Button>
          </div>
        </div>
      </section>

      <section
        className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-xs dark:bg-gray-800 dark:border-gray-700"
        aria-busy={loading}
      >
        {showInitialLoadingState ? (
          <div className="space-y-2 p-4 sm:p-5" role="status" aria-live="polite">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-11 animate-pulse rounded-lg border border-app-default bg-app-elevated dark:bg-gray-700 dark:border-gray-600"
              />
            ))}
          </div>
        ) : (
          <div
            className="warehouse-table-modern overflow-x-auto p-3 sm:p-4"
            role="region"
            aria-label="Vehicle logs table"
          >
            <Table<VehicleLogRecord>
              dataSource={displayData}
              columns={columns}
              loading={loading}
              rowKey="key"
              pagination={false}
              scroll={{ x: 'max-content' }}
              size="middle"
              locale={{
                emptyText: (
                  <div
                    className="py-10 text-center text-sm text-app-muted dark:text-gray-400"
                    role="status"
                  >
                    No vehicle logs found.
                  </div>
                ),
              }}
            />
          </div>
        )}

        {!showInitialLoadingState && (
          <div className="border-t border-app-default px-4 py-3 sm:px-5 dark:border-gray-700">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm text-app-muted dark:text-gray-400">
                Showing {displayData.length > 0 ? (page - 1) * limit + 1 : 0}-
                {Math.min(page * limit, displayData.length)} of {displayData.length} records
              </span>
              <Pagination
                current={page}
                pageSize={limit}
                total={displayData.length}
                onChange={handlePageChange}
                showSizeChanger={false}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default VehicleLogList;
