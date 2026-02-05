'use client';
import React from 'react';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import OperationsLogList from '@/components/inventory/OperationsLogList';

const OperationsListingPage = () => {
    return (
        <div className="min-h-screen bg-gray-50/50">
            <PageBreadCrumb
                isTablePage
                pageTitle="Operation Logs"
                breadcrumbs={[
                    { label: 'Inventory Logs', href: '/admin/inventory-logs' },
                    { label: 'Loading / Unloading', href: '#' },
                ]}
            />
            <div className="max-w-6xl mx-auto p-4 lg:p-6">
                <OperationsLogList />
            </div>
        </div>
    );
};

export default OperationsListingPage;
