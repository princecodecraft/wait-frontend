'use client';
import React from 'react';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import OperationsLogList from '@/components/admin/inventory/OperationsLogList';

const OperationsListingPage = () => {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Operation Logs"
        pageDescription="Review loading and unloading activities across warehouse operations."
        breadcrumbs={[
          { label: 'Inventory Logs', href: '/admin/inventory-logs' },
          { label: 'Loading / Unloading', href: '#' },
        ]}
      />
      <OperationsLogList />
    </>
  );
};

export default OperationsListingPage;
