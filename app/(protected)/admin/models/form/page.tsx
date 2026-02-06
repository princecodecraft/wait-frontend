'use client';

import React from 'react';
import ModelForm from '@/components/admin/model/ModelForm';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';

const CreateModelPage = () => {
    return (
        <>
            <PageBreadCrumb
                pageTitle="Add New Model"
                breadcrumbs={[
                    { label: 'Settings', href: '/admin/settings' },
                    { label: 'Models', href: '/admin/models' },
                ]}
            />
            <div className="mt-4 w-full max-w-6xl mx-auto">
                <ModelForm mode="create" />
            </div>
        </>
    );
};

export default CreateModelPage;
