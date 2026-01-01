'use client';

import { Drawer } from 'antd';
import { useRouter } from 'next/navigation';
import PermissionForm from '@/components/admin/permissions/PermissionForm';
const LAST_CREATED_PERMISSION_KEY = 'lastCreatedPermissionKey';
export default function PermissionDrawer() {
  const router = useRouter();

  return (
    <Drawer
      open
      size={'large'}
      title="Add Permission"
      onClose={() => router.back()}
      destroyOnHidden
    >
      <PermissionForm
        onSuccess={(created: any) => {
          const key = created?.permissionKey;
          console.log('Created permission key:', key);
          if (key) sessionStorage.setItem(LAST_CREATED_PERMISSION_KEY, key);
          router.back();
        }}
      />
    </Drawer>
  );
}
