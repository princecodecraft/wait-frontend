'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Modal, Pagination, Table } from 'antd';
import {
  ExclamationCircleOutlined,
  PlusOutlined,
  ReloadOutlined,
  RightOutlined,
  DownOutlined,
  PlusSquareOutlined,
  MinusOutlined,
} from '@ant-design/icons';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';

import WarehouseFilter, { WarehouseFilterValues } from './WarehouseFilter';
import { WarehouseService, Warehouse } from '@/services/warehouse/warehouse.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import RowActionsMenu from '@/components/common/RowActionsMenu';

type WarehouseRecord = Warehouse & {
  warehouseCode?: string | null;
  isActive?: boolean | string | number | null;
  status?: string | null;
};

type WarehouseListResult = {
  data: WarehouseRecord[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

type WarehouseActiveState = 'active' | 'inactive' | 'unknown';

const defaultFilters: WarehouseFilterValues = {
  search: '',
  warehouseType: '',
  stateId: null,
  districtId: null,
  isActive: '',
  sortBy: '',
  sortOrder: 'DESC',
  limit: 10,
};

const defaultResult: WarehouseListResult = {
  data: [],
  total: 0,
  page: 1,
  limit: defaultFilters.limit,
  totalPages: 0,
};

const getTypePillTone = (value?: string) => {
  const normalized = (value || '').toLowerCase();
  if (normalized === 'distribution')
    return 'border-info-200 bg-info-50 text-[var(--color-app-status-info)]';
  if (normalized === 'storage')
    return 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]';
  return 'border-app-default bg-app-elevated text-app-muted';
};

const toActiveState = (value: unknown): WarehouseActiveState => {
  if (typeof value === 'boolean') return value ? 'active' : 'inactive';
  if (typeof value === 'number') {
    if (value === 1) return 'active';
    if (value === 0) return 'inactive';
    return 'unknown';
  }
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (['active', 'true', '1', 'enabled'].includes(normalized)) return 'active';
    if (['inactive', 'false', '0', 'disabled'].includes(normalized)) return 'inactive';
  }
  return 'unknown';
};

const resolveWarehouseActive = (record: WarehouseRecord): WarehouseActiveState => {
  const fromIsActive = toActiveState(record.isActive);
  if (fromIsActive !== 'unknown') return fromIsActive;
  return toActiveState(record.status);
};

const formatMetric = (value?: number | null) => {
  if (typeof value !== 'number') return '-';
  return value;
};

const WarehouseList = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [filters, setFilters] = useState<WarehouseFilterValues>(defaultFilters);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WarehouseListResult>(defaultResult);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [modal, contextHolder] = Modal.useModal();

  useEffect(() => {
    const f: WarehouseFilterValues = { ...defaultFilters };
    const getNum = (k: string) => {
      const v = searchParams.get(k);
      if (!v) return null;
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };
    const getStr = (k: string) => searchParams.get(k) || '';
    f.search = getStr('search');
    f.warehouseType = getStr('warehouseType');
    f.stateId = getNum('stateId');
    f.districtId = getNum('districtId');
    f.isActive = getStr('isActive');
    f.sortBy = getStr('sortBy');
    f.sortOrder = getStr('sortOrder') || 'DESC';
    const limNum = getNum('limit');
    f.limit = limNum || 10;
    setFilters(f);
    const pNum = getNum('page') || 1;
    setPage(pNum);
  }, [searchParams]);

  const syncQuery = useCallback(
    (nextFilters: WarehouseFilterValues, nextPage: number) => {
      const params = new URLSearchParams();
      if (nextPage && nextPage !== 1) params.set('page', String(nextPage));
      if (nextFilters.limit !== 10) params.set('limit', String(nextFilters.limit));
      if (nextFilters.search) params.set('search', nextFilters.search);
      if (nextFilters.warehouseType) params.set('warehouseType', nextFilters.warehouseType);
      if (nextFilters.stateId) params.set('stateId', String(nextFilters.stateId));
      if (nextFilters.districtId) params.set('districtId', String(nextFilters.districtId));
      if (nextFilters.isActive) params.set('isActive', nextFilters.isActive);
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
      const query: Record<string, unknown> = {
        page,
        limit: filters.limit,
        search: filters.search || undefined,
        warehouseType: filters.warehouseType || undefined,
        stateId: filters.stateId || undefined,
        districtId: filters.districtId || undefined,
        isActive: filters.isActive || undefined,
        sortBy: filters.sortBy || undefined,
        sortOrder: filters.sortOrder || undefined,
      };

      const res = await WarehouseService.fetchList(query);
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

  const handleApplyFilters = (v: WarehouseFilterValues) => {
    setFilters(v);
    setPage(1);
    syncQuery(v, 1);
  };

  const handlePageChange = (p: number) => {
    setPage(p);
    syncQuery(filters, p);
  };

  const handleDelete = useCallback(
    (record: WarehouseRecord) => {
      modal.confirm({
        title: 'Delete Warehouse',
        icon: <ExclamationCircleOutlined />,
        content: (
          <span>
            Are you sure you want to delete warehouse
            <b className="mx-1">{record.warehouseName}</b>?
          </span>
        ),
        okText: 'Delete',
        okType: 'danger',
        cancelText: 'Cancel',
        async onOk() {
          try {
            setLoading(true);
            const ok = await WarehouseService.delete(record.id);
            if (ok) {
              toasts.success('Warehouse deleted');
              await fetchData();
            } else {
              toasts.error('Delete failed');
            }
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

  const showInitialLoadingState = loading && result.data.length === 0;

  const columns = useMemo(
    () => [
      {
        title: 'Name',
        dataIndex: 'warehouseName',
        key: 'warehouseName',
        render: (text: string) => (
          <span className="font-semibold text-[var(--color-app-text-primary)] dark:text-white">
            {text || '-'}
          </span>
        ),
      },
      {
        title: 'Code',
        dataIndex: 'warehouseCode',
        key: 'warehouseCode',
        render: (value: string) => (
          <span className="text-app-muted dark:text-gray-400">{value || '-'}</span>
        ),
      },
      {
        title: 'Type',
        dataIndex: 'warehouseType',
        key: 'warehouseType',
        render: (value: string) => (
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-theme-xs font-semibold ${getTypePillTone(value)} dark:border-transparent`}
          >
            {value || 'Unknown'}
          </span>
        ),
      },
      {
        title: 'Storage (MT)',
        dataIndex: 'storageCapacity',
        key: 'storageCapacity',
        render: (value: number) => (
          <span className="dark:text-gray-300">{formatMetric(value)}</span>
        ),
      },
      {
        title: 'Bags Present',
        dataIndex: 'bagsPresent',
        key: 'bagsPresent',
        render: (value: number) => (
          <span className="dark:text-gray-300">{formatMetric(value)}</span>
        ),
      },
      {
        title: 'Max Bags',
        dataIndex: 'maxCapacityBags',
        key: 'maxCapacityBags',
        render: (value: number) => (
          <span className="dark:text-gray-300">{formatMetric(value)}</span>
        ),
      },
      {
        title: 'Active',
        key: 'active',
        render: (_: unknown, record: WarehouseRecord) => {
          const activeState = resolveWarehouseActive(record);
          return (
            <span
              className={`inline-flex rounded-full border px-2.5 py-1 text-theme-xs font-semibold ${
                activeState === 'active'
                  ? 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]'
                  : activeState === 'inactive'
                    ? 'border-error-200 bg-error-50 text-[var(--color-app-status-danger)]'
                    : 'border-app-default bg-app-elevated text-app-muted dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300'
              } dark:border-transparent`}
            >
              {activeState === 'active'
                ? 'Active'
                : activeState === 'inactive'
                  ? 'Inactive'
                  : 'Unknown'}
            </span>
          );
        },
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 120,
        render: (_: unknown, record: WarehouseRecord) => (
          <div className="flex w-full items-center justify-end">
            <RowActionsMenu
              entityLabel={record.warehouseName || 'warehouse'}
              onView={() => router.push(`/admin/warehouse/form/${record.id}`)}
              onEdit={() => router.push(`/admin/warehouse/form/${record.id}`)}
              onDelete={() => handleDelete(record)}
            />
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
            aria-label="Refresh warehouse list"
            className="h-11 rounded-xl border-app-default px-4 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)] dark:border-gray-700 dark:text-gray-400 dark:hover:!border-gray-500 dark:hover:!text-white dark:bg-transparent"
          >
            Refresh
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push('/admin/warehouse/form')}
            aria-label="Create new warehouse"
            className="flex h-11 items-center gap-2 rounded-xl border-none bg-app-primary px-6 font-semibold shadow-theme-sm hover:!bg-[var(--color-app-secondary)]"
          >
            Add New
          </Button>
        </div>
      </section>

      <WarehouseFilter
        isFilterOpen={isFilterOpen}
        toggleFilter={() => setIsFilterOpen(prev => !prev)}
        initial={filters}
        onApply={handleApplyFilters}
        loading={loading}
      />

      <section
        className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-xs dark:bg-gray-800 dark:border-gray-700"
        aria-busy={loading}
      >
        {showInitialLoadingState ? (
          <div
            className="space-y-2 p-4 sm:p-5"
            role="status"
            aria-live="polite"
            aria-label="Loading warehouse list"
          >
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
            aria-label="Warehouse listing table"
          >
            <Table
              columns={columns as any}
              dataSource={result.data}
              loading={loading}
              rowKey="id"
              pagination={false}
              scroll={{ x: 'max-content' }}
              size="middle"
              expandable={{
                expandIcon: ({ expanded, onExpand, record }) => {
                  if (!record.sheds || record.sheds.length === 0) return null;
                  return (
                    <div
                      className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                        expanded
                          ? 'border-app-primary bg-app-primary text-white'
                          : 'border-gray-300 bg-white text-gray-500 hover:border-app-primary hover:text-app-primary dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400'
                      }`}
                      onClick={e => onExpand(record, e)}
                    >
                      {expanded ? (
                        <MinusOutlined className="text-xs" />
                      ) : (
                        <PlusOutlined className="text-xs" />
                      )}
                    </div>
                  );
                },
                expandedRowRender: warehouse => {
                  if (!warehouse.sheds || warehouse.sheds.length === 0) {
                    return (
                      <p className="m-0 text-app-muted dark:text-gray-400">No sheds available.</p>
                    );
                  }
                  return (
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <h4 className="mb-2 font-semibold text-gray-700 dark:text-gray-200">Sheds</h4>
                      <Table
                        columns={[
                          { title: 'Shed Name', dataIndex: 'shedName', key: 'shedName' },
                          { title: 'Code', dataIndex: 'shedCode', key: 'shedCode' },
                          { title: 'Type', dataIndex: 'shedType', key: 'shedType' },
                          { title: 'Length (m)', dataIndex: 'length', key: 'length' },
                          { title: 'Width (m)', dataIndex: 'width', key: 'width' },
                          { title: 'Height (m)', dataIndex: 'height', key: 'height' },
                          { title: 'Status', dataIndex: 'status', key: 'status' },
                        ]}
                        dataSource={warehouse.sheds}
                        pagination={false}
                        rowKey="id"
                        size="small"
                        scroll={{ x: 'max-content' }}
                        expandable={{
                          expandIcon: ({ expanded, onExpand, record }) => {
                            if (!record.sections || record.sections.length === 0) return null;
                            return (
                              <div
                                className={`flex h-5 w-5 cursor-pointer items-center justify-center rounded border transition-colors ${
                                  expanded
                                    ? 'border-orange-500 bg-orange-500 text-white'
                                    : 'border-gray-300 bg-white text-gray-500 hover:border-orange-500 hover:text-orange-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400'
                                }`}
                                onClick={e => onExpand(record, e)}
                              >
                                {expanded ? (
                                  <MinusOutlined className="text-[10px]" />
                                ) : (
                                  <PlusOutlined className="text-[10px]" />
                                )}
                              </div>
                            );
                          },
                          expandedRowRender: shed => {
                            if (!shed.sections || shed.sections.length === 0) {
                              return (
                                <p className="m-0 text-app-muted dark:text-gray-400">
                                  No sections available.
                                </p>
                              );
                            }
                            return (
                              <div className="p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-100 dark:border-gray-700">
                                <h5 className="mb-2 font-semibold text-gray-700 dark:text-gray-200">
                                  Sections
                                </h5>
                                <Table
                                  columns={[
                                    {
                                      title: 'Section Name',
                                      dataIndex: 'sectionName',
                                      key: 'sectionName',
                                    },
                                    { title: 'Code', dataIndex: 'sectionCode', key: 'sectionCode' },
                                    { title: 'Type', dataIndex: 'sectionType', key: 'sectionType' },
                                    { title: 'Capacity', dataIndex: 'capacity', key: 'capacity' },
                                    {
                                      title: 'Rack Count',
                                      dataIndex: 'rackCount',
                                      key: 'rackCount',
                                    },
                                    { title: 'Status', dataIndex: 'status', key: 'status' },
                                  ]}
                                  dataSource={shed.sections}
                                  pagination={false}
                                  rowKey="id"
                                  size="small"
                                  scroll={{ x: 'max-content' }}
                                />
                              </div>
                            );
                          },
                        }}
                      />
                    </div>
                  );
                },
              }}
              locale={{
                emptyText: (
                  <div
                    className="py-10 text-center text-sm text-app-muted dark:text-gray-400"
                    role="status"
                  >
                    No warehouses found for current filters.
                  </div>
                ),
              }}
            />
          </div>
        )}
        {!showInitialLoadingState && (
          <div className="border-t border-app-default px-4 py-3 sm:px-5 dark:border-gray-700">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p
                className="text-sm text-app-muted dark:text-gray-400"
                role="status"
                aria-live="polite"
              >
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

export default WarehouseList;
