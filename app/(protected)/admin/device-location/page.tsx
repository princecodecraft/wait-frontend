'use client';

import { useMemo, useState } from 'react';
import { Button, Space, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useRouter } from 'next/navigation';
import { EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';


type DeviceLocation = {
  id: number;
  cameraName: string;
  deviceType: 'DOME' | 'BULLET' | 'PTZ';
  warehouse: string;
  floor: number;
  section: string;
  mountingType: 'WALL' | 'CEILING' | 'POLE';
  height: number;
  direction: 'NORTH' | 'SOUTH' | 'EAST' | 'WEST';
  status: 'ACTIVE' | 'INACTIVE';
};

const dummyData: DeviceLocation[] = [
  {
    id: 1,
    cameraName: 'Camera-01',
    deviceType: 'DOME',
    warehouse: 'Warehouse A',
    floor: 1,
    section: 'A',
    mountingType: 'CEILING',
    height: 4,
    direction: 'NORTH',
    status: 'ACTIVE',
  },
  {
    id: 2,
    cameraName: 'Camera-02',
    deviceType: 'BULLET',
    warehouse: 'Warehouse B',
    floor: 2,
    section: 'B',
    mountingType: 'WALL',
    height: 3,
    direction: 'EAST',
    status: 'INACTIVE',
  },
  {
    id: 3,
    cameraName: 'Camera-03',
    deviceType: 'PTZ',
    warehouse: 'Warehouse A',
    floor: 1,
    section: 'C',
    mountingType: 'POLE',
    height: 5,
    direction: 'WEST',
    status: 'ACTIVE',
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
        title: 'Camera',
        dataIndex: 'cameraName',
        key: 'cameraName',
        render: (v) => <span className="font-medium">{v}</span>,
      },
      {
        title: 'Type',
        dataIndex: 'deviceType',
        key: 'deviceType',
        render: (v) => <Tag color="blue">{v}</Tag>,
      },
      {
        title: 'Warehouse',
        dataIndex: 'warehouse',
        key: 'warehouse',
      },
      {
        title: 'Floor',
        dataIndex: 'floor',
        key: 'floor',
      },
      {
        title: 'Section',
        dataIndex: 'section',
        key: 'section',
      },
      {
        title: 'Mount',
        dataIndex: 'mountingType',
        key: 'mountingType',
        render: (v) => <Tag>{v}</Tag>,
      },
      {
        title: 'Height (m)',
        dataIndex: 'height',
        key: 'height',
      },
      {
        title: 'Direction',
        dataIndex: 'direction',
        key: 'direction',
      },
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (v) =>
          v === 'ACTIVE' ? (
            <Tag color="green">Active</Tag>
          ) : (
            <Tag color="red">Inactive</Tag>
          ),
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
              onClick={() =>
                router.push(`/admin/device-location/form/${record.id}`)
              }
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