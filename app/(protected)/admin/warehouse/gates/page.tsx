'use client';
import GateList from '@/components/admin/warehouse/gates/GateList';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';

export default function GateListPage() {
    return (
        <>
            <PageBreadCrumb
                pageTitle="Warehouse Gates"
                pageDescription="View, search, and manage gate records."
                breadcrumbs={[
                    { label: 'Admin', href: '/admin' },
                    { label: 'Warehouse', href: '/admin/warehouse' },
                ]}
            />
            <GateList />
        </>
    );
}
