'use client';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import WeighbridgeForm from '@/components/admin/weighbridge/WeighbridgeForm';
import { useParams } from 'next/navigation';

const WeighbridgeEditPage = () => {
  const params = useParams();
  const weighbridgeId = params.weighbridgeId;

  return (
    <>
      <PageBreadCrumb
        pageTitle="Edit Weighbridge Record"
        pageDescription={`Editing weighbridge record ID: ${weighbridgeId}`}
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Weighbridge', href: '/admin/vehicle-weightbridge' },
          { label: 'Edit Record', href: '#' },
        ]}
      />
      <WeighbridgeForm />
    </>
  );
};

export default WeighbridgeEditPage;
