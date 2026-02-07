'use client';
import React, { useMemo, useState, useCallback } from 'react';
import { Table, Button, Space, Tag, Input, Card, Spin, Pagination } from 'antd';
import { EyeOutlined, EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Search, Filter } from 'lucide-react';

const MOCK_VEHICLE_DATA = [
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

const VehicleLogList = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState(searchParams.get('search') || '');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [limit] = useState(10);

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

  const runRefresh = useCallback(() => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 350);
  }, []);

  const displayData = useMemo(() => {
    const term = searchText.toLowerCase();
    return MOCK_VEHICLE_DATA.filter(
      item => item.visitId.toLowerCase().includes(term) || item.vehNo.toLowerCase().includes(term),
    );
  }, [searchText]);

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
          <span className="font-mono font-bold tracking-wider text-app-primary">{text}</span>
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
        render: (text: string) => <span className="text-xs text-app-muted">{text}</span>,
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
              className="hover:!text-app-primary hover:!border-[var(--color-app-primary)]"
            />
            <Button
              icon={<EditOutlined />}
              size="small"
              className="hover:!text-app-primary hover:!border-[var(--color-app-primary)]"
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
            prefix={<Search className="mr-2 h-4 w-4 text-[var(--color-app-text-subtle)]" />}
            placeholder="Search by Visit ID or Vehicle No..."
            className="h-11 rounded-xl border-app-default shadow-theme-xs"
            value={searchText}
            onChange={handleSearchChange}
            allowClear
          />
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <Button
            icon={<ReloadOutlined className={loading ? 'animate-spin' : ''} />}
            onClick={runRefresh}
            disabled={loading}
            className="h-11 rounded-xl border-app-default px-4"
          />
          <Button
            icon={<Filter className="w-4 h-4" />}
            className="h-11 rounded-xl border-app-default px-6"
          >
            Filters
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            className="flex h-11 items-center gap-2 rounded-xl border-none bg-app-primary px-6 font-semibold shadow-theme-sm hover:!bg-[var(--color-app-secondary)]"
            onClick={() => router.push('/admin/inventory-logs/entry-exit/vehicle/form')}
          >
            New Entry
          </Button>
        </div>
      </div>

      <Card
        className="overflow-hidden rounded-2xl border-none bg-app-surface shadow-theme-lg"
        styles={{ body: { padding: 0 } }}
      >
        <Spin spinning={loading} tip="Loading data...">
          <Table
            dataSource={displayData}
            columns={columns}
            pagination={false}
            scroll={{ x: 'max-content' }}
            className="custom-table"
            rowClassName={() => 'transition-colors hover:bg-app-elevated'}
          />
        </Spin>
        <div className="flex items-center justify-between border-t border-app-default p-6">
          <span className="text-sm text-app-muted">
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
