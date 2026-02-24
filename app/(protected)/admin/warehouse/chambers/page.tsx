'use client';
import ChamberList from '@/components/admin/warehouse/chambers/ChamberList';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';

export default function ChamberListPage() {
    return (
        <>
            <PageBreadCrumb
                pageTitle="Warehouse Chambers"
                pageDescription="View, search, and manage chamber records."
                breadcrumbs={[
                    { label: 'Admin', href: '/admin' },
                    { label: 'Warehouse', href: '/admin/warehouse' },
                ]}
            />
            <ChamberList />
        </>
    );
}
