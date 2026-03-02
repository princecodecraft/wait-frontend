'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Modal, Pagination, Table, Popconfirm } from 'antd';
import {
  ExclamationCircleOutlined,
  PlusOutlined,
  ReloadOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';

import CameraFilter, { CameraFilterValues } from './CameraFilter';
import { CameraDeviceService } from '@/services/cameras/camera.service';
import { StreamingService } from '@/services/streaming/streaming.service';
import { CameraDevice, CameraDeviceQuery } from '@/types/camera.types';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';
import RowActionsMenu from '@/components/common/RowActionsMenu';

type CameraListResult = {
  data: CameraDevice[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

const defaultFilters: CameraFilterValues = {
  search: '',
  deviceType: '',
  isActive: '',
  sortBy: '',
  sortOrder: 'DESC',
  limit: 10,
};

const defaultResult: CameraListResult = {
  data: [],
  total: 0,
  page: 1,
  limit: defaultFilters.limit,
  totalPages: 0,
};

const toTitleCase = (value?: any) => {
  const str =
    typeof value === 'object' && value !== null ? value.value || value.key : String(value || '');
  const normalized = str.trim();
  if (!normalized) return 'Unknown';
  return normalized
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\b\w/g, letter => letter.toUpperCase());
};

const getDeviceTypePillTone = (value?: any) => {
  const str =
    typeof value === 'object' && value !== null ? value.value || value.key : String(value || '');
  const normalized = str.trim().toLowerCase();
  if (normalized === 'camera')
    return 'border-info-200 bg-info-50 text-[var(--color-app-status-info)]';
  if (normalized === 'sensor')
    return 'border-warning-200 bg-warning-100 text-[var(--color-app-status-warning)]';
  if (normalized === 'gateway')
    return 'border-brand-200 bg-brand-100 text-[var(--color-app-primary)]';
  if (normalized === 'controller')
    return 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]';
  if (normalized === 'actuator')
    return 'border-error-200 bg-error-50 text-[var(--color-app-status-danger)]';
  return 'border-app-default bg-app-elevated text-app-muted';
};

const formatHeartbeat = (value?: string | null) => {
  if (!value) return '-';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '-';
  return parsed.toLocaleString();
};

const CameraList = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [filters, setFilters] = useState<CameraFilterValues>(defaultFilters);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [result, setResult] = useState<CameraListResult>(defaultResult);
  const [modal, contextHolder] = Modal.useModal();

  useEffect(() => {
    const f: CameraFilterValues = { ...defaultFilters };
    const getNum = (key: string) => {
      const value = searchParams.get(key);
      if (!value) return null;
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : null;
    };
    const getStr = (key: string) => searchParams.get(key) || '';

    const isActiveParam = searchParams.get('isActive');
    f.search = getStr('search');
    f.deviceType = getStr('deviceType');
    f.isActive = isActiveParam === 'true' ? true : isActiveParam === 'false' ? false : '';
    f.sortBy = getStr('sortBy');
    f.sortOrder = getStr('sortOrder') || 'DESC';
    const limit = getNum('limit');
    if (limit !== null) f.limit = limit;

    setFilters(f);
    setPage(getNum('page') || 1);
  }, [searchParams]);

  const syncQuery = useCallback(
    (nextFilters: CameraFilterValues, nextPage: number) => {
      const params = new URLSearchParams();
      if (nextPage !== 1) params.set('page', String(nextPage));
      if (nextFilters.limit !== defaultFilters.limit)
        params.set('limit', String(nextFilters.limit));
      if (nextFilters.search) params.set('search', nextFilters.search);
      if (nextFilters.deviceType) params.set('deviceType', nextFilters.deviceType);
      if (typeof nextFilters.isActive === 'boolean') {
        params.set('isActive', nextFilters.isActive ? 'true' : 'false');
      }
      if (nextFilters.sortBy) params.set('sortBy', nextFilters.sortBy);
      if (nextFilters.sortOrder) params.set('sortOrder', nextFilters.sortOrder);

      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname);
    },
    [pathname, router],
  );

  const fetchData = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      try {
        const query: CameraDeviceQuery = {
          page,
          limit: filters.limit,
          search: filters.search || undefined,
          deviceType: filters.deviceType || undefined,
          isActive:
            filters.isActive === true ? true : filters.isActive === false ? false : undefined,
          sortBy: filters.sortBy || undefined,
          sortOrder: (filters.sortOrder || undefined) as 'ASC' | 'DESC' | undefined,
        };
        const res = await CameraDeviceService.fetchList(query, signal);
        setResult({
          data: res?.data || [],
          total: res?.total || 0,
          page: res?.page || 1,
          limit: res?.limit || filters.limit,
          totalPages: res?.totalPages || 0,
        });
      } catch (e) {
        if (!isCanceledError(e)) {
          handleApiError(e, toasts);
          setResult(defaultResult);
        }
      } finally {
        setLoading(false);
      }
    },
    [filters, page],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);
    return () => controller.abort();
  }, [fetchData]);

  const handleApplyFilters = (values: CameraFilterValues) => {
    setFilters(values);
    setPage(1);
    syncQuery(values, 1);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    syncQuery(filters, nextPage);
  };

  const handleDelete = useCallback(
    (record: CameraDevice) => {
      modal.confirm({
        title: 'Delete Device',
        icon: <ExclamationCircleOutlined />,
        content: (
          <span>
            Are you sure you want to delete device
            <b className="mx-1">{record.deviceName}</b>?
          </span>
        ),
        okText: 'Delete',
        okType: 'danger',
        cancelText: 'Cancel',
        async onOk() {
          try {
            setLoading(true);
            try {
              await StreamingService.deleteStream(record.deviceName);
            } catch {
              // Ignore stream cleanup failures and continue deleting device record.
            }

            await CameraDeviceService.delete(record.id);
            toasts.success('Device deleted successfully');
            await fetchData();
          } catch (e) {
            handleApiError(e, toasts);
          } finally {
            setLoading(false);
          }
        },
      });
    },
    [fetchData, modal],
  );

  const columns = useMemo(
    () => [
      {
        title: 'Name',
        dataIndex: 'deviceName',
        key: 'deviceName',
        render: (value: string) => (
          <span className="font-semibold text-[var(--color-app-text-primary)]">{value || '-'}</span>
        ),
      },
      {
        title: 'Code',
        dataIndex: 'deviceCode',
        key: 'deviceCode',
        render: (value: string) => <span className="text-app-muted">{value || '-'}</span>,
      },
      {
        title: 'Type',
        dataIndex: 'deviceType',
        key: 'deviceType',
        render: (value: any) => (
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-theme-xs font-semibold ${getDeviceTypePillTone(
              value,
            )}`}
          >
            {toTitleCase(value)}
          </span>
        ),
      },
      {
        title: 'Sub-Type',
        dataIndex: 'deviceSubType',
        key: 'deviceSubType',
        render: (value: any) => (
          <span className="inline-flex rounded-full border border-app-default bg-app-elevated px-2.5 py-1 text-theme-xs font-semibold text-app-muted">
            {toTitleCase(value)}
          </span>
        ),
      },
      {
        title: 'Status',
        dataIndex: 'isActive',
        key: 'isActive',
        render: (active: boolean | undefined) => (
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-theme-xs font-semibold ${
              active
                ? 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]'
                : 'border-error-200 bg-error-50 text-[var(--color-app-status-danger)]'
            }`}
          >
            {active ? 'Active' : 'Inactive'}
          </span>
        ),
      },
      // {
      //   title: 'Last Heartbeat',
      //   dataIndex: 'lastHeartbeat',
      //   key: 'lastHeartbeat',
      //   render: (value: string | null | undefined) => formatHeartbeat(value),
      // },
      {
        title: 'Firmware',
        dataIndex: 'firmwareVersion',
        key: 'firmwareVersion',
        render: (value: string | null | undefined) => value || '-',
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 88,
        render: (_: unknown, record: CameraDevice) => (
          <div className="flex w-full items-center justify-end">
            <RowActionsMenu
              entityLabel={record.deviceName || 'device'}
              onEdit={() => router.push(`/admin/cameras/form/${record.id}?edit=1`)}
              onDelete={() => handleDelete(record)}
            />
          </div>
        ),
      },
    ],
    [handleDelete, router],
  );

  const safePage = Number(result.page) || 1;
  const safeLimit = Number(result.limit) || Number(filters.limit) || 10;
  const safeTotal = Number(result.total) || 0;
  const start = safeTotal === 0 ? 0 : (safePage - 1) * safeLimit + 1;
  const end = safeTotal === 0 ? 0 : Math.min(safePage * safeLimit, safeTotal);
  const showInitialLoadingState = loading && result.data.length === 0;

  return (
    <div className="space-y-4 sm:space-y-5">
      {contextHolder}
      <section className="px-1 py-1 sm:px-0">
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          <Button
            icon={<ReloadOutlined className={loading ? 'animate-spin' : ''} />}
            onClick={() => fetchData()}
            disabled={loading}
            aria-label="Refresh device list"
            className="h-9 rounded-xl border-app-default px-4 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)]"
          >
            Refresh
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push('/admin/cameras/form')}
            aria-label="Create new device"
            className="flex h-9 items-center gap-2 rounded-xl border-none bg-app-primary px-6 font-semibold shadow-theme-sm hover:!bg-[var(--color-app-secondary)]"
          >
            Add New
          </Button>
        </div>
      </section>

      <CameraFilter
        isFilterOpen={filterOpen}
        toggleFilter={() => setFilterOpen(prev => !prev)}
        initial={filters}
        onApply={handleApplyFilters}
        loading={loading}
      />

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
          <div className="warehouse-table-modern overflow-x-auto p-1 sm:p-2">
            <Table
              rowKey="id"
              dataSource={result.data}
              columns={columns as any}
              loading={loading}
              pagination={false}
              scroll={{ x: 'max-content' }}
              size="middle"
              locale={{
                emptyText: (
                  <div className="py-10 text-center text-sm text-app-muted" role="status">
                    No devices found for current filters.
                  </div>
                ),
              }}
            />
          </div>
        )}
        {!showInitialLoadingState && (
          <div className="border-t border-app-default px-4 py-3 sm:px-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-app-muted" role="status" aria-live="polite">
                Showing {start}-{end} of {safeTotal}
              </p>
              <Pagination
                current={page}
                pageSize={filters.limit}
                total={result.total}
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

export default CameraList;
