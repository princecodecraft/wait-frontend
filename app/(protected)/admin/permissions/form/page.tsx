'use client';

import { useRouter } from 'next/navigation';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import PermissionForm from '@/components/admin/permissions/PermissionForm';

export default function PermissionPage() {
  const router = useRouter();

  return (
    <>
      <PageBreadCrumb
        pageTitle="Add Permission"
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Permissions', href: '/admin/permissions' },
        ]}
      />
      <div className="w-full">
        <PermissionForm onSuccess={() => router.push('/admin/permissions')} />
      </div>
    </>
  );
}
