import React from 'react';
import MakeModelList from '@/components/admin/make-model/MakeModelList';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';

const ModelsPage = () => {
  return (
    <>
      <PageBreadCrumb
        pageTitle="Make/Model Name"
        pageDescription="Manage registered brands and models."
        breadcrumbs={[{ label: 'Settings', href: '/admin/settings' }]}
      />
      <MakeModelList />
    </>
  );
};

export default ModelsPage;
