'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { Button, Modal, Pagination, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useRouter } from 'next/navigation';
import { ExclamationCircleOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';

import {
  DeviceLocation,
  DeviceLocationService,
} from '@/services/deviceLocation/deviceLocation.service';
import { toasts } from '@/hooks/useToast';
import { handleApiError } from '@/lib/http/handleApiError';
import RowActionsMenu from '@/components/common/RowActionsMenu';

const DeviceLocationList = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<DeviceLocation[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await DeviceLocationService.fetchList({
        page: currentPage,
        limit: pageSize,
      });
      setData(res.data || []);
      setTotal(res.total || 0);
    } catch (error) {
      handleApiError(error, toasts);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = useCallback(
    (record: DeviceLocation) => {
      Modal.confirm({
        title: 'Delete Device Location',
        icon: <ExclamationCircleOutlined />,
        content: (
          <span>
            Are you sure you want to delete location
            <b className="mx-1">{record.location}</b>?
          </span>
        ),
        okText: 'Delete',
        okType: 'danger',
        cancelText: 'Cancel',
        async onOk() {
          try {
            await DeviceLocationService.delete(record.id);
            toasts.success('Device location deleted successfully');
            await fetchData();
          } catch (error) {
            handleApiError(error, toasts);
          }
        },
      });
    },
    [fetchData],
  );

  const columns: ColumnsType<DeviceLocation> = useMemo(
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
        key: 'warehouse',
        render: (_: unknown, record) => {
          const name = record.warehouse?.warehouseName;
          const id = record.warehouse?.id || record.warehouse_id || record.warehouseId;
          return (
            <span className="font-semibold text-[var(--color-app-text-primary)]">
              {name || (id ? `ID: ${id}` : '-')}
            </span>
          );
        },
      },
      {
        title: 'Location',
        dataIndex: 'location',
        key: 'location',
        render: (value: string) => (
          <span className="inline-flex rounded-full border border-info-200 bg-info-50 px-2.5 py-1 text-theme-xs font-semibold text-[var(--color-app-status-info)]">
            {value || '-'}
          </span>
        ),
      },
      {
        title: 'Floor',
        dataIndex: 'floorNumber',
        key: 'floorNumber',
        render: (value: number | null) => <span className="text-app-muted">{value ?? '-'}</span>,
      },
      {
        title: 'Section',
        dataIndex: 'section',
        key: 'section',
        render: (value: string) => <span className="text-app-muted">{value || '-'}</span>,
      },
      {
        title: 'Mounting',
        dataIndex: 'mountingType',
        key: 'mountingType',
        render: (value: string) => (
          <span className="inline-flex rounded-full border border-app-default bg-app-elevated px-2.5 py-1 text-theme-xs font-semibold text-app-muted">
            {value || '-'}
          </span>
        ),
      },
      {
        title: 'View',
        dataIndex: 'viewDirection',
        key: 'viewDirection',
        render: (value: string) => <span className="text-app-muted">{value || '-'}</span>,
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 88,
        render: (_: unknown, record) => (
          <div className="flex w-full items-center justify-end">
            <RowActionsMenu
              entityLabel={record.location || 'device location'}
              onEdit={() => router.push(`/admin/device-location/form/${record.id}`)}
              onDelete={() => handleDelete(record)}
            />
          </div>
        ),
      },
    ],
    [handleDelete, router],
  );

  const start = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = total === 0 ? 0 : Math.min(currentPage * pageSize, total);
  const showInitialLoadingState = loading && data.length === 0;

  return (
    <div className="space-y-4 sm:space-y-5">
      <section className="px-1 py-1 sm:px-0">
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          <Button
            icon={<ReloadOutlined className={loading ? 'animate-spin' : ''} />}
            onClick={fetchData}
            loading={loading}
            aria-label="Refresh device locations"
            className="h-11 rounded-xl border-app-default px-4 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)]"
          >
            Refresh
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            className="flex h-11 items-center gap-2 rounded-xl border-none bg-app-primary px-6 font-semibold shadow-theme-sm hover:!bg-[var(--color-app-secondary)]"
            onClick={() => router.push('/admin/device-location/form')}
            aria-label="Create new device location"
          >
            Add New
          </Button>
        </div>
      </section>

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
            <Table<DeviceLocation>
              columns={columns}
              dataSource={data}
              rowKey="id"
              loading={loading}
              pagination={false}
              scroll={{ x: 'max-content' }}
              size="middle"
              locale={{
                emptyText: (
                  <div className="py-10 text-center text-sm text-app-muted" role="status">
                    No device locations found.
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
                Showing {start}-{end} of {total}
              </p>
              <Pagination
                current={currentPage}
                pageSize={pageSize}
                total={total}
                showSizeChanger={false}
                onChange={setCurrentPage}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default DeviceLocationList;
