'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Spin } from 'antd';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import UserForm from '@/components/admin/users/UserForm';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { UsersService } from '@/services/users/users.service';

const UserUpdatePage = () => {
  const params = useParams();
  const router = useRouter();
  const rawId = params?.userId;
  const userId = Array.isArray(rawId) ? rawId[0] : rawId;

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async (id: string) => {
    try {
      setLoading(true);
      const user = await UsersService.fetchById(id);
      setUser(user);
    } catch (e) {
      handleApiError(e, toasts, { router });
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (!userId) return;
    fetchUser(userId);
  }, [userId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <>
      <PageBreadCrumb
        pageTitle="Update User"
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Users', href: '/admin/users' },
        ]}
      />

      <div className="w-full bg-gray-100 rounded-xl p-4">
        <UserForm mode="update" user={user} />
      </div>
    </>
  );
};

export default UserUpdatePage;
