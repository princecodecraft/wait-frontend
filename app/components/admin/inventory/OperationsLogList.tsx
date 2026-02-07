'use client';
import React, { useMemo, useState, useCallback } from 'react';
import { Table, Button, Space, Tag, Input, Card, Spin, Pagination } from 'antd';
import { EyeOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Search, Filter } from 'lucide-react';

const MOCK_OPERATIONS_DATA = [
  {
    key: '1',
    visitId: 'V-4491',
    vehNo: 'WB 23 A 1234',
    type: 'Unloading',
    commodity: 'Rice',
    qty: '450 Bags',
    supervisor: 'Amit Das',
    status: 'In-Progress',
    time: '2026-02-05 10:45',
  },
  {
    key: '2',
    visitId: 'V-4492',
    vehNo: 'BR 01 B 5678',
    type: 'Loading',
    commodity: 'Wheat',
    qty: '22.5 MT',
    supervisor: 'S. K. Paul',
    status: 'Completed',
    time: '2026-02-05 11:30',
  },
];

const OperationsLogList = () => {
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
    return MOCK_OPERATIONS_DATA.filter(
      item =>
        item.visitId.toLowerCase().includes(term) ||
        item.vehNo.toLowerCase().includes(term) ||
        item.commodity.toLowerCase().includes(term),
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
          <span className="font-mono font-bold text-app-primary">{text}</span>
        ),
      },
      {
        title: 'Vehicle Number',
        dataIndex: 'vehNo',
        key: 'vehNo',
        render: (text: string) => <span className="font-semibold">{text}</span>,
      },
      {
        title: 'Operation',
        dataIndex: 'type',
        key: 'type',
        render: (t: string) => (
          <Tag color={t === 'Loading' ? 'blue' : 'orange'} className="rounded-full px-4">
            {t}
          </Tag>
        ),
      },
      {
        title: 'Commodity',
        dataIndex: 'commodity',
        key: 'commodity',
        render: (t: string) => <span className="font-medium">{t}</span>,
      },
      { title: 'Quantity', dataIndex: 'qty', key: 'qty' },
      { title: 'Supervisor', dataIndex: 'supervisor', key: 'supervisor' },
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (status: string) => (
          <Tag
            color={status === 'Completed' ? 'success' : 'processing'}
            className="font-bold uppercase text-[10px] tracking-widest px-3"
          >
            {status}
          </Tag>
        ),
      },
      {
        title: 'Actions',
        key: 'actions',
        fixed: 'right' as const,
        width: 100,
        render: () => (
          <Space>
            <Button icon={<EyeOutlined />} size="small" />
            <Button icon={<PlusOutlined />} size="small" title="Record Sub-operation" />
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
            placeholder="Search by ID, Vehicle, or Commodity..."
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
            onClick={() => router.push('/admin/inventory-logs/loading-unloading/form')}
          >
            Record Operation
          </Button>
        </div>
      </div>

      <Card
        className="overflow-hidden rounded-2xl border-none bg-app-surface shadow-theme-lg"
        styles={{ body: { padding: 0 } }}
      >
        <Spin spinning={loading} tip="Fetching operations...">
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
          <span className="text-sm text-app-muted">Showing {displayData.length} records</span>
          <Pagination
            current={page}
            pageSize={limit}
            total={displayData.length}
            onChange={handlePageChange}
            showSizeChanger={false}
          />
        </div>
      </Card>
    </div>
  );
};

export default OperationsLogList;
