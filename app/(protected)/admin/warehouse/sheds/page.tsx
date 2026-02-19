'use client';
import ShedList from '@/components/admin/warehouse/sheds/ShedList';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';

export default function ShedListPage() {
    return (
        <>
            <PageBreadCrumb
                pageTitle="Warehouse Sheds"
                pageDescription="View, search, and manage shed records."
                breadcrumbs={[
                    { label: 'Admin', href: '/admin' },
                    { label: 'Warehouse', href: '/admin/warehouse' },
                ]}
            />
            <ShedList />
        </>
    );
}
