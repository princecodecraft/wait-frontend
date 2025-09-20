import AdminLayoutShell from '@/components/common/AdminLayoutShell';
export const dynamic = 'force-dynamic'
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    // <Suspense fallback={<Spin size="large" tip="Loading..." />}>
      <AdminLayoutShell>{children}</AdminLayoutShell>
    // </Suspense>
  );
}
