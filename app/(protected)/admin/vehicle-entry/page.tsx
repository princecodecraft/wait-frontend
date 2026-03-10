'use client';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import dynamic from 'next/dynamic';
import { Spin } from 'antd';

const VehicleEntryList = dynamic(
  () => import('@/components/admin/vehicle-entry/VehicleEntryList'),
  {
    ssr: false,
    loading: () => (
      <div className="flex justify-center py-10">
        <Spin size="large" />
      </div>
    ),
  },
);

const VehicleEntryPage = () => {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Vehicle Entries"
        pageDescription="View and manage vehicle entry records."
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Vehicle Management', href: '/admin/vehicle-entry' },
        ]}
      />
      <VehicleEntryList />
    </>
  );
};

export default VehicleEntryPage;
