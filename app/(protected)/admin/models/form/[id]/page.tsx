'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import ModelForm from '@/components/admin/model/ModelForm';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { ModelService, VehicleModel } from '@/services/model/model.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { Spin } from 'antd';

const UpdateModelPage = () => {
    const { id } = useParams();
    const [data, setData] = useState<VehicleModel | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!id) return;
            try {
                const res = await ModelService.fetchById(id as string);
                setData(res);
            } catch (error) {
                handleApiError(error, toasts);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Spin size="large" />
            </div>
        );
    }

    return (
        <>
            <PageBreadCrumb
                pageTitle="Update Model"
                breadcrumbs={[
                    { label: 'Settings', href: '/admin' },
                    { label: 'Models', href: '/admin/models' },
                ]}
            />
            <div className="mt-4 w-full max-w-6xl mx-auto">
                {data && <ModelForm mode="update" data={data} />}
            </div>
        </>
    );
};

export default UpdateModelPage;
