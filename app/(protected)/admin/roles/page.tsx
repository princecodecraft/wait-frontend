'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Pagination, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useRouter } from 'next/navigation';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';

import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import RowActionsMenu from '@/components/common/RowActionsMenu';
import { isCanceledError } from '@/lib/error-handler';

type Role = {
  id: number;
  name: string;
  displayName: string;
  priority?: number | null;
};

const PAGE_SIZE = 10;

const RolesPage = () => {
  const router = useRouter();

  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);

  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(false);

  const fetchRoles = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (mountedRef.current) setLoading(true);

    try {
      const res = await axiosClient.get(API_ENDPOINTS.ROLES, {
        signal: controller.signal,
      });

      if (controller.signal.aborted || !mountedRef.current) return;

      const list: Role[] = (res?.data?.data ?? res?.data ?? []).map((r: any) => ({
        id: Number(r.id),
        name: String(r.name ?? ''),
        displayName: String(r.displayName ?? ''),
        priority: r.priority ?? null,
      }));

      list.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0) || b.id - a.id);
      setRoles(list);
    } catch (e: any) {
      if (!isCanceledError(e)) handleApiError(e, toasts, { router });
    } finally {
      if (!controller.signal.aborted && mountedRef.current) setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    mountedRef.current = true;
    fetchRoles();
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, [fetchRoles]);

  const total = roles.length;
  const maxPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  useEffect(() => {
    if (page > maxPage) setPage(maxPage);
  }, [maxPage, page]);

  const pagedRoles = useMemo(() => {
    const startIdx = (page - 1) * PAGE_SIZE;
    return roles.slice(startIdx, startIdx + PAGE_SIZE);
  }, [page, roles]);

  const start = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const end = total === 0 ? 0 : Math.min(page * PAGE_SIZE, total);
  const showInitialLoadingState = loading && roles.length === 0;

  const columns: ColumnsType<Role> = useMemo(
    () => [
      {
        title: 'Role Name',
        dataIndex: 'name',
        key: 'name',
        render: (value: string) => (
          <span className="font-semibold text-[var(--color-app-text-primary)]">{value || '-'}</span>
        ),
      },
      {
        title: 'Display Name',
        dataIndex: 'displayName',
        key: 'displayName',
        render: (value: string) => <span className="text-app-muted">{value || '-'}</span>,
      },
      {
        title: 'Priority',
        dataIndex: 'priority',
        key: 'priority',
        width: 140,
        render: (value: Role['priority']) => (
          <span className="inline-flex rounded-full border border-app-default bg-app-elevated px-2.5 py-1 text-theme-xs font-semibold text-app-muted">
            {value ?? 0}
          </span>
        ),
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 88,
        render: (_: unknown, record: Role) => (
          <div className="flex w-full items-center justify-end">
            <RowActionsMenu
              entityLabel={record.displayName || record.name || 'role'}
              onEdit={() => router.push(`/admin/roles/form/${record.id}`)}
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
        pageTitle="Roles"
        pageDescription="View and manage role definitions and priorities."
        breadcrumbs={[{ label: 'Admin', href: '/admin' }]}
      />

      <div className="space-y-4 sm:space-y-5">
        <section className="px-1 py-1 sm:px-0">
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
            <Button
              icon={<ReloadOutlined className={loading ? 'animate-spin' : ''} />}
              onClick={fetchRoles}
              loading={loading}
              aria-label="Refresh roles"
              className="h-11 rounded-xl border-app-default px-4 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)]"
            >
              Refresh
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => router.push('/admin/roles/form')}
              aria-label="Create new role"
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
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-11 animate-pulse rounded-lg border border-app-default bg-app-elevated"
                />
              ))}
            </div>
          ) : (
            <div className="warehouse-table-modern overflow-x-auto p-3 sm:p-4">
              <Table<Role>
                columns={columns}
                dataSource={pagedRoles}
                rowKey="id"
                loading={loading}
                pagination={false}
                scroll={{ x: 'max-content' }}
                size="middle"
                locale={{
                  emptyText: (
                    <div className="py-10 text-center text-sm text-app-muted" role="status">
                      No roles found.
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
                  pageSize={PAGE_SIZE}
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

export default RolesPage;
