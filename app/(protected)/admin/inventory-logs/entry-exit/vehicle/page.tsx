'use client';
import React from 'react';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import VehicleLogList from '@/components/admin/inventory/VehicleLogList';

const VehicleListingPage = () => {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Vehicle Logs"
        pageDescription="Track vehicle entry and exit records with operational status and visit details."
        breadcrumbs={[
          { label: 'Inventory Logs', href: '/admin/inventory-logs' },
          { label: 'Entry / Exit', href: '#' },
          { label: 'Vehicle', href: '#' },
        ]}
      />
      <VehicleLogList />
    </>
  );
};

export default VehicleListingPage;
