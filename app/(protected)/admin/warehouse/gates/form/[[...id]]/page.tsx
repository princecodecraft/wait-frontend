'use client';

import { use, useEffect, useState } from 'react';
import GateForm from '@/components/admin/warehouse/gates/GateForm';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { GateService } from '@/services/warehouse/gate.service';
import { Gate } from '@/types/gate.types';
import { Skeleton } from 'antd';

export default function GateFormPage({ params }: { params: Promise<{ id?: string }> }) {
    const resolvedParams = use(params);
    const id = resolvedParams?.id;
    const [gate, setGate] = useState<Gate | null>(null);
    const [loading, setLoading] = useState(!!id);

    useEffect(() => {
        if (id) {
            GateService.fetchById(id)
                .then(setGate)
                .finally(() => setLoading(false));
        }
    }, [id]);

    if (loading) return <Skeleton active />;

    return (
        <>
            <PageBreadCrumb
                pageTitle={id ? 'Update Gate' : 'Add New Gate'}
                breadcrumbs={[
                    { label: 'Admin', href: '/admin' },
                    { label: 'Warehouse', href: '/admin/warehouse' },
                    { label: 'Gates', href: '/admin/warehouse/gates' },
                ]}
            />
            <GateForm mode={id ? 'update' : 'create'} gate={gate} />
        </>
    );
}
