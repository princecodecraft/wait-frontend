'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { Button, Space, Table, Tag, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useRouter } from 'next/navigation';
import { EditOutlined, PlusOutlined, ReloadOutlined, DeleteOutlined } from '@ant-design/icons';
import { DeviceLocation, DeviceLocationService } from '@/services/deviceLocation/deviceLocation.service';
import { toasts } from '@/hooks/useToast';
import { handleApiError } from '@/lib/http/handleApiError';

const DeviceLocationList = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState<DeviceLocation[]>([]);
    const [total, setTotal] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            console.log("Fetching device locations...");
            const res = await DeviceLocationService.fetchList({
                page: currentPage,
                limit: pageSize,
            });
            console.log("List Response Data:", res.data);
            setData(res.data || []);
            setTotal(res.total || 0);
        } catch (error) {
            console.error("Fetch Error:", error);
            handleApiError(error, toasts);
        } finally {
            setLoading(false);
        }
    }, [currentPage, pageSize]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleDelete = async (id: number) => {
        try {
            await DeviceLocationService.delete(id);
            toasts.success('Device location deleted successfully');
            fetchData(); // Refresh list
        } catch (error) {
            handleApiError(error, toasts);
        }
    };

    const columns: ColumnsType<DeviceLocation> = useMemo(
        () => [
            {
                title: 'ID',
                dataIndex: 'id',
                key: 'id',
                width: 60,
            },
            {
                title: 'Warehouse',
                key: 'warehouse',
                render: (_, record) => {
                    const name = record.warehouse?.warehouseName;
                    const id = record.warehouse?.id || record.warehouse_id || record.warehouseId;
                    return (
                        <span className="font-semibold text-gray-700">
                            {name ? name : id ? `ID: ${id}` : 'N/A'}
                        </span>
                    );
                },
            },
            {
                title: 'Location',
                dataIndex: 'location',
                key: 'location',
                render: (text) => <Tag color="blue">{text}</Tag>,
            },
            {
                title: 'Floor',
                dataIndex: 'floorNumber',
                key: 'floorNumber',
            },
            {
                title: 'Section',
                dataIndex: 'section',
                key: 'section',
            },
            {
                title: 'Mounting',
                dataIndex: 'mountingType',
                key: 'mountingType',
                render: (text) => <Tag>{text}</Tag>,
            },
            {
                title: 'View',
                dataIndex: 'viewDirection',
                key: 'viewDirection',
            },
            {
                title: 'Actions',
                key: 'actions',
                width: 120,
                render: (_: unknown, record) => (
                    <Space>
                        <Button
                            type="text"
                            icon={<EditOutlined className="text-blue-500" />}
                            onClick={() => router.push(`/admin/device-location/form/${record.id}`)}
                        />
                        <Popconfirm
                            title="Are you sure to delete this location?"
                            onConfirm={() => handleDelete(record.id)}
                            okText="Yes"
                            cancelText="No"
                        >
                            <Button type="text" danger icon={<DeleteOutlined />} />
                        </Popconfirm>
                    </Space>
                ),
            },
        ],
        [router, fetchData],
    );

    return (
        <div className="w-full bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800">Device Location List</h2>
                <div className="flex gap-2">
                    <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>
                        Refresh
                    </Button>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        className="bg-secondary hover:!bg-primary"
                        onClick={() => router.push('/admin/device-location/form')}
                    >
                        Add New
                    </Button>
                </div>
            </div>

            <Table<DeviceLocation>
                columns={columns}
                dataSource={data}
                rowKey="id"
                loading={loading}
                pagination={{
                    current: currentPage,
                    pageSize,
                    total,
                    showSizeChanger: true,
                    pageSizeOptions: ['10', '20', '50'],
                    onChange: (page, size) => {
                        setCurrentPage(page);
                        setPageSize(size);
                    },
                }}
                scroll={{ x: 'max-content' }}
            />
        </div>
    );
};

export default DeviceLocationList;
