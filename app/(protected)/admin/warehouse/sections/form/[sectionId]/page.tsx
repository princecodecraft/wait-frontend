'use client';

import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import SectionForm from '@/components/admin/warehouse/sections/SectionForm';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { SectionService } from '@/services/warehouse/section.service';
import { Section } from '@/types/section.types';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';

export default function UpdateSectionPage() {
    const params = useParams();
    const [section, setSection] = useState<Section | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchSection = useCallback(async () => {
        try {
            const data = await SectionService.fetchById(params.sectionId as string);
            setSection(data);
        } catch (error) {
            if (!isCanceledError(error)) {
                toasts.error('Failed to fetch section details');
            }
        } finally {
            setLoading(false);
        }
    }, [params.sectionId]);

    useEffect(() => {
        fetchSection();
    }, [fetchSection]);

    if (loading) return <div>Loading...</div>;

    return (
        <>
            <PageBreadCrumb
                pageTitle="Update Section"
                breadcrumbs={[
                    { label: 'Admin', href: '/admin' },
                    { label: 'Warehouses', href: '/admin/warehouse' },
                    { label: 'Sections', href: '/admin/warehouse/sections' },
                ]}
            />
            <div className="w-full">
                <SectionForm mode="update" section={section} />
            </div>
        </>
    );
}
