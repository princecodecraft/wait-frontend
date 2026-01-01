'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Spin } from 'antd';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import RoleForm from '@/components/admin/roles/RoleForm';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';

const RoleUpdateFormPage = () => {
  const { roleId } = useParams() as { roleId: string };
  const router = useRouter();
  const [role, setRole] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!roleId) return;
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const res = await axiosClient.get(`${API_ENDPOINTS.ROLES}/${roleId}`);
        const r = res?.data?.data ?? res?.data;
        if (mounted) setRole(r);
      } catch (err: any) {
        const apiErr = handleApiError(err, toasts, { router, redirectOnAuth: false });
        if (apiErr.status === 404) {
          toasts.error('Role Not Found', `ID ${roleId} not found`);
          router.replace('/admin/roles');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [roleId, router]);

  return (
    <>
      <PageBreadCrumb
        pageTitle={`Update Role ${role?.displayName || role?.name || roleId}`}
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Roles', href: '/admin/roles' },
        ]}
      />
      <div className="w-full bg-gray-100 rounded-xl p-4">
        {!loading && role && <RoleForm mode="update" role={role} />}
        {!loading && !role && <Spin tip="Redirecting..." fullscreen={true} />}
      </div>
    </>
  );
};

export default RoleUpdateFormPage;
