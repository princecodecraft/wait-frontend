'use client';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import RoleForm from '@/components/admin/roles/RoleForm';

export default function RoleCreatePage() {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Create Role"
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Roles', href: '/admin/roles' },
        ]}
      />
      <div className="w-full bg-gray-100 rounded-xl p-4">
        <RoleForm mode="create" />
      </div>
    </>
  );
}
