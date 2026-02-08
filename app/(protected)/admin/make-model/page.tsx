'use client';

import React from 'react';
import ModelList from '@/components/admin/model/ModelList';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';

const ModelsPage = () => {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Make/Model Name"
        pageDescription="Manage registered makes, brands, and model year entries."
        breadcrumbs={[{ label: 'Settings', href: '/admin/settings' }]}
      />
      <ModelList />
    </>
  );
};

export default ModelsPage;
