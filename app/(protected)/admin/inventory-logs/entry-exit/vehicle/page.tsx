'use client';
import React from 'react';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import VehicleLogList from '@/components/inventory/VehicleLogList';

const VehicleListingPage = () => {
    return (
        <div className="min-h-screen bg-gray-50/50">
            <PageBreadCrumb
                isTablePage
                pageTitle="Vehicle Logs"
                breadcrumbs={[
                    { label: 'Inventory Logs', href: '/admin/inventory-logs' },
                    { label: 'Entry / Exit', href: '#' },
                    { label: 'Vehicle', href: '#' },
                ]}
            />
            <div className="max-w-6xl mx-auto p-4 lg:p-6">
                <VehicleLogList />
            </div>
        </div>
    );
};

export default VehicleListingPage;
