'use client';

import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import UserForm from '@/components/admin/users/UserForm';

const UserCreatePage = () => {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Create User"
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Users', href: '/admin/users' },
        ]}
      />

      <div className="w-full">
        <UserForm mode="create" />
      </div>
    </>
  );
};

export default UserCreatePage;
