'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Table, Tag, Button, Space, Spin, Pagination } from 'antd';
import {
  DeleteOutlined,
  EyeOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { Modal } from 'antd';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import CameraFilter, { CameraFilterValues } from './CameraFilter';
import { CameraDeviceService } from '@/services/cameras/camera.service';
import { StreamingService } from '@/services/streaming/streaming.service';
import { CameraDevice, CameraDeviceQuery } from '@/types/camera.types';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';

const defaultFilters: CameraFilterValues = {
  search: '',
  deviceType: '',
  isActive: '',
  sortBy: '',
  sortOrder: 'DESC',
  limit: 10,
};

const CameraList = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [filters, setFilters] = useState<CameraFilterValues>(defaultFilters);
  const [page, setPage] = useState<number>(1);
  const [data, setData] = useState<CameraDevice[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  useEffect(() => {
    const f: CameraFilterValues = { ...defaultFilters };
    f.search = searchParams.get('search') || '';
    f.deviceType = searchParams.get('deviceType') || '';
    const isActiveParam = searchParams.get('isActive');
    f.isActive = isActiveParam === 'true' ? true : isActiveParam === 'false' ? false : '';
    f.sortBy = searchParams.get('sortBy') || '';
    f.sortOrder = searchParams.get('sortOrder') || 'DESC';
    f.limit = Number(searchParams.get('limit')) || 10;
    setFilters(f);
    setPage(Number(searchParams.get('page')) || 1);
  }, [searchParams]);

  const syncQuery = useCallback(
    (f: CameraFilterValues, p: number) => {
      const sp = new URLSearchParams();
      if (f.search) sp.set('search', f.search);
      if (f.deviceType) sp.set('deviceType', f.deviceType);
      if (typeof f.isActive === 'boolean') {
        sp.set('isActive', f.isActive ? 'true' : 'false');
      }
      if (f.sortBy) sp.set('sortBy', f.sortBy);
      if (f.sortOrder) sp.set('sortOrder', f.sortOrder);
      if (f.limit !== defaultFilters.limit) sp.set('limit', String(f.limit));
      sp.set('page', String(p));
      router.replace(`${pathname}?${sp.toString()}`);
    },
    [router, pathname],
  );

  const fetchData = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      try {
        const query: CameraDeviceQuery = {
          page,
          limit: filters.limit,
          search: filters.search || undefined,
          deviceType: filters.deviceType || undefined,
          isActive:
            filters.isActive === true ? true : filters.isActive === false ? false : undefined,
          sortBy: filters.sortBy || undefined,
          sortOrder: filters.sortOrder as 'ASC' | 'DESC' | undefined,
        };
        const res = await CameraDeviceService.fetchList(query, signal);
        setData(res.data);
        setTotal(res.total);
      } catch (e: any) {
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
    const controller = new AbortController();
    fetchData(controller.signal);
    return () => controller.abort();
  }, [fetchData]);

  const handleApplyFilters = (v: CameraFilterValues) => {
    setFilters(v);
    setPage(1);
    syncQuery(v, 1);
  };

  const handlePageChange = (p: number) => {
    setPage(p);
    syncQuery(filters, p);
  };
  const handleDelete = useCallback(
    (record: CameraDevice) => {
      Modal.confirm({
        title: 'Delete Camera',
        icon: <ExclamationCircleOutlined />,
        content: (
          <span>
            Are you sure you want to delete camera
            <b className="mx-1">{record.deviceName}</b>?
          </span>
        ),
        okText: 'Delete',
        okType: 'danger',
        cancelText: 'Cancel',
        async onOk() {
          try {
            setLoading(true);

            // 1️⃣ delete streaming
            try {
              await StreamingService.deleteStream(record.deviceName);
            } catch (e) {
              console.warn('Streaming delete failed, continuing camera delete');
            }

            // 2️⃣ delete camera from backend
            await CameraDeviceService.delete(record.id);

            toasts.success('Camera & stream deleted successfully');
            fetchData();
          } catch (e: any) {
            handleApiError(e, toasts);
          } finally {
            setLoading(false);
          }
        },
      });
    },
    [fetchData],
  );

  const columns = useMemo(
    () => [
      {
        title: 'Name',
        dataIndex: 'deviceName',
        key: 'deviceName',
        render: (text: string) => <span className="font-medium">{text}</span>,
      },
      {
        title: 'Code',
        dataIndex: 'deviceCode',
        key: 'deviceCode',
      },
      {
        title: 'Type',
        dataIndex: 'deviceType',
        key: 'deviceType',
        render: (v: string) => <Tag color="blue">{v}</Tag>,
      },
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (v: string, r: CameraDevice) => (
          <Tag color={r.isActive ? 'green' : 'red'}>
            {v || (r.isActive ? 'Active' : 'Inactive')}
          </Tag>
        ),
      },
      {
        title: 'Last Heartbeat',
        dataIndex: 'lastHeartbeat',
        key: 'lastHeartbeat',
        render: (v: string) => (v ? new Date(v).toLocaleString() : '-'),
      },
      {
        title: 'Firmware',
        dataIndex: 'firmwareVersion',
        key: 'firmwareVersion',
        render: (v: string) => v || '-',
      },
      {
        title: 'Actions',
        key: 'actions',
        render: (_: any, record: CameraDevice) => (
          <Space>
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => router.push(`/admin/cameras/form/${record.id}`)}
            >
              View
            </Button>
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => router.push(`/admin/cameras/form/${record.id}`)}
            >
              Edit
            </Button>
            <Button size="small" icon={<DeleteOutlined />} onClick={() => handleDelete(record)}>
              Delete
            </Button>
          </Space>
        ),
      },
    ],
    [handleDelete, router],
  );

  const safePage = Number(page) || 1;
  const safeLimit = Number(filters.limit) || 10;
  const safeTotal = Number(total) || 0;
  const start = safeTotal === 0 ? 0 : (safePage - 1) * safeLimit + 1;
  const end = safeTotal === 0 ? 0 : Math.min(safePage * safeLimit, safeTotal);

  return (
    <div className="space-y-4">
      <CameraFilter
        isFilterOpen={filterOpen}
        toggleFilter={() => setFilterOpen(o => !o)}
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
            onClick={() => router.push('/admin/cameras/form')}
            className="!border-none !bg-[var(--color-app-primary)] hover:!bg-[var(--color-app-secondary)]"
          >
            Add Device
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
              dataSource={data}
              columns={columns}
              rowKey="id"
              pagination={false}
              size="middle"
            />
            <div className="flex justify-end mt-4">
              <Pagination
                current={page}
                pageSize={filters.limit}
                total={total}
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

export default CameraList;
