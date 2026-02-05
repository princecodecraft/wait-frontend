'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Modal, Space, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useRouter } from 'next/navigation';
import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';

import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';
import { UsersService } from '@/services/users/users.service';

const UsersPage = () => {
  const router = useRouter();

  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  const abortRef = useRef<AbortController | null>(null);

  const fetchUsers = useCallback(
    async (pageNo = page, pageSize = limit) => {
      abortRef.current?.abort();
      abortRef.current = new AbortController();

      setLoading(true);
      try {
        const res = await UsersService.fetchUsers({
          page: pageNo,
          limit: pageSize,
        });
        setUsers(res);
      } catch (e: any) {
        if (!isCanceledError(e)) {
          handleApiError(e, toasts, { router });
        }
      } finally {
        setLoading(false);
      }
    },
    [page, limit, router],
  );

  useEffect(() => {
    fetchUsers(page, limit);
    return () => abortRef.current?.abort();
  }, []);

  const handleDelete = (user: any) => {
    Modal.confirm({
      title: 'Delete User',
      centered: true,
      content: (
        <div className="text-center">
          Are you sure you want to delete <b>{user.fullName}</b>?
          <br />
          This action cannot be undone.
        </div>
      ),
      okText: 'Yes, Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      async onOk() {
        try {
          setLoading(true);
          await UsersService.deleteById(user.id);
          toasts.success('User deleted successfully');
          fetchUsers(page, limit);
        } catch (e) {
          handleApiError(e, toasts, { router });
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const columns: ColumnsType<any> = useMemo(
    () => [
      {
        title: 'Name',
        dataIndex: 'fullName',
        key: 'fullName',
        render: (v: string) => <span className="font-medium">{v}</span>,
      },
      {
        title: 'Username',
        dataIndex: 'username',
        key: 'username',
      },
      {
        title: 'Email',
        dataIndex: 'email',
        key: 'email',
      },
      {
        title: 'Mobile',
        dataIndex: 'mobile',
        key: 'mobile',
      },
      {
        title: 'Designation',
        dataIndex: 'designation',
        key: 'designation',
        render: (v: string) => v || '-',
      },
      {
        title: 'Roles',
        dataIndex: 'roles',
        key: 'roles',
        render: (roles: any[]) => (
          <div className="flex gap-1 flex-wrap">
            {roles?.map((role: any) => (
              <Tag key={role.id} color="blue">
                {role.displayName}
              </Tag>
            ))}
          </div>
        ),
      },
      {
        title: 'Status',
        dataIndex: 'isActive',
        key: 'isActive',
        render: (isActive: boolean) => (
          <Tag color={isActive ? 'green' : 'red'}>{isActive ? 'Active' : 'Inactive'}</Tag>
        ),
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 160,
        render: (_, record) => (
          <Space>
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => router.push(`/admin/users/${record.id}`)}
            />
            <Button
              size="small"
              type="primary"
              icon={<EditOutlined />}
              onClick={() => router.push(`/admin/users/${record.id}/edit`)}
            />
            <Button
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record)}
            />
          </Space>
        ),
      },
    ],
    [router],
  );

  return (
    <>
      <PageBreadCrumb pageTitle="Users" breadcrumbs={[{ label: 'Admin', href: '/admin' }]} />

      <div className="w-full bg-gray-100 rounded-xl p-4">
        <div className="flex justify-end gap-2 mb-2">
          <Button
            icon={<ReloadOutlined />}
            onClick={() => fetchUsers(page, limit)}
            loading={loading}
          >
            Refresh
          </Button>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push('/admin/users/form')}
          >
            Add New
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={users}
          rowKey="id"
          loading={loading}
          pagination={{
            current: page,
            pageSize: limit,
            onChange: p => {
              setPage(p);
              fetchUsers(p, limit);
            },
          }}
        />
      </div>
    </>
  );
};

export default UsersPage;
