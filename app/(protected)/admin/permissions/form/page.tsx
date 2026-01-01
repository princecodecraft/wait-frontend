import PermissionForm from '@/components/admin/permissions/PermissionForm';

export default function PermissionPage() {
  return (
    <div className="max-w-xl mx-auto bg-white p-6 rounded-xl">
      <h1 className="text-xl font-semibold mb-4">Add Permission</h1>
      <PermissionForm />
    </div>
  );
}
