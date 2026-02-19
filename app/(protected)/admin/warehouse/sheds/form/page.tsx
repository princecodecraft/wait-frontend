'use client';
import ShedForm from '@/components/admin/warehouse/sheds/ShedForm';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';

export default function CreateShedPage() {
    return (
        <>
            <PageBreadCrumb
                pageTitle="Add Shed"
                breadcrumbs={[
                    { label: 'Admin', href: '/admin' },
                    { label: 'Warehouses', href: '/admin/warehouse' },
                    { label: 'Sheds', href: '/admin/warehouse/sheds' },
                ]}
            />
            <div className="w-full">
                <ShedForm mode="create" />
            </div>
        </>
    );
}
