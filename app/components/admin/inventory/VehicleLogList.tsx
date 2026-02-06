'use client';
import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { Table, Button, Space, Tag, Input, Card, Spin, Pagination } from 'antd';
import { EyeOutlined, EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Search, Filter } from 'lucide-react';

const VehicleLogList = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState(searchParams.get('search') || '');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [limit] = useState(10);

  // Mock data source
  const allData = [
    {
      key: '1',
      visitId: 'V-4491',
      vehNo: 'WB 23 A 1234',
      transporter: 'Global Logistics',
      driver: 'Rajesh Kumar',
      status: 'In Gate',
      entryTime: '2026-02-05 10:30',
      type: 'Inbound',
    },
    {
      key: '2',
      visitId: 'V-4492',
      vehNo: 'BR 01 B 5678',
      transporter: 'Express Freight',
      driver: 'Sunil Singh',
      status: 'Weighing',
      entryTime: '2026-02-05 11:15',
      type: 'Outbound',
    },
    {
      key: '3',
      visitId: 'V-4489',
      vehNo: 'JH 05 C 9012',
      transporter: 'North Carriers',
      driver: 'Manoj Roy',
      status: 'Completed',
      entryTime: '2026-02-05 09:45',
      type: 'Transfer',
    },
    {
      key: '4',
      visitId: 'V-4501',
      vehNo: 'OD 02 D 3456',
      transporter: 'East India Cargo',
      driver: 'Deepak Das',
      status: 'In Gate',
      entryTime: '2026-02-05 12:00',
      type: 'Inbound',
    },
  ];

  const [displayData, setDisplayData] = useState(allData);

  const syncQuery = useCallback(
    (nextSearch: string, nextPage: number) => {
      const params = new URLSearchParams();
      if (nextSearch) params.set('search', nextSearch);
      if (nextPage > 1) params.set('page', String(nextPage));
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname);
    },
    [router, pathname],
  );

  const fetchData = useCallback(() => {
    setLoading(true);
    // Simulate API delay
    setTimeout(() => {
      const filtered = allData.filter(
        item =>
          item.visitId.toLowerCase().includes(searchText.toLowerCase()) ||
          item.vehNo.toLowerCase().includes(searchText.toLowerCase()),
      );
      setDisplayData(filtered);
      setLoading(false);
    }, 500);
  }, [searchText]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchText(val);
    setPage(1);
    syncQuery(val, 1);
  };

  const handlePageChange = (p: number) => {
    setPage(p);
    syncQuery(searchText, p);
  };

  const columns = useMemo(
    () => [
      {
        title: 'Visit ID',
        dataIndex: 'visitId',
        key: 'visitId',
        render: (text: string) => (
          <span className="font-bold text-brand-600 font-mono tracking-wider">{text}</span>
        ),
      },
      {
        title: 'Vehicle Number',
        dataIndex: 'vehNo',
        key: 'vehNo',
        render: (text: string) => <span className="font-semibold">{text}</span>,
      },
      { title: 'Transporter', dataIndex: 'transporter', key: 'transporter' },
      {
        title: 'Type',
        dataIndex: 'type',
        key: 'type',
        render: (t: string) => (
          <Tag color="blue" className="rounded-full px-3">
            {t}
          </Tag>
        ),
      },
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (status: string) => {
          let color = 'default';
          if (status === 'Completed') color = 'success';
          if (status === 'In Gate') color = 'processing';
          if (status === 'Weighing') color = 'warning';
          return (
            <Tag color={color} className="uppercase font-bold text-[10px] tracking-widest">
              {status}
            </Tag>
          );
        },
      },
      {
        title: 'Entry Time',
        dataIndex: 'entryTime',
        key: 'entryTime',
        render: (text: string) => <span className="text-gray-500 text-xs">{text}</span>,
      },
      {
        title: 'Actions',
        key: 'actions',
        fixed: 'right' as const,
        width: 100,
        render: () => (
          <Space>
            <Button
              icon={<EyeOutlined />}
              size="small"
              className="hover:!text-brand-500 hover:!border-brand-500"
            />
            <Button
              icon={<EditOutlined />}
              size="small"
              className="hover:!text-brand-500 hover:!border-brand-500"
            />
          </Space>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative w-full sm:w-96">
          <Input
            prefix={<Search className="w-4 h-4 text-gray-400 mr-2" />}
            placeholder="Search by Visit ID or Vehicle No..."
            className="rounded-xl h-11 shadow-sm border-gray-200"
            value={searchText}
            onChange={handleSearchChange}
            allowClear
          />
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <Button
            icon={<ReloadOutlined className={loading ? 'animate-spin' : ''} />}
            onClick={fetchData}
            disabled={loading}
            className="h-11 px-4 rounded-xl border-gray-200"
          />
          <Button
            icon={<Filter className="w-4 h-4" />}
            className="h-11 px-6 rounded-xl border-gray-200"
          >
            Filters
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            className="h-11 px-6 rounded-xl bg-secondary hover:!bg-primary border-none shadow-md flex items-center gap-2 font-semibold"
            onClick={() => router.push('/admin/inventory-logs/entry-exit/vehicle/form')}
          >
            New Entry
          </Button>
        </div>
      </div>

      <Card
        className="shadow-lg border-none rounded-2xl overflow-hidden bg-white dark:bg-gray-900"
        styles={{ body: { padding: 0 } }}
      >
        <Spin spinning={loading} tip="Loading data...">
          <Table
            dataSource={displayData}
            columns={columns}
            pagination={false}
            scroll={{ x: 'max-content' }}
            className="custom-table"
            rowClassName={() => 'hover:bg-gray-50/50 transition-colors'}
          />
        </Spin>
        <div className="flex justify-between items-center p-6 border-t border-gray-50 dark:border-gray-800">
          <span className="text-sm text-gray-500">
            Showing {displayData.length > 0 ? (page - 1) * limit + 1 : 0}-
            {Math.min(page * limit, displayData.length)} of {displayData.length} records
          </span>
          <Pagination
            current={page}
            pageSize={limit}
            total={displayData.length}
            onChange={handlePageChange}
            showSizeChanger={false}
            className="custom-pagination"
          />
        </div>
      </Card>
    </div>
  );
};

export default VehicleLogList;
