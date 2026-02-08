'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Pagination, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useRouter } from 'next/navigation';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';

import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import RowActionsMenu from '@/components/common/RowActionsMenu';
import { Permission, PermissionService } from '@/services/permissions/permission.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';

const PermissionsPage = () => {
  const router = useRouter();

  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);

  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(false);

  const fetchPermissions = useCallback(
    async (pageNo: number, pageSize: number) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (mountedRef.current) setLoading(true);

      try {
        const res = await PermissionService.fetchList(
          {
            page: pageNo,
            limit: pageSize,
            sortBy: 'id',
            sortDir: 'DESC',
          },
          controller.signal,
        );

        if (controller.signal.aborted || !mountedRef.current) return;

        setPermissions(res.data);
        setTotal(res.total);
      } catch (e: any) {
        if (!isCanceledError(e)) {
          handleApiError(e, toasts, { router });
        }
      } finally {
        if (!controller.signal.aborted && mountedRef.current) {
          setLoading(false);
        }
      }
    },
    [router],
  );

  useEffect(() => {
    mountedRef.current = true;
    fetchPermissions(page, limit);

    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, [fetchPermissions, limit, page]);

  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = total === 0 ? 0 : Math.min(page * limit, total);
  const showInitialLoadingState = loading && permissions.length === 0;

  const columns: ColumnsType<Permission> = useMemo(
    () => [
      {
        title: 'Subject',
        dataIndex: 'subject',
        key: 'subject',
        render: (value: string) => (
          <span className="font-semibold text-[var(--color-app-text-primary)]">{value || '-'}</span>
        ),
      },
      {
        title: 'Action',
        dataIndex: 'action',
        key: 'action',
        render: (value: string) => {
          const normalized = (value || '').toLowerCase();
          const tone =
            normalized === 'delete'
              ? 'border-error-200 bg-error-50 text-[var(--color-app-status-danger)]'
              : normalized === 'write' || normalized === 'create'
                ? 'border-info-200 bg-info-50 text-[var(--color-app-status-info)]'
                : 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]';

          return (
            <span
              className={`inline-flex rounded-full border px-2.5 py-1 text-theme-xs font-semibold ${tone}`}
            >
              {value || '-'}
            </span>
          );
        },
      },
      {
        title: 'Scope',
        dataIndex: 'scope',
        key: 'scope',
        render: (value: string | null) => {
          const normalized = (value || 'all').toLowerCase();
          const tone =
            normalized === 'all'
              ? 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]'
              : 'border-warning-200 bg-warning-100 text-[var(--color-app-status-warning)]';

          return (
            <span
              className={`inline-flex rounded-full border px-2.5 py-1 text-theme-xs font-semibold ${tone}`}
            >
              {value ?? 'all'}
            </span>
          );
        },
      },
      {
        title: 'Permission Key',
        dataIndex: 'permissionKey',
        key: 'permissionKey',
        ellipsis: true,
        render: (value: string) => <span className="text-app-muted">{value || '-'}</span>,
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 88,
        render: (_: unknown, record: Permission) => (
          <div className="flex w-full items-center justify-end">
            <RowActionsMenu
              entityLabel={record.permissionKey || record.subject || 'permission'}
              onView={() => router.push(`/admin/permissions/${record.id}`)}
            />
          </div>
        ),
      },
    ],
    [router],
  );

  return (
    <>
      <PageBreadCrumb
        pageTitle="Permissions"
        pageDescription="View available permission keys and inspect permission details."
        breadcrumbs={[{ label: 'Admin', href: '/admin' }]}
      />

      <div className="space-y-4 sm:space-y-5">
        <section className="px-1 py-1 sm:px-0">
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
            <Button
              icon={<ReloadOutlined className={loading ? 'animate-spin' : ''} />}
              onClick={() => fetchPermissions(page, limit)}
              loading={loading}
              aria-label="Refresh permissions"
              className="h-11 rounded-xl border-app-default px-4 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)]"
            >
              Refresh
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => router.push('/admin/permissions/form')}
              aria-label="Create new permission"
              className="flex h-11 items-center gap-2 rounded-xl border-none bg-app-primary px-6 font-semibold shadow-theme-sm hover:!bg-[var(--color-app-secondary)]"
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
              <Table<Permission>
                columns={columns}
                dataSource={permissions}
                rowKey="id"
                loading={loading}
                pagination={false}
                scroll={{ x: 'max-content' }}
                size="middle"
                locale={{
                  emptyText: (
                    <div className="py-10 text-center text-sm text-app-muted" role="status">
                      No permissions found.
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
                  current={page}
                  pageSize={limit}
                  total={total}
                  onChange={setPage}
                  showSizeChanger={false}
                />
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  );
};

export default PermissionsPage;
