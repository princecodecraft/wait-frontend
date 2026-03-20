'use client';
import { Table, Button, Input, Space, Card, Tag, Modal, Spin, Tooltip, Pagination } from 'antd';
import { useMemo, useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { VehicleUnloadingService } from '@/services/vehicles/vehicle-unloading.service';
import { PlusOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { LoadingUnloading, UnloadingQuery } from '@/types/loading-unloading.types';
import { Package, Warehouse, Truck, User, Clock, Calendar } from 'lucide-react';
import { toasts } from '@/hooks/useToast';
import { handleApiError } from '@/lib/http/handleApiError';
import dayjs from 'dayjs';
import RowActionsMenu from '@/components/common/RowActionsMenu';
import VehicleFilter from '../vehicles/VehicleFilter';

const defaultFilters: UnloadingQuery = {
  search: '',
  page: 1,
  limit: 10,
  sortBy: 'id',
  sortOrder: 'DESC',
};

const VehicleUnloadingList = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<LoadingUnloading[]>([]);
  const [total, setTotal] = useState(0);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const isUnloading = pathname.includes('vehicle-unloading');
  const operationType = isUnloading ? 'UNLOADING' : 'LOADING';
  const labelPrefix = isUnloading ? 'Unloading' : 'Loading';
  const opPrefix = isUnloading ? 'Unload' : 'Load';
  const personTitle = isUnloading ? 'Unloaded By' : 'Loaded By';

  const [filters, setFilters] = useState<UnloadingQuery>({
    ...defaultFilters,
    operationType,
  });

  const syncQuery = useCallback(
    (nextFilters: UnloadingQuery) => {
      const params = new URLSearchParams();
      if (nextFilters.page && nextFilters.page !== 1) params.set('page', String(nextFilters.page));
      if (nextFilters.limit && nextFilters.limit !== 10)
        params.set('limit', String(nextFilters.limit));
      if (nextFilters.search) params.set('search', nextFilters.search);
      if (nextFilters.operationType) params.set('operationType', nextFilters.operationType);
      if (nextFilters.sortBy && nextFilters.sortBy !== 'id')
        params.set('sortBy', nextFilters.sortBy);
      if (nextFilters.sortOrder && nextFilters.sortOrder !== 'DESC')
        params.set('sortOrder', nextFilters.sortOrder);
      if (nextFilters.warehouseId) params.set('warehouseId', String(nextFilters.warehouseId));
      if (nextFilters.shedId) params.set('shedId', String(nextFilters.shedId));
      if (nextFilters.sectionId) params.set('sectionId', String(nextFilters.sectionId));

      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname);
    },
    [router, pathname],
  );

  const fetchUnloadingList = useCallback(async (query: UnloadingQuery) => {
    setLoading(true);
    try {
      const res = await VehicleUnloadingService.fetchList(query);
      setData(res.data || []);
      setTotal(res.total || 0);
    } catch (error) {
      handleApiError(error, toasts);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const query: UnloadingQuery = {
      ...defaultFilters,
      operationType,
      search: searchParams.get('search') || '',
      page: Number(searchParams.get('page')) || 1,
      limit: Number(searchParams.get('limit')) || 10,
      sortBy: searchParams.get('sortBy') || 'id',
      sortOrder: (searchParams.get('sortOrder') as any) || 'DESC',
      warehouseId: searchParams.get('warehouseId') ? Number(searchParams.get('warehouseId')) : null,
      shedId: searchParams.get('shedId') ? Number(searchParams.get('shedId')) : null,
      sectionId: searchParams.get('sectionId') ? Number(searchParams.get('sectionId')) : null,
    };
    setFilters(query);
    fetchUnloadingList(query);
  }, [searchParams, operationType, fetchUnloadingList]);

  const handleTableChange = (pagination: any, _filters: any, sorter: any) => {
    const nextFilters = {
      ...filters,
      page: pagination.current,
      limit: pagination.pageSize,
      sortBy: sorter.field || 'id',
      sortOrder: (sorter.order === 'ascend' ? 'ASC' : 'DESC') as 'ASC' | 'DESC',
    };
    setFilters(nextFilters);
    syncQuery(nextFilters);
  };

  const handleSearch = (value: string) => {
    const nextFilters = { ...filters, search: value, page: 1 };
    setFilters(nextFilters);
    syncQuery(nextFilters);
  };

  const handleDelete = async (id: number) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this record?',
      content: 'This action cannot be undone.',
      okText: 'Yes, Delete',
      okType: 'danger',
      cancelText: 'No',
      onOk: async () => {
        try {
          await VehicleUnloadingService.delete(id);
          toasts.success('Record deleted successfully');
          fetchUnloadingList(filters);
        } catch (error) {
          handleApiError(error, toasts);
        }
      },
    });
  };

  const columns = useMemo(
    () => [
      {
        title: <span className="whitespace-nowrap font-bold">Entry ID</span>,
        dataIndex: 'visitId',
        key: 'visitId',
        width: 150,
        ellipsis: true,
        sorter: true,
        render: (text: string, record: LoadingUnloading) => (
          <Tooltip title={text || record.vehicleEntry?.visitId || record.id}>
            <span className="font-semibold text-app-primary dark:text-emerald-400 truncate block">
              {text || record.vehicleEntry?.visitId || record.id}
            </span>
          </Tooltip>
        ),
      },
      {
        title: <span className="whitespace-nowrap font-bold">Vehicle No</span>,
        key: 'vehicleNumber',
        width: 140,
        render: (_: any, record: LoadingUnloading) => (
          <div className="flex items-center gap-2">
            <Truck size={14} className="text-app-muted dark:text-gray-400" />
            <span className="font-semibold text-[var(--color-app-text-primary)] dark:text-white">
              {record.vehicleEntry?.vehicle?.truckNumber || '-'}
            </span>
          </div>
        ),
      },
      {
        title: <span className="whitespace-nowrap font-bold">Warehouse</span>,
        key: 'warehouse',
        width: 180,
        ellipsis: true,
        render: (_: any, record: LoadingUnloading) => (
          <Tooltip
            title={
              (record.warehouse as any)?.warehouseName || (record.warehouse as any)?.name || '-'
            }
          >
            <div className="flex items-center gap-2 overflow-hidden">
              <Warehouse size={14} className="text-app-muted dark:text-gray-400 flex-shrink-0" />
              <span className="font-medium text-[var(--color-app-text-primary)] dark:text-white truncate">
                {(record.warehouse as any)?.warehouseName || (record.warehouse as any)?.name || '-'}
              </span>
            </div>
          </Tooltip>
        ),
      },
      {
        title: <span className="whitespace-nowrap font-bold">Shed</span>,
        key: 'shed',
        width: 120,
        ellipsis: true,
        render: (_: any, record: LoadingUnloading) => (
          <Tooltip title={(record.shed as any)?.shedName || (record.shed as any)?.name || '-'}>
            <span className="truncate block text-app-muted dark:text-gray-400 font-medium">
              {(record.shed as any)?.shedName || (record.shed as any)?.name || '-'}
            </span>
          </Tooltip>
        ),
      },
      {
        title: <span className="whitespace-nowrap font-bold">Section</span>,
        key: 'section',
        width: 150,
        ellipsis: true,
        render: (_: any, record: LoadingUnloading) => (
          <Tooltip
            title={(record.section as any)?.sectionName || (record.section as any)?.name || '-'}
          >
            <span className="truncate block text-app-muted dark:text-gray-400 font-medium">
              {(record.section as any)?.sectionName || (record.section as any)?.name || '-'}
            </span>
          </Tooltip>
        ),
      },
      {
        title: <span className="whitespace-nowrap font-bold">Material</span>,
        dataIndex: 'material',
        key: 'material',
        width: 130,
        render: (text: string, record: LoadingUnloading) => (
          <Tooltip title={text || record.commodity || '-'}>
            <Tag className="border-app-default bg-app-elevated text-app-muted font-semibold px-2.5 py-0.5 rounded-full truncate max-w-full m-0 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300">
              {text || record.commodity || '-'}
            </Tag>
          </Tooltip>
        ),
      },
      {
        title: <span className="whitespace-nowrap font-bold">Bora Count</span>,
        dataIndex: 'boraCount',
        key: 'boraCount',
        width: 110,
        align: 'center' as const,
        sorter: true,
        render: (val: number, record: LoadingUnloading) => (
          <span className="font-bold text-emerald-600 dark:text-emerald-400">
            {val || record.bagsMoved || 0}
          </span>
        ),
      },
      {
        title: <span className="whitespace-nowrap font-bold">Weight/Bora</span>,
        dataIndex: 'weightPerBora',
        key: 'weightPerBora',
        width: 120,
        align: 'center' as const,
        render: (val: number) => (
          <span className="text-app-muted dark:text-gray-400 font-medium text-xs">
            {val || 50} kg
          </span>
        ),
      },
      {
        title: <span className="whitespace-nowrap font-bold">Total Weight</span>,
        dataIndex: 'totalWeight',
        key: 'totalWeight',
        width: 150,
        sorter: true,
        render: (val: number) => (
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              {val?.toLocaleString() || 0}
            </span>
            <span className="text-[10px] text-app-muted dark:text-gray-500 uppercase font-bold">
              kg
            </span>
          </div>
        ),
      },
      {
        title: <span className="whitespace-nowrap font-bold">{personTitle}</span>,
        dataIndex: 'operatorName',
        key: 'operatorName',
        width: 160,
        sorter: true,
        render: (text: string, record: LoadingUnloading) => (
          <Tooltip title={text || record.workerName || record.operatorName || '-'}>
            <div className="flex items-center gap-2 whitespace-nowrap overflow-hidden">
              <User size={14} className="text-app-muted dark:text-gray-400 flex-shrink-0" />
              <span className="font-semibold text-[var(--color-app-text-primary)] dark:text-white truncate">
                {text || record.workerName || record.operatorName || '-'}
              </span>
            </div>
          </Tooltip>
        ),
      },
      {
        title: <span className="whitespace-nowrap font-bold">{opPrefix} Time</span>,
        dataIndex: 'operationTime',
        key: 'operationTime',
        width: 180,
        sorter: true,
        render: (date: string, record: LoadingUnloading) => (
          <div className="flex items-center gap-2.5 text-xs bg-app-elevated/50 dark:bg-gray-700/50 p-2 rounded-xl border border-app-default dark:border-gray-600 whitespace-nowrap">
            <div className="flex items-center gap-1.5 text-[var(--color-app-text-primary)] dark:text-white font-bold">
              <Calendar size={12} className="text-app-primary dark:text-emerald-400" />
              {dayjs(date || record.createdAt).format('DD MMM YYYY')}
            </div>
            <div className="h-3 w-[1px] bg-app-default dark:bg-gray-600" />
            <div className="flex items-center gap-1.5 text-app-muted dark:text-gray-400 font-semibold">
              <Clock size={12} />
              {dayjs(date || record.createdAt).format('hh:mm A')}
            </div>
          </div>
        ),
      },
      {
        title: <div className="text-right font-bold pr-4">Actions</div>,
        key: 'actions',
        width: 100,
        fixed: 'right' as const,
        render: (_: any, record: LoadingUnloading) => (
          <div className="flex w-full items-center justify-end">
            <RowActionsMenu
              entityLabel={`${labelPrefix} #${record.visitId || record.id}`}
              onEdit={() => router.push(`${pathname}/form/${record.id}`)}
              onDelete={() => handleDelete(record.id)}
            />
          </div>
        ),
      },
    ],
    [pathname, labelPrefix, opPrefix, personTitle, router, handleDelete],
  );

  return (
    <div className="space-y-4 sm:space-y-5">
      <section className="px-1 py-1 sm:px-0">
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
          <div className="flex items-center gap-2">
            <Button
              icon={<ReloadOutlined className={loading ? 'animate-spin' : ''} />}
              onClick={() => fetchUnloadingList(filters)}
              disabled={loading}
              className="h-11 rounded-xl border-app-default px-4 text-app-muted hover:!border-app-primary hover:!text-app-primary transition-all dark:border-gray-700 dark:text-gray-400 dark:hover:!border-gray-500 dark:hover:!text-white dark:bg-transparent"
            >
              Refresh
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => router.push(`${pathname}/form`)}
              className="flex h-11 items-center gap-2 rounded-xl border-none bg-app-primary px-6 font-semibold shadow-theme-sm hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              New {labelPrefix}
            </Button>
          </div>
        </div>
      </section>

      <VehicleFilter
        isFilterOpen={isFilterOpen}
        toggleFilter={() => setIsFilterOpen(!isFilterOpen)}
        initial={filters}
        onApply={next => {
          setFilters(next);
          syncQuery(next);
        }}
        loading={loading}
        type={operationType as any}
      />

      <section
        className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-xs dark:bg-gray-800 dark:border-gray-700"
        aria-busy={loading}
      >
        {loading && data.length === 0 ? (
          <div className="space-y-2 p-4 sm:p-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-11 animate-pulse rounded-lg border border-app-default bg-app-elevated dark:bg-gray-700 dark:border-gray-600"
              />
            ))}
          </div>
        ) : (
          <div className="warehouse-table-modern overflow-x-auto p-3 sm:p-4">
            <Table
              columns={columns as any}
              dataSource={data}
              rowKey="id"
              loading={loading && data.length > 0}
              scroll={{ x: 'max-content' }}
              size="middle"
              pagination={false}
              onChange={handleTableChange}
              className="app-table-refined"
              locale={{
                emptyText: (
                  <div className="py-10 text-center text-sm text-app-muted dark:text-gray-400">
                    No {labelPrefix.toLowerCase()} records found.
                  </div>
                ),
              }}
            />
          </div>
        )}

        {data.length > 0 && (
          <div className="border-t border-app-default px-4 py-3 sm:px-5 dark:border-gray-700">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-app-muted dark:text-gray-400">
                Showing {((filters.page || 1) - 1) * (filters.limit || 10) + 1}-
                {Math.min((filters.page || 1) * (filters.limit || 10), total)} of {total}
              </p>
              <Pagination
                current={filters.page}
                pageSize={filters.limit}
                total={total}
                onChange={(page, limit) => {
                  const nextFilters = { ...filters, page, limit };
                  setFilters(nextFilters);
                  syncQuery(nextFilters);
                }}
                showSizeChanger={true}
                className="app-pagination-modern"
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default VehicleUnloadingList;
