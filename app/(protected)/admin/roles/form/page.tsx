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
      <div className="w-full">
        <RoleForm mode="create" />
      </div>
    </>
  );
}
