'use client';
import dynamic from 'next/dynamic';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { Spin } from 'antd';

const VehicleList = dynamic(() => import('@/components/admin/vehicle/VehicleList'), {
  ssr: false,
  loading: () => (
    <div className="flex justify-center py-10">
      <Spin size="large" />
    </div>
  ),
});

export default function VehiclesPage() {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Registered Vehicles"
        pageDescription="View, search, and manage registered vehicle records."
        breadcrumbs={[{ label: 'Admin', href: '/admin' }]}
      />
      <VehicleList />
    </>
  );
}
