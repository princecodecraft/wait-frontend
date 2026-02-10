'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Modal, Pagination, Table, Popconfirm } from 'antd';
import { ExclamationCircleOutlined, PlusOutlined, ReloadOutlined, DeleteOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';

import VehicleFilter, { VehicleFilterValues } from './VehicleFilter';
import { VehicleService } from '@/services/vehicles/vehicle.service';
import { Vehicle, VehicleQuery, VehicleUpdateType } from '@/types/vehicle.types';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import RowActionsMenu from '@/components/common/RowActionsMenu';

type VehicleListResult = {
  data: Vehicle[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

const defaultFilters: VehicleFilterValues = {
  search: '',
  model: '',
  updateType: '',
  sortBy: '',
  sortOrder: 'DESC',
  limit: 10,
};

const defaultResult: VehicleListResult = {
  data: [],
  total: 0,
  page: 1,
  limit: defaultFilters.limit,
  totalPages: 0,
};

const getUpdateTypePillTone = (value?: string) => {
  const normalized = (value || '').toUpperCase();
  if (normalized === VehicleUpdateType.AI)
    return 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]';
  if (normalized === VehicleUpdateType.MANUAL)
    return 'border-warning-200 bg-warning-100 text-[var(--color-app-status-warning)]';
  if (normalized === VehicleUpdateType.CRM)
    return 'border-info-200 bg-info-50 text-[var(--color-app-status-info)]';
  return 'border-app-default bg-app-elevated text-app-muted';
};

const formatCapacity = (value?: number | null) => {
  if (typeof value !== 'number') return '-';
  return value.toFixed(2);
};

const VehicleList = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState<VehicleFilterValues>(defaultFilters);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VehicleListResult>(defaultResult);
  const [modal, contextHolder] = Modal.useModal();


  useEffect(() => {
    const f: VehicleFilterValues = { ...defaultFilters };
    const getStr = (k: string) => searchParams.get(k) || '';
    const getNum = (k: string) => {
      const v = searchParams.get(k);
      if (!v) return null;
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };

    f.search = getStr('search');
    f.model = getStr('model');
    f.updateType = getStr('updateType');
    f.sortBy = getStr('sortBy');
    f.sortOrder = getStr('sortOrder') || 'DESC';
    const limit = getNum('limit');
    if (limit !== null) f.limit = limit;

    setFilters(f);
    setPage(getNum('page') || 1);
  }, [searchParams]);

  const syncQuery = useCallback(
    (nextFilters: VehicleFilterValues, nextPage: number) => {
      const params = new URLSearchParams();
      if (nextPage !== 1) params.set('page', String(nextPage));
      if (nextFilters.limit !== 10) params.set('limit', String(nextFilters.limit));
      if (nextFilters.search) params.set('search', nextFilters.search);
      if (nextFilters.model) params.set('model', nextFilters.model);
      if (nextFilters.updateType) params.set('updateType', nextFilters.updateType);
      if (nextFilters.sortBy) params.set('sortBy', nextFilters.sortBy);
      if (nextFilters.sortOrder) params.set('sortOrder', nextFilters.sortOrder);

      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname);
    },
    [router, pathname],
  );

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const query: VehicleQuery = {
        page,
        limit: filters.limit,
        search: filters.search || undefined,
        model: filters.model || undefined,
        updateType: (filters.updateType as VehicleUpdateType) || undefined,
        sortBy: (filters.sortBy || undefined) as VehicleQuery['sortBy'],
        sortOrder: (filters.sortOrder || undefined) as VehicleQuery['sortOrder'],
      };

      const res = await VehicleService.fetchList(query);
      setResult({
        data: res?.data || [],
        total: res?.total || 0,
        page: res?.page || 1,
        limit: res?.limit || filters.limit,
        totalPages: res?.totalPages || 0,
      });
    } catch (e) {
      handleApiError(e, toasts);
      setResult(defaultResult);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleApplyFilters = (v: VehicleFilterValues) => {
    setFilters(v);
    setPage(1);
    syncQuery(v, 1);
  };

  const handlePageChange = (p: number) => {
    setPage(p);
    syncQuery(filters, p);
  };

  const handleDelete = useCallback(
    (row: Vehicle) => {
      modal.confirm({
        title: 'Delete Vehicle',
        icon: <ExclamationCircleOutlined />,
        content: (
          <span>
            Are you sure you want to delete vehicle
            <b className="mx-1">{row.truckNumber || row.id}</b>?
          </span>
        ),
        okText: 'Delete',
        okType: 'danger',
        cancelText: 'Cancel',
        async onOk() {
          try {
            const ok = await VehicleService.delete(row.id);
            if (ok) {
              toasts.success('Vehicle deleted');
              await fetchData();
            } else {
              toasts.error('Delete failed');
            }
          } catch (e) {
            handleApiError(e, toasts);
          }
        },
      });
    },
    [fetchData, modal],
  );

  const safePage = Number(result.page) || 1;
  const safeLimit = Number(result.limit) || Number(filters.limit) || 10;
  const safeTotal = Number(result.total) || 0;
  const start = safeTotal === 0 ? 0 : (safePage - 1) * safeLimit + 1;
  const end = safeTotal === 0 ? 0 : Math.min(safePage * safeLimit, safeTotal);
  const showInitialLoadingState = loading && result.data.length === 0;

  const columns = useMemo(
    () => [
      {
        title: 'Truck Number',
        dataIndex: 'truckNumber',
        key: 'truckNumber',
        render: (text: string) => (
          <span className="font-semibold text-[var(--color-app-text-primary)]">{text || '-'}</span>
        ),
      },
      {
        title: 'Make',
        dataIndex: 'make',
        key: 'make',
        render: (value: string) => <span className="text-app-muted">{value || '-'}</span>,
      },
      {
        title: 'Model',
        dataIndex: 'model',
        key: 'model',
        render: (value: string) => <span className="text-app-muted">{value || '-'}</span>,
      },
      {
        title: 'Capacity (MT)',
        dataIndex: 'maxCapacity',
        key: 'maxCapacity',
        render: (value: number) => formatCapacity(value),
      },
      {
        title: 'Added Type',
        dataIndex: 'updateType',
        key: 'updateType',
        render: (value: string) => (
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-theme-xs font-semibold ${getUpdateTypePillTone(value)}`}
          >
            {value || 'Unknown'}
          </span>
        ),
      },
      {
        title: 'Active',
        key: 'isActive',
        dataIndex: 'isActive',
        render: (active: boolean | undefined) => (
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-theme-xs font-semibold ${active
              ? 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]'
              : 'border-error-200 bg-error-50 text-[var(--color-app-status-danger)]'
              }`}
          >
            {active ? 'Active' : 'Inactive'}
          </span>
        ),
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 120,
        render: (_: unknown, row: Vehicle) => (
          <div className="flex w-full items-center justify-end gap-2">
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined />}
              className="!text-app-muted hover:!text-app-primary"
              onClick={() => router.push(`/admin/vehicles/form/${row.id}`)}
            />
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              className="!text-app-muted hover:!text-app-primary"
              onClick={() => router.push(`/admin/vehicles/form/${row.id}?edit=1`)}
            />
            <Popconfirm
              title="Delete Vehicle"
              description={`Are you sure you want to delete ${row.truckNumber}?`}
              onConfirm={() => handleDelete(row)}
              okText="Delete"
              cancelText="Cancel"
              okButtonProps={{ danger: true }}
            >
              <Button
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
              />
            </Popconfirm>
          </div>
        ),
      },
    ],
    [handleDelete, router],
  );

  return (
    <div className="space-y-4 sm:space-y-5">
      {contextHolder}
      <section className="px-1 py-1 sm:px-0">
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          <Button
            icon={<ReloadOutlined className={loading ? 'animate-spin' : ''} />}
            onClick={fetchData}
            disabled={loading}
            aria-label="Refresh vehicle list"
            className="h-11 rounded-xl border-app-default px-4 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)]"
          >
            Refresh
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push('/admin/vehicles/form')}
            aria-label="Create new vehicle"
            className="flex h-11 items-center gap-2 rounded-xl border-none bg-app-primary px-6 font-semibold shadow-theme-sm hover:!bg-[var(--color-app-secondary)]"
          >
            Add Vehicle
          </Button>
        </div>
      </section>

      <VehicleFilter
        isFilterOpen={isFilterOpen}
        toggleFilter={() => setIsFilterOpen(prev => !prev)}
        initial={filters}
        onApply={handleApplyFilters}
        loading={loading}
      />

      <section
        className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-xs"
        aria-busy={loading}
      >
        {showInitialLoadingState ? (
          <div
            className="space-y-2 p-4 sm:p-5"
            role="status"
            aria-live="polite"
            aria-label="Loading vehicle list"
          >
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-11 animate-pulse rounded-lg border border-app-default bg-app-elevated"
              />
            ))}
          </div>
        ) : (
          <div className="warehouse-table-modern overflow-x-auto p-3 sm:p-4">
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
                    No vehicles found for current filters.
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
                pageSize={result.limit}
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

export default VehicleList;
