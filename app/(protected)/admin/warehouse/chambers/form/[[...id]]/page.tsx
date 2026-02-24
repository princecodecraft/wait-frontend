'use client';

import { use, useEffect, useState } from 'react';
import ChamberForm from '@/components/admin/warehouse/chambers/ChamberForm';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { ChamberService } from '@/services/warehouse/chamber.service';
import { Chamber } from '@/types/chamber.types';
import { Skeleton } from 'antd';

export default function ChamberFormPage({ params }: { params: Promise<{ id?: string }> }) {
    const resolvedParams = use(params);
    const id = resolvedParams?.id;
    const [chamber, setChamber] = useState<Chamber | null>(null);
    const [loading, setLoading] = useState(!!id);

    useEffect(() => {
        if (id) {
            ChamberService.fetchById(id)
                .then(setChamber)
                .finally(() => setLoading(false));
        }
    }, [id]);

    if (loading) return <Skeleton active />;

    return (
        <>
            <PageBreadCrumb
                pageTitle={id ? 'Update Chamber' : 'Add New Chamber'}
                breadcrumbs={[
                    { label: 'Admin', href: '/admin' },
                    { label: 'Warehouse', href: '/admin/warehouse' },
                    { label: 'Chambers', href: '/admin/warehouse/chambers' },
                ]}
            />
            <ChamberForm mode={id ? 'update' : 'create'} chamber={chamber} />
        </>
    );
}
