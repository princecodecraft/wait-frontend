'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Space, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useRouter } from 'next/navigation';
import { EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { isCanceledError } from '@/lib/error-handler';

type Role = {
  id: number;
  name: string;
  displayName: string;
  priority?: number | null;
};

const RolesPage = () => {
  const router = useRouter();

  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);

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

  const columns: ColumnsType<Role> = useMemo(
    () => [
      {
        title: 'Role Name',
        dataIndex: 'name',
        key: 'name',
        render: (value: string) => <span className="font-medium">{value}</span>,
        sorter: (a, b) => a.name.localeCompare(b.name),
      },
      {
        title: 'Display Name',
        dataIndex: 'displayName',
        key: 'displayName',
        sorter: (a, b) => a.displayName.localeCompare(b.displayName),
      },
      {
        title: 'Priority',
        dataIndex: 'priority',
        key: 'priority',
        width: 120,
        render: (value: Role['priority']) => (
          <Tag className="rounded-full px-3 py-1 text-sm">{value ?? 0}</Tag>
        ),
        sorter: (a, b) => (a.priority ?? 0) - (b.priority ?? 0),
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 140,
        render: (_: unknown, record: Role) => (
          <Space>
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => router.push(`/admin/roles/form/${record.id}`)}
            >
              Edit
            </Button>
          </Space>
        ),
      },
    ],
    [router],
  );

  return (
    <>
      <PageBreadCrumb
        pageTitle="Roles"
        breadcrumbs={[
          { label: 'Admin', href: '/admin' }
        ]}
      />
      <div className="w-full bg-gray-100 rounded-xl p-4">
        <div className="flex items-center justify-end gap-2">
          <Button icon={<ReloadOutlined />} onClick={fetchRoles} loading={loading}>
            Refresh
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push('/admin/roles/form')}
          >
            Add New
          </Button>
        </div>

        <Table<Role>
          columns={columns}
          dataSource={roles}
          rowKey="id"
          loading={loading}
          pagination={false}
          className="mt-2"
          scroll={{ x: true }}
        />
      </div>
    </>
  );
};

export default RolesPage;
