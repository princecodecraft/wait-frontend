'use client';
import { Table, Button, Input, Card, Modal, Spin, Tooltip, Pagination } from 'antd';
import { useMemo, useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { ReloadOutlined, PlusOutlined } from '@ant-design/icons';
import { Truck, DoorOpen, UserCheck, Clock, Calendar, FileText } from 'lucide-react';
import { toasts } from '@/hooks/useToast';
import { handleApiError } from '@/lib/http/handleApiError';
import dayjs from 'dayjs';
import RowActionsMenu from '@/components/common/RowActionsMenu';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';

const VehicleExitList = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any[]>([]);
  const [total, setTotal] = useState(0);

  const [filters, setFilters] = useState({
    search: '',
    page: 1,
    limit: 10,
    sortBy: 'id',
    sortOrder: 'DESC',
  });

  const fetchExitList = useCallback(async (query: any) => {
    setLoading(true);
    try {
      const res = await axiosClient.get(API_ENDPOINTS.VEHICLE_GATE_EXIT, {
        params: query,
      });
      const payload = res.data?.data;
      // In gate-out list, data is often just the results
      setData(payload || []);
      setTotal(payload?.length || 0); // Backend findAll doesn't seem to paginate yet
    } catch (error) {
      handleApiError(error, toasts);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const query = {
      search: searchParams.get('search') || '',
      page: Number(searchParams.get('page')) || 1,
      limit: Number(searchParams.get('limit')) || 10,
      sortBy: searchParams.get('sortBy') || 'id',
      sortOrder: (searchParams.get('sortOrder') as any) || 'DESC',
    };
    setFilters(query);
    fetchExitList(query);
  }, [searchParams, fetchExitList]);

  const syncQuery = useCallback(
    (nextFilters: any) => {
      const params = new URLSearchParams();
      if (nextFilters.page !== 1) params.set('page', String(nextFilters.page));
      if (nextFilters.limit !== 10) params.set('limit', String(nextFilters.limit));
      if (nextFilters.search) params.set('search', nextFilters.search);
      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname);
    },
    [router, pathname],
  );

  const columns = useMemo(
    () => [
      {
        title: <span className="font-bold">Entry ID</span>,
        key: 'visitId',
        width: 150,
        render: (_: any, record: any) => (
          <span className="font-semibold text-app-primary">
            {record.vehicleEntry?.visitId || record.visitId}
          </span>
        ),
      },
      {
        title: <span className="font-bold">Vehicle Number</span>,
        key: 'vehicleNumber',
        width: 160,
        render: (_: any, record: any) => (
          <div className="flex items-center gap-2">
            <Truck size={14} className="text-app-muted" />
            <span className="font-semibold">
              {record.vehicleEntry?.vehicle?.truckNumber || '-'}
            </span>
          </div>
        ),
      },
      {
        title: <span className="font-bold">Exit Gate</span>,
        key: 'exitGate',
        width: 150,
        render: (_: any, record: any) => (
          <div className="flex items-center gap-2">
            <DoorOpen size={14} className="text-app-muted" />
            <span>{record.exitGate?.gateName || '-'}</span>
          </div>
        )
      },
      {
        title: <span className="font-bold">Verified By</span>,
        dataIndex: 'verifiedBy',
        key: 'verifiedBy',
        width: 160,
        render: (text: string) => (
          <div className="flex items-center gap-2">
            <UserCheck size={14} className="text-app-muted" />
            <span className="font-medium">{text || '-'}</span>
          </div>
        ),
      },
      {
        title: <span className="font-bold">Exit Time</span>,
        dataIndex: 'exitTime',
        key: 'exitTime',
        width: 180,
        render: (date: string) => (
          <div className="flex items-center gap-2 text-xs">
            <Calendar size={12} className="text-app-primary" />
            {date ? dayjs(date).format('DD MMM YYYY, hh:mm A') : '-'}
          </div>
        ),
      },
      {
        title: <div className="text-right font-bold pr-4">Actions</div>,
        key: 'actions',
        width: 80,
        fixed: 'right' as const,
        render: (_: any, record: any) => (
          <div className="flex justify-end">
            <RowActionsMenu
              entityLabel={`Vehicle Exit #${record.visitId || record.id}`}
              onView={() => router.push(`${pathname}/form/${record.id}`)}
              onEdit={() => router.push(`${pathname}/form/${record.id}`)}
            />
          </div>
        ),
      },
    ],
    [router, pathname],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input.Search
          placeholder="Search by Entry ID or Vehicle..."
          className="h-11 max-w-md rounded-xl"
          onSearch={val => syncQuery({ ...filters, search: val, page: 1 })}
          allowClear
        />
        <div className="flex gap-2">
          <Button
            icon={<ReloadOutlined className={loading ? 'animate-spin' : ''} />}
            onClick={() => fetchExitList(filters)}
            className="h-11 rounded-xl"
          >
            Refresh
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push(`${pathname}/form`)}
            className="h-11 rounded-xl bg-app-primary border-none font-bold"
          >
            Record Exit
          </Button>
        </div>
      </div>

      <Card className="rounded-2xl border-app-default shadow-theme-xs">
        <Table
          columns={columns as any}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={false}
          scroll={{ x: 'max-content' }}
          className="app-table-refined"
        />
        {total > 0 && (
          <div className="mt-4 flex items-center justify-between">
             <p className="text-sm text-app-muted">
              Showing {((filters.page || 1) - 1) * (filters.limit || 10) + 1}-
              {Math.min((filters.page || 1) * (filters.limit || 10), total)} of {total}
            </p>
            <Pagination
              current={filters.page}
              pageSize={filters.limit}
              total={total}
              onChange={(page, limit) => syncQuery({ ...filters, page, limit })}
              showSizeChanger
            />
          </div>
        )}
      </Card>
    </div>
  );
};

export default VehicleExitList;
