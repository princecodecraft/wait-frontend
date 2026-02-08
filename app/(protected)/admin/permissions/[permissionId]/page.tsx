'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, message, Card, Divider, Typography } from 'antd';
import { useParams, useRouter } from 'next/navigation';

import { PermissionService, Permission } from '@/services/permissions/permission.service';
import {
  buildPermissionKeyPreview,
  PermissionFormValues,
} from '@/validations/permission.validator';

const { Title, Text } = Typography;

const getActionPillTone = (action?: string | null) => {
  const normalized = (action || '').toLowerCase();

  if (normalized.includes('delete') || normalized.includes('remove')) {
    return 'border-error-200 bg-error-50 text-[var(--color-app-status-danger)]';
  }

  if (
    normalized.includes('write') ||
    normalized.includes('create') ||
    normalized.includes('update') ||
    normalized.includes('edit')
  ) {
    return 'border-info-200 bg-info-50 text-[var(--color-app-status-info)]';
  }

  return 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]';
};

const getScopePillTone = (scope?: string | null) => {
  const normalized = (scope || 'all').toLowerCase();
  if (normalized === 'all') {
    return 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]';
  }
  return 'border-warning-200 bg-warning-100 text-[var(--color-app-status-warning)]';
};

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
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-theme-xs font-semibold ${getActionPillTone(permission?.action)}`}
          >
            {permission?.action || '—'}
          </span>
        </div>

        <div>
          <Text type="secondary" className="text-xs block mb-1">
            Scope
          </Text>
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-theme-xs font-semibold ${getScopePillTone(permission?.scope)}`}
          >
            {permission?.scope ?? 'all'}
          </span>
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

        <div className="break-all rounded-xl border border-app-default bg-app-elevated px-4 py-3 font-mono text-sm text-[var(--color-app-text-primary)]">
          {permissionKeyPreview || '—'}
        </div>
      </div>
    </Card>
  );
};

export default PermissionDetailsPage;
