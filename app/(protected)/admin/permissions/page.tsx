'use client';

import  { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useRouter } from 'next/navigation';
import {  PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { isCanceledError } from '@/lib/error-handler';

type Permission = {
  id: number;
  type: string;
  subject: string;
  action: string;
  scope: string | null;
  permissionKey?: string;
};

const RolesPage = () => {
  const router = useRouter();

  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(false);

  const fetchPermissions = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (mountedRef.current) setLoading(true);

    try {
      const res = await axiosClient.get(API_ENDPOINTS.PERMISSIONS, {
        signal: controller.signal,
        params: {
        sortBy: 'id',
        sortDir: 'DESC',
      },
      });

      if (controller.signal.aborted || !mountedRef.current) return;

      const list: Permission[] = (res?.data?.data ?? []).map((permission: any) => ({
        id: Number(permission.id),
        type: permission.type,
        subject: permission.subject,
        action: permission.action,
        scope: permission.scope,
        permissionKey: permission.permissionKey,
      }));

      setPermissions(list);
    } catch (e: any) {
      if (!isCanceledError(e)) handleApiError(e, toasts, { router });
    } finally {
      if (!controller.signal.aborted && mountedRef.current) setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    mountedRef.current = true;
    fetchPermissions();
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, [fetchPermissions]);
  const columns: ColumnsType<Permission> = useMemo(
  () => [
    {
      title: 'Subject',
      dataIndex: 'subject',
      key: 'subject',
      render: (v: string) => (
        <span className="font-medium">{v}</span>
      ),
      sorter: (a, b) => a.subject.localeCompare(b.subject),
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
      sorter: (a, b) => a.action.localeCompare(b.action),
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
          Edit
        </Button>
      ),
    },
  ],
  [router],
);

  return (
    <>
      <PageBreadCrumb pageTitle="Permissions" breadcrumbs={[{ label: 'Admin', href: '/admin' }]} />
      <div className="w-full bg-gray-100 rounded-xl p-4">
        <div className="flex items-center justify-end gap-2">
          <Button icon={<ReloadOutlined />} onClick={fetchPermissions} loading={loading}>
            Refresh
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push('/admin/permissions/form')}
          >
            Add New
          </Button>
        </div>

        <Table<Permission>
          columns={columns}
          dataSource={permissions}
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
