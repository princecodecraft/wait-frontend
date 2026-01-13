'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button, Input, Select, Card, message } from 'antd';
import { useParams, useRouter } from 'next/navigation';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { buildPermissionKeyPreview, PermissionFormValues } from '@/validations/permission.validator';

const { Option } = Select;

const PermissionDetailsPage = () => {
  const { permissionId } = useParams() as { permissionId: string };
  const router = useRouter();

  const [isEdit, setIsEdit] = useState(false);
  const [loading, setLoading] = useState(false);

  const [permission, setPermission] = useState({
    subject: '',
    action: '',
    scope: 'all',
    type: '',
    permissionKey: '',
  });

  const [initialPermission, setInitialPermission] = useState<any>(null);

  useEffect(() => {
    if (!permissionId) return;

    const fetchPermission = async () => {
      try {
        setLoading(true);
        const res = await axiosClient.get(
          `${API_ENDPOINTS.PERMISSIONS}/${permissionId}`,
        );
        const data = res?.data?.data ?? res?.data;
        setPermission(data);
        setInitialPermission(data);
      } catch {
        message.error('Failed to load permission');
        router.back();
      } finally {
        setLoading(false);
      }
    };

    fetchPermission();
  }, [permissionId, router]);

  const permissionKeyPreview = useMemo(() => {
    return buildPermissionKeyPreview({
      subject: permission.subject,
      action: permission.action,
      scope: permission.scope,
    } as PermissionFormValues);
  }, [permission.subject, permission.action, permission.scope]);

  const handleSave = async () => {
    try {
      setLoading(true);
      await axiosClient.patch(
        `${API_ENDPOINTS.PERMISSIONS}/${permissionId}`,
        {
          subject: permission.subject,
          action: permission.action,
          scope: permission.scope ?? 'all',
        },
      );
      message.success("Permission updated successfully")
      setIsEdit(false);
      router.push('/admin/permissions');
    } catch {
      message.error('Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setPermission(initialPermission);
    setIsEdit(false);
  };

  return (
    <Card title="Permission Details" loading={loading}>
      <div className="flex flex-col gap-4">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Permission Type</label>
            <Input
              value={permission.type}
              disabled
              size="large"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Scope</label>
            <Select
              value={permission.scope ?? 'all'}
              disabled={!isEdit}
              size="large"
              onChange={(value) =>
                setPermission({ ...permission, scope: value })
              }
            >
              <Option value="all">All</Option>
              <Option value="own">Own</Option>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Subject</label>
            <Input
              value={permission.subject}
              disabled={!isEdit}
              size="large"
              placeholder="e.g. warehouse | user | route:dashboard"
              onChange={(e) =>
                setPermission({ ...permission, subject: e.target.value })
              }
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Action</label>
            <Input
              value={permission.action}
              disabled={!isEdit}
              size="large"
              placeholder="e.g. read | write | delete | export"
              onChange={(e) =>
                setPermission({ ...permission, action: e.target.value })
              }
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Permission Key</label>
          <div className="rounded-md border border-gray-200 bg-gray-50 px-3 py-2 font-mono text-sm break-all">
            {permissionKeyPreview || '—'}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4">
          {!isEdit && (
            <Button type="primary" onClick={() => setIsEdit(true)}>
              Edit
            </Button>
          )}

          {isEdit && (
            <>
              <Button type="primary" loading={loading} onClick={handleSave}>
                Save
              </Button>
              <Button onClick={handleCancel}>
                Cancel
              </Button>
            </>
          )}

          <Button onClick={() => router.back()}>
            Back
          </Button>
        </div>

      </div>
    </Card>
  );
};

export default PermissionDetailsPage;