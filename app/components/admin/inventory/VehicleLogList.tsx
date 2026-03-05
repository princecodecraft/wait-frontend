'use client';
import React, { useMemo, useState, useCallback } from 'react';
import { Table, Button, Input, Pagination, message, Modal } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { ArrowDownLeft, ArrowUpRight, ArrowRightLeft, Search, Filter, LogOut } from 'lucide-react';
import { Tooltip, Drawer, Descriptions, Badge, Divider, Tag } from 'antd';
import RowActionsMenu from '@/components/common/RowActionsMenu';
import { InventoryLogService } from '@/services/inventory/inventory-log.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';

type VehicleLogRecord = {
  id: string | number;
  VisitId?: string;
  challanNo: string;
  vehicle:
    | string
    | {
        truckNumber: string;
      };
  driverName: string;
  status: string;
  entryTime: string;
  visitType: string;
  commodity: string;
  bagWeightKg?: number;
  expectedQuantity?: number;
  expectedBags?: string | number;
};

const getTypePillTone = (value?: string) => {
  const normalized = (value || '').toLowerCase();
  if (normalized === 'inward' || normalized === 'inbound')
    return 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]';
  if (normalized === 'outward' || normalized === 'outbound')
    return 'border-warning-200 bg-warning-100 text-[var(--color-app-status-warning)]';
  if (normalized === 'transfer')
    return 'border-info-200 bg-info-50 text-[var(--color-app-status-info)]';
  return 'border-app-default bg-app-elevated text-app-muted';
};

const VehicleLogList = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState(searchParams.get('search') || '');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [limit] = useState(10);

  const [result, setResult] = useState({
    data: [] as VehicleLogRecord[],
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<VehicleLogRecord | null>(null);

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

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await InventoryLogService.fetchVehicleEntries({
        search: searchText || undefined,
        page,
        limit,
      });
      setResult(res);
    } catch (e) {
      handleApiError(e, toasts);
    } finally {
      setLoading(false);
    }
  }, [searchText, page, limit]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const runRefresh = fetchData;

  const displayData = useMemo(
    () =>
      result.data.map((item, idx) => ({
        ...item,
        _rowKey: String(item.id || item.VisitId || `row-${idx}`),
      })),
    [result.data],
  );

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

  const handleDelete = async (id: string | number) => {
    try {
      await InventoryLogService.deleteVehicleEntry(id);
      message.success('Vehicle log deleted successfully');
      fetchData();
    } catch (e) {
      handleApiError(e, message as any);
    }
  };

  const handleViewDetails = (record: VehicleLogRecord) => {
    setSelectedRecord(record);
    setDrawerVisible(true);
  };

  const columns = useMemo(
    () => [
      {
        title: 'Visit ID',
        dataIndex: 'VisitId',
        key: 'VisitId',
        render: (text: string) => (
          <span className="text-app-muted dark:text-gray-400 font-bold">{text || '-'}</span>
        ),
      },
      {
        title: 'Truck Number',
        key: 'truckNumber',
        render: (_: unknown, row: VehicleLogRecord) => {
          const truckNumber =
            typeof row.vehicle === 'string' ? row.vehicle : row.vehicle?.truckNumber;
          return (
            <span className="text-app-muted dark:text-gray-400 font-medium">
              {truckNumber || '-'}
            </span>
          );
        },
      },
      {
        title: 'Challan No',
        dataIndex: 'challanNo',
        key: 'challanNo',
        render: (text: string) => (
          <span className="text-app-muted dark:text-gray-400">{text || '-'}</span>
        ),
      },
      {
        title: 'Mode',
        dataIndex: 'mode',
        key: 'mode',
        render: (mode: string) => {
          const isAI = (mode || '').toUpperCase() === 'AI';
          return (
            <Tag
              color={isAI ? 'green' : 'purple'}
              className="rounded-md font-medium text-[10px] uppercase"
            >
              {mode || 'MANUAL'}
            </Tag>
          );
        },
      },
      {
        title: 'Bag Weight (Kg)',
        dataIndex: 'bagWeightKg',
        key: 'bagWeightKg',
        render: (val: number) => (
          <span className="text-app-muted dark:text-gray-400 font-medium">{val ?? '-'}</span>
        ),
      },
      {
        title: 'Expected Qty',
        key: 'expectedQuantity',
        render: (_: any, row: VehicleLogRecord) => {
          const val = row.expectedQuantity ?? row.expectedBags;
          return (
            <span className="text-app-muted dark:text-gray-400 font-medium">{val ?? '-'}</span>
          );
        },
      },
      {
        title: 'Driver',
        dataIndex: 'driverName',
        key: 'driverName',
        render: (text: string) => (
          <span className="text-app-muted dark:text-gray-400">{text || '-'}</span>
        ),
      },
      {
        title: 'Type',
        dataIndex: 'visitType',
        key: 'visitType',
        render: (t: string) => {
          const normalized = (t || '').toLowerCase();
          let Icon = ArrowRightLeft;
          let label = t || 'Unknown';

          if (normalized === 'inward' || normalized === 'inbound') {
            Icon = ArrowDownLeft;
            label = 'Inward';
          } else if (normalized === 'outward' || normalized === 'outbound') {
            Icon = ArrowUpRight;
            label = 'Outward';
          } else if (normalized === 'transfer') {
            Icon = ArrowRightLeft;
            label = 'Transfer';
          }

          return (
            <Tooltip title={label}>
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full border shadow-theme-xs ${getTypePillTone(t)} dark:border-gray-700`}
              >
                <Icon size={16} strokeWidth={2.5} />
              </span>
            </Tooltip>
          );
        },
      },
      {
        title: 'Entry Time',
        dataIndex: 'entryTime',
        key: 'entryTime',
        render: (text: string) => (
          <span className="text-app-muted dark:text-gray-400">
            {text
              ? new Date(text).toLocaleString(undefined, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })
              : '-'}
          </span>
        ),
      },
      {
        title: 'Actions',
        key: 'actions',
        fixed: 'right' as const,
        width: 88,
        render: (_: unknown, row: VehicleLogRecord) => (
          <div className="flex w-full items-center justify-end" onClick={e => e.stopPropagation()}>
            <RowActionsMenu
              entityLabel={
                typeof row.vehicle === 'string'
                  ? row.vehicle
                  : row.vehicle?.truckNumber || 'vehicle log'
              }
              onView={() => handleViewDetails(row)}
              onEdit={() => {
                const actionId = row.id || row.VisitId;
                router.push(
                  `/admin/inventory-logs/entry-exit/vehicle/form?id=${encodeURIComponent(actionId || '')}&edit=1`,
                );
              }}
              onDelete={() => {
                Modal.confirm({
                  title: 'Delete Log',
                  content: 'Are you sure you want to delete this vehicle log?',
                  onOk: () => handleDelete(row.id || row.VisitId || ''),
                });
              }}
            />
          </div>
        ),
      },
    ],
    [router],
  );

  const showInitialLoadingState = loading && displayData.length === 0;

  return (
    <div className="space-y-4 sm:space-y-5">
      <section className="px-1 py-1 sm:px-0">
        <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Input
              prefix={
                <Search className="mr-2 h-4 w-4 text-[var(--color-app-text-subtle)] dark:text-gray-400" />
              }
              placeholder="Search by Visit ID or Vehicle No..."
              className="h-11 rounded-xl border-app-default shadow-theme-xs dark:bg-gray-800 dark:border-gray-700 dark:text-white dark:placeholder-gray-500"
              value={searchText}
              onChange={handleSearchChange}
              allowClear
            />
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
            <Button
              icon={<ReloadOutlined className={loading ? 'animate-spin' : ''} />}
              onClick={runRefresh}
              disabled={loading}
              aria-label="Refresh vehicle logs"
              className="h-11 rounded-xl border-app-default px-4 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)] dark:border-gray-700 dark:text-gray-400 dark:hover:!border-gray-500 dark:hover:!text-white dark:bg-transparent"
            >
              Refresh
            </Button>
            <Button
              icon={<Filter className="h-4 w-4" />}
              className="h-11 rounded-xl border-app-default px-6 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)] dark:border-gray-700 dark:text-gray-400 dark:hover:!border-gray-500 dark:hover:!text-white dark:bg-transparent"
            >
              Filters
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              className="flex h-11 items-center gap-2 rounded-xl border-none bg-emerald-600 px-6 font-semibold shadow-theme-sm hover:!bg-emerald-700"
              onClick={() => router.push('/admin/inventory-logs/entry-exit/vehicle/form?tab=1')}
            >
              Entry Vehicle
            </Button>
          </div>
        </div>
      </section>

      <section
        className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-xs dark:bg-gray-800 dark:border-gray-700"
        aria-busy={loading}
      >
        {showInitialLoadingState ? (
          <div className="space-y-2 p-4 sm:p-5" role="status" aria-live="polite">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-11 animate-pulse rounded-lg border border-app-default bg-app-elevated dark:bg-gray-700 dark:border-gray-600"
              />
            ))}
          </div>
        ) : (
          <div
            className="warehouse-table-modern overflow-x-auto p-3 sm:p-4"
            role="region"
            aria-label="Vehicle logs table"
          >
            <Table<VehicleLogRecord>
              dataSource={displayData}
              columns={columns}
              loading={loading}
              rowKey="_rowKey"
              onRow={record => ({
                onClick: () => handleViewDetails(record),
                className:
                  'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors',
              })}
              pagination={false}
              scroll={{ x: 'max-content' }}
              size="middle"
              locale={{
                emptyText: (
                  <div
                    className="py-10 text-center text-sm text-app-muted dark:text-gray-400"
                    role="status"
                  >
                    No vehicle logs found.
                  </div>
                ),
              }}
            />
          </div>
        )}

        {!showInitialLoadingState && (
          <div className="border-t border-app-default px-4 py-3 sm:px-5 dark:border-gray-700">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm text-app-muted dark:text-gray-400">
                Showing {displayData.length > 0 ? (result.page - 1) * result.limit + 1 : 0}-
                {Math.min(result.page * result.limit, result.total)} of {result.total} records
              </span>
              <Pagination
                current={page}
                pageSize={limit}
                total={result.total}
                onChange={handlePageChange}
                showSizeChanger={false}
              />
            </div>
          </div>
        )}
      </section>

      <Drawer
        title={
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold">Vehicle Visit Details</span>
            <Tag color={selectedRecord?.status === 'COMPLETED' ? 'green' : 'orange'}>
              {selectedRecord?.status || 'IN_PROGRESS'}
            </Tag>
          </div>
        }
        placement="right"
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
        size="large"
        extra={
          <Button
            type="primary"
            onClick={() => {
              const actionId = selectedRecord?.id || selectedRecord?.VisitId;
              router.push(`/admin/inventory-logs/entry-exit/vehicle/form?id=${actionId}&edit=1`);
            }}
          >
            Edit Log
          </Button>
        }
      >
        {selectedRecord && (
          <div className="space-y-8">
            <section>
              <h3 className="mb-4 text-base font-semibold flex items-center gap-2 text-emerald-600">
                <ArrowDownLeft size={20} /> Entry Details (Gate In)
              </h3>
              <Descriptions bordered column={1} size="small">
                <Descriptions.Item label="Visit ID">
                  <strong>{selectedRecord.VisitId || '-'}</strong>
                </Descriptions.Item>
                <Descriptions.Item label="Truck Number">
                  <strong>
                    {typeof selectedRecord.vehicle === 'string'
                      ? selectedRecord.vehicle
                      : selectedRecord.vehicle?.truckNumber}
                  </strong>
                </Descriptions.Item>
                <Descriptions.Item label="Challan / DO No">
                  {selectedRecord.challanNo}
                </Descriptions.Item>
                <Descriptions.Item label="Expected Quantity">
                  {selectedRecord.expectedQuantity || selectedRecord.expectedBags || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Bag Weight (Kg)">
                  {selectedRecord.bagWeightKg || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Driver Name">
                  {selectedRecord.driverName}
                </Descriptions.Item>
                <Descriptions.Item label="Visit Type">
                  <Badge
                    status={
                      selectedRecord.visitType?.toLowerCase() === 'inward' ? 'success' : 'warning'
                    }
                    text={selectedRecord.visitType}
                  />
                </Descriptions.Item>
                <Descriptions.Item label="Commodity">{selectedRecord.commodity}</Descriptions.Item>
                <Descriptions.Item label="Entry Time">
                  {new Date(selectedRecord.entryTime).toLocaleString()}
                </Descriptions.Item>
              </Descriptions>
            </section>

            <Divider />

            <section>
              <h3 className="mb-4 text-base font-semibold flex items-center gap-2 text-orange-600">
                <ArrowUpRight size={20} /> Exit Details (Gate Out)
              </h3>
              {selectedRecord.status === 'COMPLETED' ? (
                <Descriptions bordered column={1} size="small">
                  <Descriptions.Item label="Exit Gate">Gate-01 (Example)</Descriptions.Item>
                  <Descriptions.Item label="Exit Time">
                    {/* Placeholder for real exit time if available in Record */}
                    {new Date(selectedRecord.entryTime).toLocaleString()}
                  </Descriptions.Item>
                  <Descriptions.Item label="Remarks">
                    Visit cycle completed successfully.
                  </Descriptions.Item>
                </Descriptions>
              ) : (
                <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-gray-400">
                  Vehicle is still inside the premises.
                  <div className="mt-3">
                    <Button
                      size="small"
                      type="link"
                      onClick={() => {
                        const actionId = selectedRecord.id || selectedRecord.VisitId;
                        router.push(
                          `/admin/inventory-logs/entry-exit/vehicle/form?id=${actionId}&tab=3`,
                        );
                      }}
                    >
                      Process Gate Out Now →
                    </Button>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default VehicleLogList;
