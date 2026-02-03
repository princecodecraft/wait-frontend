'use client';

import { useMemo, useState } from 'react';
import { Button, Space, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useRouter } from 'next/navigation';
import { EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';

type DeviceLocation = {
  id: number;
  warehouse: string;
  location: string;
};

const dummyData: DeviceLocation[] = [
  {
    id: 1,
    warehouse: 'Warehouse A',
    location: 'Floor 1, Section A',
  },
  {
    id: 2,
    warehouse: 'Warehouse B',
    location: 'Floor 2, Section B',
  },
  {
    id: 3,
    warehouse: 'Warehouse A',
    location: 'Floor 1, Section C',
  },
];

const DeviceLocationListPage = () => {
  const router = useRouter();
  const [loading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const columns: ColumnsType<DeviceLocation> = useMemo(
    () => [
      {
        title: 'ID',
        dataIndex: 'id',
        key: 'id',
        width: 80,
      },
      {
        title: 'Warehouse',
        dataIndex: 'warehouse',
        key: 'warehouse',
        render: v => <span className="font-medium">{v}</span>,
      },
      {
        title: 'Location',
        dataIndex: 'location',
        key: 'location',
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 140,
        render: (_: unknown, record) => (
          <Space>
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => router.push(`/admin/device-location/form/${record.id}`)}
            >
              Edit
            </Button>
          </Space>
        ),
      },
    ],
    [router],
  );

  return (
    <>
      <PageBreadCrumb
        pageTitle="Device Locations"
        breadcrumbs={[{ label: 'Admin', href: '/admin' }]}
      />

      <div className="w-full bg-gray-100 rounded-xl p-4">
        <div className="flex items-center justify-end gap-2">
          <Button icon={<ReloadOutlined />}>Refresh</Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push('/admin/device-location/form')}
          >
            Add New
          </Button>
        </div>

        <Table<DeviceLocation>
          columns={columns}
          dataSource={dummyData}
          rowKey="id"
          loading={loading}
          className="mt-2"
          scroll={{ x: true }}
          pagination={{
            current: currentPage,
            pageSize,
            total: dummyData.length,
            showSizeChanger: true,
            pageSizeOptions: ['5', '10', '20', '50'],
            onChange: (page, size) => {
              setCurrentPage(page);
              setPageSize(size);
            },
          }}
        />
      </div>
    </>
  );
};

export default DeviceLocationListPage;
