'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Table, Button, Space, Spin, Pagination } from 'antd';
import { EyeOutlined, EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import WarehouseConfigFilter, { WarehouseConfigFilterValues } from './WarehouseConfigFilter';
import {
  WarehouseConfigService,
  WarehouseConfig,
} from '@/services/warehouse/warehouse-config.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';

const defaultFilters: WarehouseConfigFilterValues = {
  search: '',
  sortBy: '',
  sortOrder: 'DESC',
  limit: 10,
  warehouseId: null,
};

const WarehouseConfigList = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [filters, setFilters] = useState<WarehouseConfigFilterValues>(defaultFilters);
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
    [router, pathname],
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

  const handleApplyFilters = (v: WarehouseConfigFilterValues) => {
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
        title: 'ID',
        dataIndex: 'id',
        key: 'id',
        width: 80,
      },
      {
        title: 'Warehouse ID',
        dataIndex: 'warehouseId',
        key: 'warehouseId',
        render: (v: number, r: any) => r.warehouse?.warehouseName || r.warehouseName || v, // Show name if available
      },
      {
        title: 'DB Host',
        dataIndex: 'dbHost',
        key: 'dbHost',
      },
      {
        title: 'DB Name',
        dataIndex: 'dbName',
        key: 'dbName',
      },
      {
        title: 'DB User',
        dataIndex: 'dbUsername',
        key: 'dbUsername',
      },
      {
        title: 'Actions',
        key: 'actions',
        fixed: 'right',
        render: (_: any, record: WarehouseConfig) => (
          <Space>
            <Button
              icon={<EyeOutlined />}
              size="small"
              onClick={() => router.push(`/admin/warehouse-config/${record.id}`)}
            />
            <Button
              icon={<EditOutlined />}
              size="small"
              onClick={() => router.push(`/admin/warehouse-config/form/${record.id}`)}
            />
          </Space>
        ),
      },
    ],
    [router],
  );

  return (
    <div className="space-y-4">
      <WarehouseConfigFilter
        isFilterOpen={isFilterOpen}
        toggleFilter={() => setIsFilterOpen(p => !p)}
        initial={filters}
        onApply={handleApplyFilters}
        loading={loading}
      />
      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-600">
          Showing {(result.page - 1) * result.limit + 1}-
          {Math.min(result.page * result.limit, result.total)} of {result.total}
        </div>
        <div className="flex gap-2">
          <Button
            icon={<ReloadOutlined />}
            onClick={() => fetchData()}
            disabled={loading}
            className="!border-gray-300"
          >
            Refresh
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push('/admin/warehouse-config/form')}
            className="!bg-secondary hover:!bg-primary !border-none"
          >
            Add Config
          </Button>
        </div>
      </div>
      <div className="bg-white rounded-md p-3 border border-gray-200">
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

export default WarehouseConfigList;
