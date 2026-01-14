'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useRouter } from 'next/navigation';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';

import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { Permission, PermissionService } from '@/services/permissions/permission.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';

const PermissionsPage = () => {
  const router = useRouter();

  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);

  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(false);


  const fetchPermissions = useCallback(
    async (pageNo = page, pageSize = limit) => {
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
        setPage(pageNo);
        setLimit(pageSize);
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
    [page, limit, router],
  );

  useEffect(() => {
    mountedRef.current = true;
    fetchPermissions(1, limit);

    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const columns: ColumnsType<Permission> = useMemo(
    () => [
      {
        title: 'Subject',
        dataIndex: 'subject',
        key: 'subject',
        render: (v: string) => <span className="font-medium">{v}</span>,
      },
      {
        title: 'Action',
        dataIndex: 'action',
        key: 'action',
        render: (v: string) => (
          <Tag
            color={
              v === 'delete'
                ? 'red'
                : v === 'write' || v === 'create'
                ? 'blue'
                : 'green'
            }
          >
            {v}
          </Tag>
        ),
      },
      {
        title: 'Scope',
        dataIndex: 'scope',
        key: 'scope',
        render: (v: string | null) => (
          <Tag color={v === 'all' ? 'green' : 'orange'}>
            {v ?? 'all'}
          </Tag>
        ),
      },
      {
        title: 'Permission Key',
        dataIndex: 'permissionKey',
        key: 'permissionKey',
        ellipsis: true,
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 120,
        render: (_, record) => (
          <Button
            type="primary"
            onClick={() =>
              router.push(`/admin/permissions/${record.id}`)
            }
          >
            View
          </Button>
        ),
      },
    ],
    [router],
  );

  return (
    <>
      <PageBreadCrumb
        pageTitle="Permissions"
        breadcrumbs={[{ label: 'Admin', href: '/admin' }]}
      />

      <div className="w-full bg-gray-100 rounded-xl p-4">
        <div className="flex items-center justify-end gap-2 mb-2">
          <Button
            icon={<ReloadOutlined />}
            onClick={() => fetchPermissions(page, limit)}
            loading={loading}
          >
            Refresh
          </Button>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() =>
              router.push('/admin/permissions/form')
            }
          >
            Add New
          </Button>
        </div>

        <Table<Permission>
          columns={columns}
          dataSource={permissions}
          rowKey="id"
          loading={loading}
          scroll={{ x: true }}
          pagination={{
            current: page,
            pageSize: limit,
            total,
            showSizeChanger: true,
            pageSizeOptions: [10, 20, 50, 100],
            onChange: (p, ps) => fetchPermissions(p, ps),
          }}
        />
      </div>
    </>
  );
};

export default PermissionsPage;