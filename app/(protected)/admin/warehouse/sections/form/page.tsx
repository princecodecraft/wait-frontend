'use client';
import SectionForm from '@/components/admin/warehouse/sections/SectionForm';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';

export default function CreateSectionPage() {
    return (
        <>
            <PageBreadCrumb
                pageTitle="Add Section"
                breadcrumbs={[
                    { label: 'Admin', href: '/admin' },
                    { label: 'Warehouses', href: '/admin/warehouse' },
                    { label: 'Sections', href: '/admin/warehouse/sections' },
                ]}
            />
            <div className="w-full">
                <SectionForm mode="create" />
            </div>
        </>
    );
}
