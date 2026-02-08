'use client';
import React, { useMemo, useState, useCallback } from 'react';
import { Table, Button, Input, Pagination } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Search, Filter } from 'lucide-react';
import RowActionsMenu from '@/components/common/RowActionsMenu';

const MOCK_OPERATIONS_DATA = [
  {
    key: '1',
    visitId: 'V-4491',
    vehNo: 'WB 23 A 1234',
    type: 'Unloading',
    commodity: 'Rice',
    qty: '450 Bags',
    supervisor: 'Amit Das',
    status: 'In-Progress',
    time: '2026-02-05 10:45',
  },
  {
    key: '2',
    visitId: 'V-4492',
    vehNo: 'BR 01 B 5678',
    type: 'Loading',
    commodity: 'Wheat',
    qty: '22.5 MT',
    supervisor: 'S. K. Paul',
    status: 'Completed',
    time: '2026-02-05 11:30',
  },
];

type OperationsLogRecord = {
  key: string;
  visitId: string;
  vehNo: string;
  type: string;
  commodity: string;
  qty: string;
  supervisor: string;
  status: string;
  time: string;
};

const getOperationPillTone = (value?: string) => {
  const normalized = (value || '').toLowerCase();
  if (normalized === 'loading')
    return 'border-info-200 bg-info-50 text-[var(--color-app-status-info)]';
  if (normalized === 'unloading')
    return 'border-warning-200 bg-warning-100 text-[var(--color-app-status-warning)]';
  return 'border-app-default bg-app-elevated text-app-muted';
};

const getStatusPillTone = (value?: string) => {
  const normalized = (value || '').toLowerCase();
  if (normalized === 'completed')
    return 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]';
  if (normalized === 'in-progress')
    return 'border-info-200 bg-info-50 text-[var(--color-app-status-info)]';
  return 'border-app-default bg-app-elevated text-app-muted';
};

const OperationsLogList = () => {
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
    return MOCK_OPERATIONS_DATA.filter(
      item =>
        item.visitId.toLowerCase().includes(term) ||
        item.vehNo.toLowerCase().includes(term) ||
        item.commodity.toLowerCase().includes(term),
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
        title: 'Visit ID',
        dataIndex: 'visitId',
        key: 'visitId',
        render: (text: string) => (
          <span className="font-semibold text-[var(--color-app-text-primary)]">{text || '-'}</span>
        ),
      },
      {
        title: 'Vehicle Number',
        dataIndex: 'vehNo',
        key: 'vehNo',
        render: (text: string) => <span className="text-app-muted">{text || '-'}</span>,
      },
      {
        title: 'Operation',
        dataIndex: 'type',
        key: 'type',
        render: (t: string) => (
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-theme-xs font-semibold ${getOperationPillTone(t)}`}
          >
            {t || 'Unknown'}
          </span>
        ),
      },
      {
        title: 'Commodity',
        dataIndex: 'commodity',
        key: 'commodity',
        render: (t: string) => <span className="text-app-muted">{t || '-'}</span>,
      },
      {
        title: 'Quantity',
        dataIndex: 'qty',
        key: 'qty',
        render: (value: string) => <span className="text-app-muted">{value || '-'}</span>,
      },
      {
        title: 'Supervisor',
        dataIndex: 'supervisor',
        key: 'supervisor',
        render: (value: string) => <span className="text-app-muted">{value || '-'}</span>,
      },
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (status: string) => (
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-theme-xs font-semibold ${getStatusPillTone(status)}`}
          >
            {status}
          </span>
        ),
      },
      {
        title: 'Time',
        dataIndex: 'time',
        key: 'time',
        render: (value: string) => <span className="text-app-muted">{value || '-'}</span>,
      },
      {
        title: 'Actions',
        key: 'actions',
        fixed: 'right' as const,
        width: 88,
        render: (_: unknown, row: OperationsLogRecord) => (
          <div className="flex w-full items-center justify-end">
            <RowActionsMenu
              entityLabel={row.visitId || 'operation log'}
              onView={() =>
                router.push(
                  `/admin/inventory-logs/loading-unloading/form?visitId=${encodeURIComponent(row.visitId)}`,
                )
              }
              onEdit={() =>
                router.push(
                  `/admin/inventory-logs/loading-unloading/form?visitId=${encodeURIComponent(row.visitId)}&edit=1`,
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
              prefix={<Search className="mr-2 h-4 w-4 text-[var(--color-app-text-subtle)]" />}
              placeholder="Search by ID, Vehicle, or Commodity..."
              className="h-11 rounded-xl border-app-default shadow-theme-xs"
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
              aria-label="Refresh operation logs"
              className="h-11 rounded-xl border-app-default px-4 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)]"
            >
              Refresh
            </Button>
            <Button
              icon={<Filter className="h-4 w-4" />}
              className="h-11 rounded-xl border-app-default px-6 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)]"
            >
              Filters
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              className="flex h-11 items-center gap-2 rounded-xl border-none bg-app-primary px-6 font-semibold shadow-theme-sm hover:!bg-[var(--color-app-secondary)]"
              onClick={() => router.push('/admin/inventory-logs/loading-unloading/form')}
            >
              Record Operation
            </Button>
          </div>
        </div>
      </section>

      <section
        className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-xs"
        aria-busy={loading}
      >
        {showInitialLoadingState ? (
          <div className="space-y-2 p-4 sm:p-5" role="status" aria-live="polite">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-11 animate-pulse rounded-lg border border-app-default bg-app-elevated"
              />
            ))}
          </div>
        ) : (
          <div
            className="warehouse-table-modern overflow-x-auto p-3 sm:p-4"
            role="region"
            aria-label="Operation logs table"
          >
            <Table<OperationsLogRecord>
              dataSource={displayData}
              columns={columns}
              loading={loading}
              rowKey="key"
              pagination={false}
              scroll={{ x: 'max-content' }}
              size="middle"
              locale={{
                emptyText: (
                  <div className="py-10 text-center text-sm text-app-muted" role="status">
                    No operation logs found.
                  </div>
                ),
              }}
            />
          </div>
        )}

        {!showInitialLoadingState && (
          <div className="border-t border-app-default px-4 py-3 sm:px-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm text-app-muted">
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

export default OperationsLogList;
