'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Modal, Pagination, Table } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { VehicleEntryService } from '@/services/vehicles/vehicle-entry.service';
import { VehicleEntry, VehicleEntryQuery } from '@/types/vehicle-entry.types';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';
import RowActionsMenu from '@/components/common/RowActionsMenu';
import { LogIn, FileText, User, Truck, Calendar } from 'lucide-react';

const defaultFilters: any = {
  search: '',
  limit: 10,
};

const VehicleEntryList = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [filters, setFilters] = useState<any>(defaultFilters);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<VehicleEntry[]>([]);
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
        const query: VehicleEntryQuery = {
          page,
          limit: filters.limit,
          search: filters.search || undefined,
        };
        const res = await VehicleEntryService.fetchList(query);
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
        title: 'Challan No',
        dataIndex: 'challanNo',
        key: 'challanNo',
        render: (value: string) => (
          <span className="font-semibold text-[var(--color-app-text-primary)]">{value || '-'}</span>
        ),
      },
      {
        title: 'Vehicle',
        dataIndex: ['vehicle', 'truckNumber'],
        key: 'vehicle',
        render: (value: string) => <span className="font-medium">{value || '-'}</span>,
      },
      {
        title: 'Driver',
        key: 'driver',
        render: (_: any, record: VehicleEntry) => (
          <div className="flex flex-col text-theme-xs">
            <span className="font-medium text-[var(--color-app-text-primary)]">
              {record.driverName}
            </span>
            <span className="text-app-muted">{record.driverMobile}</span>
          </div>
        ),
      },
      {
        title: 'Transporter',
        dataIndex: 'transporterName',
        key: 'transporterName',
      },
      {
        title: 'Material',
        dataIndex: 'materialName',
        key: 'materialName',
      },
      {
        title: 'Warehouse / Shed',
        key: 'location',
        render: (_: any, record: VehicleEntry) => (
          <div className="flex flex-col text-theme-xs">
            <span className="font-medium">{record.warehouse?.warehouseName || '-'}</span>
            <span className="text-app-muted">{record.shed?.shedName || '-'}</span>
          </div>
        ),
      },
      {
        title: 'Gate',
        dataIndex: ['entryGate', 'gateName'],
        key: 'entryGate',
      },
      {
        title: 'Entry Time',
        dataIndex: 'entryTime',
        key: 'entryTime',
        render: (value: string) => (value ? new Date(value).toLocaleString() : '-'),
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 80,
        render: (_: unknown, record: VehicleEntry) => (
          <div className="flex w-full items-center justify-end">
            <RowActionsMenu
              entityLabel="entry"
              onEdit={() => router.push(`/admin/vehicle-entry/form/${record.id}`)}
              onDelete={async () => {
                modal.confirm({
                  title: 'Delete Entry',
                  content: 'Are you sure you want to delete this vehicle entry record?',
                  okText: 'Delete',
                  okType: 'danger',
                  onOk: async () => {
                    try {
                      await VehicleEntryService.delete(record.id);
                      toasts.success('Entry deleted successfully');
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
            onClick={() => router.push('/admin/vehicle-entry/form')}
            className="flex h-9 items-center gap-2 rounded-xl border-none bg-app-primary px-6 font-semibold shadow-theme-sm hover:!bg-[var(--color-app-secondary)]"
          >
            Add New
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
                  No vehicle entries found.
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

export default VehicleEntryList;
