'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Modal, Pagination, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useRouter } from 'next/navigation';
import { ExclamationCircleOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';

import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import RowActionsMenu from '@/components/common/RowActionsMenu';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';
import { UsersService } from '@/services/users/users.service';

type UserRecord = {
  id: number;
  fullName?: string;
  username?: string;
  email?: string;
  mobile?: string;
  designation?: string;
  isActive?: boolean;
  roles?: Array<{ id: number; displayName?: string; name?: string }>;
};

const PAGE_SIZE = 10;

const UsersPage = () => {
  const router = useRouter();

  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const abortRef = useRef<AbortController | null>(null);

  const fetchUsers = useCallback(async () => {
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    try {
      const list = await UsersService.fetchUsers({ limit: 0 });
      setUsers((Array.isArray(list) ? list : []) as UserRecord[]);
    } catch (e: any) {
      if (!isCanceledError(e)) {
        handleApiError(e, toasts, { router });
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchUsers();
    return () => abortRef.current?.abort();
  }, [fetchUsers]);

  const handleDelete = useCallback(
    (user: UserRecord) => {
      Modal.confirm({
        title: 'Delete User',
        icon: <ExclamationCircleOutlined />,
        centered: true,
        content: (
          <span>
            Are you sure you want to delete <b>{user.fullName || user.username || user.id}</b>?
          </span>
        ),
        okText: 'Delete',
        okType: 'danger',
        cancelText: 'Cancel',
        async onOk() {
          try {
            setLoading(true);
            await UsersService.deleteById(user.id);
            toasts.success('User deleted successfully');
            await fetchUsers();
          } catch (e) {
            handleApiError(e, toasts, { router });
          } finally {
            setLoading(false);
          }
        },
      });
    },
    [fetchUsers, router],
  );

  const total = users.length;
  const maxPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  useEffect(() => {
    if (page > maxPage) setPage(maxPage);
  }, [maxPage, page]);

  const pagedUsers = useMemo(() => {
    const startIdx = (page - 1) * PAGE_SIZE;
    return users.slice(startIdx, startIdx + PAGE_SIZE);
  }, [page, users]);

  const start = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const end = total === 0 ? 0 : Math.min(page * PAGE_SIZE, total);
  const showInitialLoadingState = loading && users.length === 0;

  const columns: ColumnsType<UserRecord> = useMemo(
    () => [
      {
        title: 'Name',
        dataIndex: 'fullName',
        key: 'fullName',
        render: (value: string) => (
          <span className="font-semibold text-[var(--color-app-text-primary)]">{value || '-'}</span>
        ),
      },
      {
        title: 'Username',
        dataIndex: 'username',
        key: 'username',
        render: (value: string) => <span className="text-app-muted">{value || '-'}</span>,
      },
      {
        title: 'Email',
        dataIndex: 'email',
        key: 'email',
        render: (value: string) => <span className="text-app-muted">{value || '-'}</span>,
      },
      {
        title: 'Mobile',
        dataIndex: 'mobile',
        key: 'mobile',
        render: (value: string) => <span className="text-app-muted">{value || '-'}</span>,
      },
      {
        title: 'Designation',
        dataIndex: 'designation',
        key: 'designation',
        render: (value: string) => <span className="text-app-muted">{value || '-'}</span>,
      },
      {
        title: 'Roles',
        dataIndex: 'roles',
        key: 'roles',
        render: (roles: UserRecord['roles']) => (
          <div className="flex flex-wrap gap-1">
            {roles?.length ? (
              roles.map(role => (
                <span
                  key={role.id}
                  className="inline-flex rounded-full border border-info-200 bg-info-50 px-2.5 py-1 text-theme-xs font-semibold text-[var(--color-app-status-info)]"
                >
                  {role.displayName || role.name || '-'}
                </span>
              ))
            ) : (
              <span className="text-app-muted">-</span>
            )}
          </div>
        ),
      },
      {
        title: 'Status',
        dataIndex: 'isActive',
        key: 'isActive',
        render: (isActive: boolean) => (
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-theme-xs font-semibold ${
              isActive
                ? 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]'
                : 'border-error-200 bg-error-50 text-[var(--color-app-status-danger)]'
            }`}
          >
            {isActive ? 'Active' : 'Inactive'}
          </span>
        ),
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 88,
        render: (_: unknown, record: UserRecord) => (
          <div className="flex w-full items-center justify-end">
            <RowActionsMenu
              entityLabel={record.fullName || record.username || 'user'}
              onView={() => router.push(`/admin/users/${record.id}`)}
              onEdit={() => router.push(`/admin/users/${record.id}/edit`)}
              onDelete={() => handleDelete(record)}
            />
          </div>
        ),
      },
    ],
    [handleDelete, router],
  );

  return (
    <>
      <PageBreadCrumb
        pageTitle="Users"
        pageDescription="View users, role assignments, and account status."
        breadcrumbs={[{ label: 'Admin', href: '/admin' }]}
      />

      <div className="space-y-4 sm:space-y-5">
        <section className="px-1 py-1 sm:px-0">
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
            <Button
              icon={<ReloadOutlined className={loading ? 'animate-spin' : ''} />}
              onClick={fetchUsers}
              loading={loading}
              aria-label="Refresh users"
              className="h-11 rounded-xl border-app-default px-4 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)]"
            >
              Refresh
            </Button>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => router.push('/admin/users/form')}
              aria-label="Create new user"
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
              <Table<UserRecord>
                columns={columns}
                dataSource={pagedUsers}
                rowKey="id"
                loading={loading}
                pagination={false}
                scroll={{ x: 'max-content' }}
                size="middle"
                locale={{
                  emptyText: (
                    <div className="py-10 text-center text-sm text-app-muted" role="status">
                      No users found.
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

export default UsersPage;
