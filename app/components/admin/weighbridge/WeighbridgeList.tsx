'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Modal, Pagination, Table, Tag } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { WeighbridgeService } from '@/services/vehicles/weighbridge.service';
import { WeightVerification, WeighbridgeQuery } from '@/types/weighbridge.types';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';
import RowActionsMenu from '@/components/common/RowActionsMenu';
import { Truck } from 'lucide-react';

const defaultFilters: any = {
  search: '',
  limit: 10,
};

const WeighbridgeList = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [filters, setFilters] = useState<any>(defaultFilters);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<WeightVerification[]>([]);
  const [total, setTotal] = useState(0);
  const [modal, contextHolder] = Modal.useModal();

  useEffect(() => {
    const getNum = (key: string) => {
      const value = searchParams.get(key);
      if (!value) return null;
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : null;
    };
    const getStr = (key: string) => searchParams.get(key) || '';

    setFilters({
      search: getStr('search'),
      limit: getNum('limit') || 10,
    });
    setPage(getNum('page') || 1);
  }, [searchParams]);

  const fetchData = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      try {
        const query: WeighbridgeQuery = {
          page,
          limit: filters.limit,
          search: filters.search || undefined,
        };
        const res = await WeighbridgeService.fetchList(query);
        setData(res.data || []);
        setTotal(res.total || 0);
      } catch (e) {
        if (!isCanceledError(e)) {
          handleApiError(e, toasts);
        }
      } finally {
        setLoading(false);
      }
    },
    [filters, page],
  );

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handlePageChange = (nextPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(nextPage));
    router.replace(`${pathname}?${params.toString()}`);
  };

  const columns = useMemo(
    () => [
      {
        title: 'Vehicle No',
        key: 'vehicleNumber',
        render: (_: any, record: WeightVerification) => (
          <span className="font-semibold text-[var(--color-app-text-primary)]">
            {record.vehicleEntry?.vehicle?.truckNumber || '-'}
          </span>
        ),
      },
      {
        title: 'Entry ID',
        key: 'visitId',
        render: (_: any, record: WeightVerification) => (
          <span className="text-app-muted font-medium">
            #{record.vehicleEntry?.visitId || record.vehicleEntry?.id}
          </span>
        ),
      },
      {
        title: 'Gross (kg)',
        dataIndex: 'loadedWeight',
        key: 'loadedWeight',
        render: (value: number) => (
          <span className="font-medium text-app-success">{Number(value).toLocaleString()}</span>
        ),
      },
      {
        title: 'Tare (kg)',
        dataIndex: 'emptyVehicleWeight',
        key: 'emptyVehicleWeight',
        render: (value: number) => (
          <span className="font-medium text-app-error">{Number(value).toLocaleString()}</span>
        ),
      },
      {
        title: 'Net (kg)',
        dataIndex: 'netWeight',
        key: 'netWeight',
        render: (value: number) => (
          <span className="font-bold text-app-primary">{Number(value).toLocaleString()}</span>
        ),
      },
      {
        title: 'Weighbridge Operator',
        dataIndex: 'wbStation',
        key: 'wbStation',
      },
      {
        title: 'Weight Date Time',
        dataIndex: 'createdAt',
        key: 'createdAt',
        render: (value: string) => (value ? new Date(value).toLocaleString() : '-'),
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 80,
        render: (_: unknown, record: WeightVerification) => (
          <div className="flex w-full items-center justify-end">
            <RowActionsMenu
              entityLabel="weighbridge record"
              onEdit={() => router.push(`/admin/vehicle-weightbridge/form/${record.id}`)}
              onDelete={async () => {
                modal.confirm({
                  title: 'Delete Weighbridge Record',
                  content: 'Are you sure you want to delete this weighbridge record?',
                  okText: 'Delete',
                  okType: 'danger',
                  onOk: async () => {
                    try {
                      await WeighbridgeService.delete(record.id);
                      toasts.success('Record deleted successfully');
                      fetchData();
                    } catch (e) {
                      handleApiError(e, toasts);
                    }
                  },
                });
              }}
            />
          </div>
        ),
      },
    ],
    [fetchData, modal, router],
  );

  return (
    <div className="space-y-4 sm:space-y-5">
      {contextHolder}
      <section className="px-1 py-1 sm:px-0">
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          <Button
            icon={<ReloadOutlined className={loading ? 'animate-spin' : ''} />}
            onClick={() => fetchData()}
            disabled={loading}
            className="h-9 rounded-xl border-app-default px-4 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)]"
          >
            Refresh
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push('/admin/vehicle-weightbridge/form')}
            className="flex h-9 items-center gap-2 rounded-xl border-none bg-app-primary px-6 font-semibold shadow-theme-sm hover:!bg-[var(--color-app-secondary)]"
          >
            Add New Record
          </Button>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-xs dark:bg-gray-800 dark:border-gray-700">
        <div className="warehouse-table-modern overflow-x-auto p-1 sm:p-2">
          <Table
            rowKey="id"
            dataSource={data}
            columns={columns as any}
            loading={loading}
            pagination={false}
            scroll={{ x: 'max-content' }}
            size="middle"
            locale={{
              emptyText: (
                <div className="py-10 text-center text-sm text-app-muted" role="status">
                  No weighbridge records found.
                </div>
              ),
            }}
          />
        </div>
        <div className="border-t border-app-default px-4 py-3 sm:px-5 dark:border-gray-700">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-app-muted" role="status">
              Showing {(page - 1) * filters.limit + 1}-{Math.min(page * filters.limit, total)} of{' '}
              {total}
            </p>
            <Pagination
              current={page}
              pageSize={filters.limit}
              total={total}
              onChange={handlePageChange}
              showSizeChanger={false}
            />
          </div>
        </div>
      </section>
    </div>
  );
};

export default WeighbridgeList;
