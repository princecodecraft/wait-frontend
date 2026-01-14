'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, message, Card, Divider, Typography, Tag } from 'antd';
import { useParams, useRouter } from 'next/navigation';

import { PermissionService, Permission } from '@/services/permissions/permission.service';
import {
  buildPermissionKeyPreview,
  PermissionFormValues,
} from '@/validations/permission.validator';

const { Title, Text } = Typography;

const PermissionDetailsPage = () => {
  const { permissionId } = useParams() as { permissionId: string };

  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const [permission, setPermission] = useState<Permission | null>(null);

  useEffect(() => {
    if (!permissionId) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const fetchPermission = async () => {
      try {
        setLoading(true);
        const data = await PermissionService.fetchById(permissionId, controller.signal);
        setPermission(data);
      } catch (e) {
        if (!controller.signal.aborted) {
          message.error('Failed to load permission');
          router.back();
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchPermission();

    return () => controller.abort();
  }, [permissionId, router]);

  const permissionKeyPreview = useMemo(() => {
    if (!permission) return '';

    return buildPermissionKeyPreview({
      subject: permission.subject,
      action: permission.action,
      scope: permission.scope ?? 'all',
    } as PermissionFormValues);
  }, [permission]);

  return (
    <Card
      loading={loading}
      className="w-full"
      styles={{
        body: {
          padding: 24,
        },
      }}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <Title level={4} className="!mb-0">
            Permission Details
          </Title>
          <Text type="secondary">Read-only view of permission configuration</Text>
        </div>

        <Button onClick={() => router.back()}>Back</Button>
      </div>

      <Divider className="!my-4" />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-x-8 gap-y-6">
        <div>
          <Text type="secondary" className="text-xs block mb-1">
            Permission Type
          </Text>
          <Text strong>{permission?.type || '—'}</Text>
        </div>

        <div>
          <Text type="secondary" className="text-xs block mb-1">
            Action
          </Text>
          <Tag
            color={
              permission?.action === 'delete'
                ? 'red'
                : permission?.action === 'write' || permission?.action === 'create'
                  ? 'blue'
                  : 'green'
            }
          >
            {permission?.action || '—'}
          </Tag>
        </div>

        <div>
          <Text type="secondary" className="text-xs block mb-1">
            Scope
          </Text>
          <Tag color={permission?.scope === 'own' ? 'orange' : 'green'}>
            {permission?.scope ?? 'all'}
          </Tag>
        </div>

        <div>
          <Text type="secondary" className="text-xs block mb-1">
            Subject
          </Text>
          <Text>{permission?.subject || '—'}</Text>
        </div>
      </div>

      <Divider className="!my-6" />

      <div>
        <Text type="secondary" className="text-xs block mb-2">
          Permission Key
        </Text>

        <div className="bg-gray-100 border border-gray-200 rounded-md px-4 py-3 font-mono text-sm break-all">
          {permissionKeyPreview || '—'}
        </div>
      </div>
    </Card>
  );
};

export default PermissionDetailsPage;
