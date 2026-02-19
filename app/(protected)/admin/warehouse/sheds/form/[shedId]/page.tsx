'use client';

import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import ShedForm from '@/components/admin/warehouse/sheds/ShedForm';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { ShedService } from '@/services/warehouse/shed.service';
import { Shed } from '@/types/shed.types';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';

export default function UpdateShedPage() {
    const params = useParams();
    const [shed, setShed] = useState<Shed | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchShed = useCallback(async () => {
        try {
            const data = await ShedService.fetchById(params.shedId as string);
            setShed(data);
        } catch (error) {
            if (!isCanceledError(error)) {
                toasts.error('Failed to fetch shed details');
            }
        } finally {
            setLoading(false);
        }
    }, [params.shedId]);

    useEffect(() => {
        fetchShed();
    }, [fetchShed]);

    if (loading) return <div>Loading...</div>;

    return (
        <>
            <PageBreadCrumb
                pageTitle="Update Shed"
                breadcrumbs={[
                    { label: 'Admin', href: '/admin' },
                    { label: 'Warehouses', href: '/admin/warehouse' },
                    { label: 'Sheds', href: '/admin/warehouse/sheds' },
                ]}
            />
            <div className="w-full">
                <ShedForm mode="update" shed={shed} />
            </div>
        </>
    );
}
