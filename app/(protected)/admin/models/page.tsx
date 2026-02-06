'use client';

import React from 'react';
import ModelList from '@/components/admin/model/ModelList';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';

const ModelsPage = () => {
    return (
        <>
            <PageBreadCrumb
                pageTitle="Vehicle Models"
                breadcrumbs={[
                    { label: 'Settings', href: '/admin/settings' },
                ]}
            />
            <div className="mt-4 w-full max-w-6xl mx-auto">
                <ModelList />
            </div>
        </>
    );
};

export default ModelsPage;
