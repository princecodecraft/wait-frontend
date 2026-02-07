'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Table, Tag, Button, Space, Spin, Pagination } from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  EyeOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import VehicleFilter, { VehicleFilterValues } from './VehicleFilter';
import { VehicleService } from '@/services/vehicles/vehicle.service';
import { Vehicle, VehicleQuery } from '@/types/vehicle.types';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';

const defaultFilters: VehicleFilterValues = {
  search: '',
  model: '',
  updateType: '',
  sortBy: '',
  sortOrder: 'DESC',
  limit: 10,
};

const VehicleList = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState<VehicleFilterValues>(defaultFilters);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    data: Vehicle[];
    total: number;
    page: number;
    limit: number;
  }>({
    data: [],
    total: 0,
    page: 1,
    limit: 10,
  });
  const safePage = Number(result.page) || 1;
  const safeLimit = Number(result.limit) || Number(filters.limit) || 10;
  const safeTotal = Number(result.total) || 0;
  const start = safeTotal === 0 ? 0 : (safePage - 1) * safeLimit + 1;
  const end = safeTotal === 0 ? 0 : Math.min(safePage * safeLimit, safeTotal);

  useEffect(() => {
    const obj: Partial<VehicleFilterValues> = {};
    ['search', 'model', 'updateType', 'sortBy', 'sortOrder'].forEach(k => {
      const v = searchParams.get(k);
      if (v !== null) (obj as any)[k] = v;
    });
    const limit = searchParams.get('limit');
    const pageQ = searchParams.get('page');
    setFilters(prev => ({ ...prev, ...obj, limit: limit ? Number(limit) : prev.limit }));
    setPage(pageQ ? Number(pageQ) : 1);
  }, [searchParams]);

  const syncQuery = (f: VehicleFilterValues, p: number) => {
    const params = new URLSearchParams();
    Object.entries(f).forEach(([k, v]) => {
      if (v !== '' && v !== null && !(k === 'limit' && v === 10)) params.set(k, String(v));
    });
    if (p !== 1) params.set('page', String(p));
    router.replace(`${pathname}?${params.toString()}`);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const query: VehicleQuery = {
        page,
        limit: filters.limit,
        search: filters.search || undefined,
        model: filters.model || undefined,
        updateType: (filters.updateType as any) || undefined,
        sortBy: (filters.sortBy || undefined) as any,
        sortOrder: (filters.sortOrder || undefined) as any,
      };
      const res = await VehicleService.fetchList(query);
      setResult({
        data: res.data || [],
        total: res.total || 0,
        page: res.page || 1,
        limit: res.limit || filters.limit,
      });
    } catch (e) {
      handleApiError(e, toasts);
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

  const columns = useMemo(
    () => [
      {
        title: 'Truck Number',
        dataIndex: 'truckNumber',
        key: 'truckNumber',
        render: (text: string) => (
          <span className="font-semibold text-[var(--color-app-text-primary)]">{text}</span>
        ),
      },
      {
        title: 'Make',
        dataIndex: 'make',
        key: 'make',
        render: (v: string) => v || '-',
      },
      {
        title: 'Model',
        dataIndex: 'model',
        key: 'model',
        render: (v: string) => v || '-',
      },
      {
        title: 'Capacity (MT)',
        dataIndex: 'maxCapacity',
        key: 'maxCapacity',
        render: (v: number) => (v ? v.toFixed(2) : '-'),
      },
      {
        title: 'Added Type',
        dataIndex: 'updateType',
        key: 'updateType',
        render: (v: string) => <Tag color="blue">{v}</Tag>,
      },
      {
        title: 'Active',
        key: 'isActive',
        dataIndex: 'isActive',
        render: (active: boolean) => (
          <Tag color={active ? 'green' : 'red'}>{active ? 'Active' : 'Inactive'}</Tag>
        ),
      },
      {
        title: 'Actions',
        key: 'actions',
        render: (_: any, r: Vehicle) => (
          <Space>
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => router.push(`/admin/vehicles/form/${r.id}`)}
            />
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => router.push(`/admin/vehicles/form/${r.id}?edit=1`)}
            />
            <Button
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={async () => {
                try {
                  const ok = await VehicleService.delete(r.id);
                  if (ok) {
                    toasts.success('Vehicle deleted');
                    fetchData();
                  } else {
                    toasts.error('Delete failed');
                  }
                } catch (e) {
                  handleApiError(e, toasts);
                }
              }}
            />
          </Space>
        ),
      },
    ],
    [router, fetchData],
  );

  return (
    <div className="flex flex-col gap-4">
      <VehicleFilter
        isFilterOpen={isFilterOpen}
        toggleFilter={() => setIsFilterOpen(!isFilterOpen)}
        initial={filters}
        onApply={handleApplyFilters}
        loading={loading}
      />
      <div className="flex justify-between items-center">
        <div className="text-sm text-app-muted">
          Showing {start}-{end} of {safeTotal}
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
            onClick={() => router.push('/admin/vehicles/form')}
            className="!border-none !bg-[var(--color-app-primary)] hover:!bg-[var(--color-app-secondary)]"
          >
            Add Vehicle
          </Button>
        </div>
      </div>
      <div className="rounded-xl border border-app-default bg-app-surface p-4 shadow-theme-xs">
        {loading ? (
          <div className="flex justify-center py-10">
            <Spin size="large" />
          </div>
        ) : (
          <>
            <Table
              rowKey="id"
              dataSource={result.data}
              columns={columns as any}
              pagination={false}
              size="small"
            />
            <div className="flex justify-end mt-4">
              <Pagination
                current={page}
                pageSize={result.limit}
                total={result.total}
                onChange={handlePageChange}
                showSizeChanger={false}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default VehicleList;
