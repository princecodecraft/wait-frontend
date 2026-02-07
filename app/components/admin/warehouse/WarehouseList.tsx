'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Table, Tag, Button, Space, Spin, Pagination } from 'antd';
import {
  EyeOutlined,
  EditOutlined,
  // DeleteOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import WarehouseFilter, { WarehouseFilterValues } from './WarehouseFilter';
import {
  WarehouseService,
  // WarehouseListResult,
  Warehouse,
} from '@/services/warehouse/warehouse.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';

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

const WarehouseList = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [filters, setFilters] = useState<WarehouseFilterValues>(defaultFilters);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>({
    data: [],
    total: 0,
    page: 1,
    limit: defaultFilters.limit,
    totalPages: 0,
  });
  const [isFilterOpen, setIsFilterOpen] = useState(false);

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
      const query: any = {
        page: page,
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
      setResult(res);
    } catch (e) {
      handleApiError(e, toasts);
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

  const columns = useMemo(
    () => [
      {
        title: 'Name',
        dataIndex: 'warehouseName',
        key: 'warehouseName',
        render: (text: string) => <span className="font-medium">{text}</span>,
      },
      {
        title: 'Code',
        dataIndex: 'warehouseCode',
        key: 'warehouseCode',
      },
      {
        title: 'Type',
        dataIndex: 'warehouseType',
        key: 'warehouseType',
        render: (v: string) => <Tag color="blue">{v}</Tag>,
      },
      {
        title: 'Storage (MT)',
        dataIndex: 'storageCapacity',
        key: 'storageCapacity',
        render: (v: number) => (v ? v : '-'),
      },
      {
        title: 'Bags Present',
        dataIndex: 'bagsPresent',
        key: 'bagsPresent',
        render: (v: number) => (v ? v : '-'),
      },
      {
        title: 'Max Bags',
        dataIndex: 'maxCapacityBags',
        key: 'maxCapacityBags',
        render: (v: number) => (v ? v : '-'),
      },
      {
        title: 'Active',
        key: 'active',
        render: (_: any, r: Warehouse) => {
          const active = true;
          return <Tag color={active ? 'green' : 'red'}>{active ? 'Active' : 'Inactive'}</Tag>;
        },
      },
      {
        title: 'Actions',
        key: 'actions',
        fixed: 'right',
        render: (_: any, record: Warehouse) => (
          <Space>
            {/* <Button
              icon={<EyeOutlined />}
              size="small"
              onClick={() => router.push(`/admin/warehouse/${record.id}`)}
            /> */}
            <Button
              icon={<EditOutlined />}
              size="small"
              onClick={() => router.push(`/admin/warehouse/form/${record.id}`)}
            />
            {/* <Button
              icon={<DeleteOutlined />}
              danger
              size="small"
              onClick={() => toasts.error('Delete not implemented')}
            /> */}
          </Space>
        ),
      },
    ],
    [router],
  );

  return (
    <div className="space-y-4">
      <WarehouseFilter
        isFilterOpen={isFilterOpen}
        toggleFilter={() => setIsFilterOpen(p => !p)}
        initial={filters}
        onApply={handleApplyFilters}
        loading={loading}
      />
      <div className="flex justify-between items-center">
        <div className="text-sm text-app-muted">
          Showing {(result.page - 1) * result.limit + 1}-
          {Math.min(result.page * result.limit, result.total)} of {result.total}
        </div>
        <div className="flex gap-2">
          <Button
            icon={<ReloadOutlined />}
            onClick={() => fetchData()}
            disabled={loading}
            className="!border-app-default !text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-app-primary"
          >
            Refresh
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push('/admin/warehouse/form')}
            className="!border-none !bg-[var(--color-app-primary)] hover:!bg-[var(--color-app-secondary)]"
          >
            Add Warehouse
          </Button>
        </div>
      </div>
      <div className="rounded-xl border border-app-default bg-app-surface p-3 shadow-theme-xs">
        <Spin spinning={loading}>
          <Table
            columns={columns as any}
            dataSource={result.data}
            rowKey="id"
            pagination={false}
            scroll={{ x: 'max-content' }}
            size="middle"
          />
        </Spin>
        <div className="flex justify-end pt-4">
          <Pagination
            current={page}
            pageSize={filters.limit}
            total={result.total}
            onChange={handlePageChange}
            showSizeChanger={false}
          />
        </div>
      </div>
    </div>
  );
};

export default WarehouseList;
