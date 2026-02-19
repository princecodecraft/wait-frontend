'use client';
import SectionList from '@/components/admin/warehouse/sections/SectionList';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';

export default function SectionListPage() {
    return (
        <>
            <PageBreadCrumb
                pageTitle="Warehouse Sections"
                pageDescription="View, search, and manage section records."
                breadcrumbs={[
                    { label: 'Admin', href: '/admin' },
                    { label: 'Warehouse', href: '/admin/warehouse' },
                ]}
            />
            <SectionList />
        </>
    );
}
