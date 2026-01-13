'use client';

import { useRouter } from 'next/navigation';
import PermissionForm from '@/components/admin/permissions/PermissionForm';

export default function PermissionPage() {
  const router = useRouter();

  return (
    <div className="max-w-full mx-auto bg-white p-6 rounded-xl">
      <h1 className="text-xl font-semibold mb-4">Add Permission</h1>

      <PermissionForm
        onSuccess={() => {
          router.push('/admin/permissions');
        }}
      />
    </div>
  );
}
