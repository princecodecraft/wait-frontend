'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Modal, Pagination, Table, Popconfirm } from 'antd';
import {
  PlusOutlined,
  ReloadOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';

import WarehouseConfigFilter, { WarehouseConfigFilterValues } from './WarehouseConfigFilter';
import {
  WarehouseConfigService,
  WarehouseConfig,
} from '@/services/warehouse/warehouse-config.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import RowActionsMenu from '@/components/common/RowActionsMenu';

type WarehouseConfigListResult = {
  data: WarehouseConfig[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

const defaultFilters: WarehouseConfigFilterValues = {
  search: '',
  sortBy: '',
  sortOrder: 'DESC',
  limit: 10,
  warehouseId: null,
};

const defaultResult: WarehouseConfigListResult = {
  data: [],
  total: 0,
  page: 1,
  limit: defaultFilters.limit,
  totalPages: 0,
};

const WarehouseConfigList = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [filters, setFilters] = useState<WarehouseConfigFilterValues>(defaultFilters);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WarehouseConfigListResult>(defaultResult);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [modal, contextHolder] = Modal.useModal();

  useEffect(() => {
    const f: WarehouseConfigFilterValues = { ...defaultFilters };
    const getNum = (k: string) => {
      const v = searchParams.get(k);
      if (!v) return null;
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };
    const getStr = (k: string) => searchParams.get(k) || '';
    f.search = getStr('search');
    f.sortBy = getStr('sortBy');
    f.sortOrder = getStr('sortOrder') || 'DESC';
    const limNum = getNum('limit');
    f.limit = limNum || 10;
    f.warehouseId = getNum('warehouseId');
    setFilters(f);
    const pNum = getNum('page') || 1;
    setPage(pNum);
  }, [searchParams]);

  const syncQuery = useCallback(
    (nextFilters: WarehouseConfigFilterValues, nextPage: number) => {
      const params = new URLSearchParams();
      if (nextPage && nextPage !== 1) params.set('page', String(nextPage));
      if (nextFilters.limit !== 10) params.set('limit', String(nextFilters.limit));
      if (nextFilters.search) params.set('search', nextFilters.search);
      if (nextFilters.warehouseId) params.set('warehouseId', String(nextFilters.warehouseId));
      if (nextFilters.sortBy) params.set('sortBy', nextFilters.sortBy);
      if (nextFilters.sortOrder) params.set('sortOrder', nextFilters.sortOrder);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname);
    },
    [pathname, router],
  );

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const query: any = {
        page: page,
        limit: filters.limit,
        search: filters.search || undefined,
        warehouseId: filters.warehouseId || undefined,
        sortBy: filters.sortBy || undefined,
        sortOrder: filters.sortOrder || undefined,
      };
      const res = await WarehouseConfigService.fetchList(query);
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

  const handleApplyFilters = (v: WarehouseConfigFilterValues) => {
    setFilters(v);
    setPage(1);
    syncQuery(v, 1);
  };

  const handlePageChange = (p: number) => {
    setPage(p);
    syncQuery(filters, p);
  };

  const showInitialLoadingState = loading && result.data.length === 0;

  const columns = useMemo(
    () => [
      {
        title: 'ID',
        dataIndex: 'id',
        key: 'id',
        width: 80,
        render: (value: number) => <span className="text-app-muted">{value}</span>,
      },
      {
        title: 'Warehouse',
        dataIndex: 'warehouseId',
        key: 'warehouseId',
        render: (value: number, row: any) => (
          <span className="font-semibold text-[var(--color-app-text-primary)]">
            {row.warehouse?.warehouseName || row.warehouseName || value || '-'}
          </span>
        ),
      },
      {
        title: 'DB Host',
        dataIndex: 'dbHost',
        key: 'dbHost',
        render: (value: string) => <span className="text-app-muted">{value || '-'}</span>,
      },
      {
        title: 'DB Name',
        dataIndex: 'dbName',
        key: 'dbName',
        render: (value: string) => <span className="text-app-muted">{value || '-'}</span>,
      },
      {
        title: 'DB User',
        dataIndex: 'dbUsername',
        key: 'dbUsername',
        render: (value: string) => <span className="text-app-muted">{value || '-'}</span>,
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 88,
        fixed: 'right',
        render: (_: unknown, record: WarehouseConfig) => (
          <div className="flex w-full items-center justify-end gap-2">
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined />}
              className="!text-app-muted hover:!text-app-primary"
              onClick={() => router.push(`/admin/warehouse-config/${record.id}`)}
            />
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              className="!text-app-muted hover:!text-app-primary"
              onClick={() => router.push(`/admin/warehouse-config/form/${record.id}`)}
            />
          </div>
        ),
      },
    ],
    [router],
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
            aria-label="Refresh warehouse config list"
            className="h-11 rounded-xl border-app-default px-4 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)]"
          >
            Refresh
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push('/admin/warehouse-config/form')}
            aria-label="Create warehouse config"
            className="flex h-11 items-center gap-2 rounded-xl border-none bg-app-primary px-6 font-semibold shadow-theme-sm hover:!bg-[var(--color-app-secondary)]"
          >
            Add Config
          </Button>
        </div>
      </section>

      <WarehouseConfigFilter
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
          <div className="space-y-2 p-4 sm:p-5" role="status" aria-live="polite">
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
              columns={columns as any}
              dataSource={result.data}
              rowKey="id"
              loading={loading}
              pagination={false}
              scroll={{ x: 'max-content' }}
              size="middle"
              locale={{
                emptyText: (
                  <div className="py-10 text-center text-sm text-app-muted" role="status">
                    No warehouse configs found for current filters.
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
                Showing {(result.page - 1) * result.limit + 1}-
                {Math.min(result.page * result.limit, result.total)} of {result.total}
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

export default WarehouseConfigList;
