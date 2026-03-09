'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Table, Button, Badge, Modal, Pagination, Spin } from 'antd';
import { PlusOutlined, ReloadOutlined, MinusOutlined, LoadingOutlined } from '@ant-design/icons';

import {
  WarehouseRecord,
  useWarehouseTable,
  WarehouseActiveState,
} from './hooks/useWarehouseTable';
import WarehouseFilter from './WarehouseFilter';
import RowActionsMenu from '@/components/common/RowActionsMenu';

const getTypePillTone = (value?: string) => {
  const normalized = (value || '').toLowerCase();
  if (normalized === 'distribution')
    return 'border-info-200 bg-info-50 text-[var(--color-app-status-info)]';
  if (normalized === 'storage')
    return 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]';
  return 'border-app-default bg-app-elevated text-app-muted';
};

const toActiveState = (value: unknown): WarehouseActiveState => {
  if (typeof value === 'boolean') return value ? 'active' : 'inactive';
  if (typeof value === 'number') {
    if (value === 1) return 'active';
    if (value === 0) return 'inactive';
    return 'unknown';
  }
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (['active', 'true', '1', 'enabled'].includes(normalized)) return 'active';
    if (['inactive', 'false', '0', 'disabled'].includes(normalized)) return 'inactive';
  }
  return 'unknown';
};

const resolveWarehouseActive = (record: WarehouseRecord): WarehouseActiveState => {
  const fromIsActive = toActiveState(record.isActive);
  if (fromIsActive !== 'unknown') return fromIsActive;
  return toActiveState(record.status);
};

const formatMetric = (value?: string | number | null) => {
  if (value === null || value === undefined || value === '') return '-';
  return value;
};

const WarehouseList = () => {
  const router = useRouter();
  const {
    filters,
    page,
    loading,
    result,
    isFilterOpen,
    setIsFilterOpen,
    loadingSheds,
    loadingChambers,
    loadingGates,
    loadingSections,
    fetchData,
    handleExpand,
    handleShedExpand,
    handleChamberExpand,
    handleGateExpand,
    handleApplyFilters,
    handlePageChange,
    handleDelete,
    contextHolder,
  } = useWarehouseTable();

  const showInitialLoadingState = loading && result.data.length === 0;

  const columns = useMemo(
    () => [
      {
        title: 'Name',
        dataIndex: 'warehouseName',
        key: 'warehouseName',
        render: (text: string) => (
          <span className="font-semibold text-[var(--color-app-text-primary)] dark:text-white">
            {text || '-'}
          </span>
        ),
      },
      {
        title: 'Code',
        dataIndex: 'warehouseCode',
        key: 'warehouseCode',
        render: (value: string) => (
          <span className="text-app-muted dark:text-gray-400">{value || '-'}</span>
        ),
      },
      {
        title: 'Type',
        dataIndex: 'warehouseType',
        key: 'warehouseType',
        render: (value: string) => (
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-theme-xs font-semibold ${getTypePillTone(value)} dark:border-transparent`}
          >
            {value || 'Unknown'}
          </span>
        ),
      },
      {
        title: 'Weight (MT)',
        key: 'weight',
        render: (_: unknown, record: WarehouseRecord) => (
          <div className="flex flex-col text-theme-xs">
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">
              Curr: {formatMetric(record.currentWeight ?? (record as any).currentweight)} MT
            </span>
            <span className="text-app-muted dark:text-gray-400">
              Max: {formatMetric(record.maxWeight)} MT
            </span>
          </div>
        ),
      },
      {
        title: 'Bags',
        key: 'bags',
        render: (_: unknown, record: WarehouseRecord) => (
          <div className="flex flex-col text-theme-xs">
            <span className="text-blue-600 dark:text-blue-400 font-medium">
              Curr: {formatMetric(record.currentNoOfBags)}
            </span>
            <span className="text-app-muted dark:text-gray-400">
              Max: {formatMetric(record.maxNoOfBags)}
            </span>
          </div>
        ),
      },
      {
        title: 'Active',
        key: 'active',
        render: (_: unknown, record: WarehouseRecord) => {
          const activeState = resolveWarehouseActive(record);
          return (
            <span
              className={`inline-flex rounded-full border px-2.5 py-1 text-theme-xs font-semibold ${
                activeState === 'active'
                  ? 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]'
                  : activeState === 'inactive'
                    ? 'border-error-200 bg-error-50 text-[var(--color-app-status-danger)]'
                    : 'border-app-default bg-app-elevated text-app-muted dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300'
              } dark:border-transparent`}
            >
              {activeState === 'active'
                ? 'Active'
                : activeState === 'inactive'
                  ? 'Inactive'
                  : 'Unknown'}
            </span>
          );
        },
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 120,
        render: (_: unknown, record: WarehouseRecord) => (
          <div className="flex w-full items-center justify-end">
            <RowActionsMenu
              entityLabel={record.warehouseName || 'warehouse'}
              onView={() => router.push(`/admin/warehouse/form/${record.id}`)}
              onEdit={() => router.push(`/admin/warehouse/form/${record.id}`)}
              onDelete={() => handleDelete(record)}
            />
          </div>
        ),
      },
    ],
    [handleDelete, router],
  );

  return (
    <div className="space-y-4 sm:space-y-5">
      {contextHolder}
      <section className="px-1 py-1 sm:px-0">
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          <Button
            icon={<ReloadOutlined className={loading ? 'animate-spin' : ''} />}
            onClick={fetchData}
            disabled={loading}
            aria-label="Refresh warehouse list"
            className="h-11 rounded-xl border-app-default px-4 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)] dark:border-gray-700 dark:text-gray-400 dark:hover:!border-gray-500 dark:hover:!text-white dark:bg-transparent"
          >
            Refresh
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push('/admin/warehouse/form')}
            aria-label="Create new warehouse"
            className="flex h-11 items-center gap-2 rounded-xl border-none bg-app-primary px-6 font-semibold shadow-theme-sm hover:!bg-[var(--color-app-secondary)]"
          >
            Add New
          </Button>
        </div>
      </section>

      <WarehouseFilter
        isFilterOpen={isFilterOpen}
        toggleFilter={() => setIsFilterOpen(prev => !prev)}
        initial={filters}
        onApply={handleApplyFilters}
        loading={loading}
      />

      <section
        className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-xs dark:bg-gray-800 dark:border-gray-700"
        aria-busy={loading}
      >
        {showInitialLoadingState ? (
          <div
            className="space-y-2 p-4 sm:p-5"
            role="status"
            aria-live="polite"
            aria-label="Loading warehouse list"
          >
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
            aria-label="Warehouse listing table"
          >
            <Table
              columns={columns as any}
              dataSource={result.data}
              loading={loading}
              rowKey="id"
              pagination={false}
              scroll={{ x: 'max-content' }}
              size="middle"
              expandable={{
                expandIcon: ({ expanded, onExpand, record }) => {
                  if (!record.sheds || record.sheds.length === 0) return null;
                  const isLoading = loadingSheds[record.id];
                  return (
                    <div
                      className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                        expanded
                          ? 'border-app-primary bg-app-primary text-white'
                          : 'border-gray-300 bg-white text-gray-500 hover:border-app-primary hover:text-app-primary dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400'
                      }`}
                      onClick={e => !isLoading && onExpand(record, e)}
                    >
                      {isLoading ? (
                        <LoadingOutlined className="text-xs" />
                      ) : expanded ? (
                        <MinusOutlined className="text-xs" />
                      ) : (
                        <PlusOutlined className="text-xs" />
                      )}
                    </div>
                  );
                },
                onExpand: handleExpand,
                expandedRowRender: warehouse => {
                  if (loadingSheds[warehouse.id]) {
                    return (
                      <div className="flex items-center justify-center p-8 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <Spin>
                          <div className="px-10" />
                        </Spin>
                      </div>
                    );
                  }
                  if (!warehouse.sheds || warehouse.sheds.length === 0) {
                    return (
                      <p className="m-0 text-app-muted dark:text-gray-400">No sheds available.</p>
                    );
                  }
                  return (
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <h4 className="mb-2 font-semibold text-gray-700 dark:text-gray-200">Sheds</h4>
                      <Table
                        columns={[
                          {
                            title: 'Warehouse Name',
                            key: 'warehouseName',
                            render: () => (
                              <span className="font-medium text-app-muted">
                                {warehouse.warehouseName}
                              </span>
                            ),
                          },
                          {
                            title: 'Shed Name',
                            key: 'shedName',
                            render: (_: any, shed: any) => (
                              <span className="font-medium text-[var(--color-app-text-primary)] dark:text-gray-100">
                                {shed.name || shed.shedName || '-'}
                              </span>
                            ),
                          },
                          { title: 'Length (m)', dataIndex: 'length', key: 'length' },
                          { title: 'Width (m)', dataIndex: 'width', key: 'width' },
                          { title: 'Height (m)', dataIndex: 'height', key: 'height' },
                          {
                            title: 'Floor Area',
                            dataIndex: 'floorarea',
                            key: 'floorarea',
                            render: (val: any) => formatMetric(val),
                          },
                          {
                            title: 'Volume',
                            dataIndex: 'grossStorageVolume',
                            key: 'grossStorageVolume',
                            render: (val: any) => formatMetric(val),
                          },
                        ]}
                        dataSource={warehouse.sheds}
                        pagination={false}
                        rowKey="id"
                        size="small"
                        scroll={{ x: 'max-content' }}
                        expandable={{
                          expandIcon: ({ expanded, onExpand, record }) => {
                            const isLoading = loadingChambers[record.id];
                            return (
                              <div
                                className={`flex h-5 w-5 cursor-pointer items-center justify-center rounded border transition-colors ${
                                  expanded
                                    ? 'border-orange-500 bg-orange-500 text-white'
                                    : 'border-gray-300 bg-white text-gray-500 hover:border-orange-500 hover:text-orange-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400'
                                }`}
                                onClick={e => !isLoading && onExpand(record, e)}
                              >
                                {isLoading ? (
                                  <LoadingOutlined className="text-[10px]" />
                                ) : expanded ? (
                                  <MinusOutlined className="text-[10px]" />
                                ) : (
                                  <PlusOutlined className="text-[10px]" />
                                )}
                              </div>
                            );
                          },
                          onExpand: (expanded, record) =>
                            handleShedExpand(expanded, record, warehouse.id),
                          expandedRowRender: (shed: any) => {
                            if (loadingChambers[shed.id]) {
                              return (
                                <div className="flex items-center justify-center p-6 bg-white dark:bg-gray-900 rounded-lg border border-gray-100 dark:border-gray-700 ml-6">
                                  <Spin size="small">
                                    <div className="px-10" />
                                  </Spin>
                                </div>
                              );
                            }
                            if (!shed.chambers || shed.chambers.length === 0) {
                              return (
                                <p className="m-0 text-app-muted dark:text-gray-400 pl-8">
                                  No chambers available.
                                </p>
                              );
                            }
                            return (
                              <div className="p-3 bg-white dark:bg-gray-900 rounded-lg border border-gray-100 dark:border-gray-700 ml-6">
                                <h5 className="mb-2 font-semibold text-gray-700 dark:text-gray-200">
                                  Chambers
                                </h5>
                                <Table
                                  columns={[
                                    {
                                      title: 'Warehouse Name',
                                      key: 'warehouseName',
                                      render: () => (
                                        <span className="font-medium text-app-muted">
                                          {warehouse.warehouseName}
                                        </span>
                                      ),
                                    },
                                    {
                                      title: 'Shed Name',
                                      key: 'shedName',
                                      render: (_: any, record: any) => {
                                        const s = record.Shed || record.shed || shed;
                                        return (
                                          <span className="font-medium text-app-muted">
                                            {s?.shedName || s?.name || '-'}
                                          </span>
                                        );
                                      },
                                    },
                                    {
                                      title: 'Chamber Name',
                                      dataIndex: 'chamberName',
                                      key: 'chamberName',
                                    },
                                  ]}
                                  dataSource={shed.chambers}
                                  pagination={false}
                                  rowKey="id"
                                  size="small"
                                  expandable={{
                                    expandIcon: ({ expanded, onExpand, record }) => {
                                      const isLoading = loadingGates[record.id];
                                      return (
                                        <div
                                          className={`flex h-4 w-4 cursor-pointer items-center justify-center rounded border transition-colors ${
                                            expanded
                                              ? 'border-blue-500 bg-blue-500 text-white'
                                              : 'border-gray-300 bg-white text-gray-500 hover:border-blue-500 hover:text-blue-500'
                                          }`}
                                          onClick={e => !isLoading && onExpand(record, e)}
                                        >
                                          {isLoading ? (
                                            <LoadingOutlined className="text-[8px]" />
                                          ) : expanded ? (
                                            <MinusOutlined className="text-[8px]" />
                                          ) : (
                                            <PlusOutlined className="text-[8px]" />
                                          )}
                                        </div>
                                      );
                                    },
                                    onExpand: (expanded, record) =>
                                      handleChamberExpand(expanded, record, warehouse.id, shed.id),
                                    expandedRowRender: (chamber: any) => {
                                      if (loadingGates[chamber.id]) {
                                        return (
                                          <div className="flex items-center justify-center p-4 bg-blue-50 dark:bg-gray-800 rounded border border-blue-100 ml-4">
                                            <Spin size="small">
                                              <div className="px-10" />
                                            </Spin>
                                          </div>
                                        );
                                      }
                                      if (!chamber.gates || chamber.gates.length === 0) {
                                        return (
                                          <p className="m-0 text-app-muted pl-6">
                                            No gates available.
                                          </p>
                                        );
                                      }
                                      return (
                                        <div className="p-3 bg-blue-50 dark:bg-gray-800 rounded border border-blue-100 ml-4">
                                          <h6 className="mb-1 font-semibold text-blue-700">
                                            Gates
                                          </h6>
                                          <Table
                                            columns={[
                                              {
                                                title: 'Warehouse Name',
                                                key: 'warehouseName',
                                                render: () => (
                                                  <span className="font-medium text-app-muted">
                                                    {warehouse.warehouseName}
                                                  </span>
                                                ),
                                              },
                                              {
                                                title: 'Shed Name',
                                                key: 'shedName',
                                                render: (_: any, record: any) => {
                                                  const s = record.Shed || record.shed || shed;
                                                  return (
                                                    <span className="font-medium text-app-muted">
                                                      {s?.shedName || s?.name || '-'}
                                                    </span>
                                                  );
                                                },
                                              },
                                              {
                                                title: 'Chamber Name',
                                                key: 'chamberName',
                                                render: () => (
                                                  <span className="font-medium text-app-muted">
                                                    {chamber.chamberName}
                                                  </span>
                                                ),
                                              },
                                              {
                                                title: 'Gate Name',
                                                dataIndex: 'gateName',
                                                key: 'gateName',
                                              },
                                            ]}
                                            dataSource={chamber.gates}
                                            pagination={false}
                                            rowKey="id"
                                            size="small"
                                            expandable={{
                                              expandIcon: ({ expanded, onExpand, record }) => {
                                                const isLoading = loadingSections[record.id];
                                                return (
                                                  <div
                                                    className={`flex h-4 w-4 cursor-pointer items-center justify-center rounded border transition-colors ${
                                                      expanded
                                                        ? 'border-green-500 bg-green-500 text-white'
                                                        : 'border-gray-300 bg-white text-gray-500 hover:border-green-500 hover:text-green-500'
                                                    }`}
                                                    onClick={e => !isLoading && onExpand(record, e)}
                                                  >
                                                    {isLoading ? (
                                                      <LoadingOutlined className="text-[8px]" />
                                                    ) : expanded ? (
                                                      <MinusOutlined className="text-[8px]" />
                                                    ) : (
                                                      <PlusOutlined className="text-[8px]" />
                                                    )}
                                                  </div>
                                                );
                                              },
                                              onExpand: (expanded, record) =>
                                                handleGateExpand(
                                                  expanded,
                                                  record,
                                                  warehouse.id,
                                                  shed.id,
                                                  chamber.id,
                                                ),
                                              expandedRowRender: (gate: any) => {
                                                if (loadingSections[gate.id]) {
                                                  return (
                                                    <div className="flex items-center justify-center p-4 bg-green-50 dark:bg-gray-850 rounded border border-green-100 ml-4">
                                                      <Spin size="small">
                                                        <div className="px-10" />
                                                      </Spin>
                                                    </div>
                                                  );
                                                }
                                                if (!gate.sections || gate.sections.length === 0) {
                                                  return (
                                                    <p className="m-0 text-app-muted pl-6">
                                                      No sections available.
                                                    </p>
                                                  );
                                                }
                                                return (
                                                  <div className="p-3 bg-green-50 dark:bg-gray-850 rounded border border-green-100 ml-4">
                                                    <h6 className="mb-1 font-semibold text-green-700">
                                                      Sections
                                                    </h6>
                                                    <Table
                                                      columns={[
                                                        {
                                                          title: 'Warehouse Name',
                                                          key: 'warehouseName',
                                                          render: () => (
                                                            <span className="font-medium text-app-muted">
                                                              {warehouse.warehouseName}
                                                            </span>
                                                          ),
                                                        },
                                                        {
                                                          title: 'Shed Name',
                                                          key: 'shedName',
                                                          render: (_: any, record: any) => {
                                                            const s =
                                                              record.Shed || record.shed || shed;
                                                            return (
                                                              <span className="font-medium text-app-muted">
                                                                {s?.shedName || s?.name || '-'}
                                                              </span>
                                                            );
                                                          },
                                                        },
                                                        {
                                                          title: 'Chamber Name',
                                                          key: 'chamberName',
                                                          render: () => (
                                                            <span className="font-medium text-app-muted">
                                                              {chamber.chamberName}
                                                            </span>
                                                          ),
                                                        },
                                                        {
                                                          title: 'Gate Name',
                                                          key: 'gateName',
                                                          render: () => (
                                                            <span className="font-medium text-app-muted">
                                                              {gate.gateName}
                                                            </span>
                                                          ),
                                                        },
                                                        {
                                                          title: 'Section',
                                                          dataIndex: 'sectionName',
                                                          key: 'sectionName',
                                                        },
                                                        {
                                                          title: 'Weight (MT)',
                                                          key: 'weight',
                                                          render: (_: any, record: any) => (
                                                            <div className="flex flex-col text-theme-xs">
                                                              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                                                Curr:{' '}
                                                                {formatMetric(record.currentWeight)}{' '}
                                                                MT
                                                              </span>
                                                              <span className="text-app-muted dark:text-gray-400">
                                                                Max:{' '}
                                                                {formatMetric(record.maxWeight)} MT
                                                              </span>
                                                            </div>
                                                          ),
                                                        },
                                                        {
                                                          title: 'Bags',
                                                          key: 'bags',
                                                          render: (_: any, record: any) => (
                                                            <div className="flex flex-col text-theme-xs">
                                                              <span className="text-blue-600 dark:text-blue-400 font-medium">
                                                                Curr:{' '}
                                                                {formatMetric(
                                                                  record.currentNoOfBags,
                                                                )}
                                                              </span>
                                                              <span className="text-app-muted dark:text-gray-400">
                                                                Max:{' '}
                                                                {formatMetric(record.maxNoOfBags)}
                                                              </span>
                                                            </div>
                                                          ),
                                                        },
                                                      ]}
                                                      dataSource={gate.sections}
                                                      pagination={false}
                                                      rowKey="id"
                                                      size="small"
                                                    />
                                                  </div>
                                                );
                                              },
                                            }}
                                          />
                                        </div>
                                      );
                                    },
                                  }}
                                />
                              </div>
                            );
                          },
                        }}
                      />
                    </div>
                  );
                },
              }}
              locale={{
                emptyText: (
                  <div
                    className="py-10 text-center text-sm text-app-muted dark:text-gray-400"
                    role="status"
                  >
                    No warehouses found for current filters.
                  </div>
                ),
              }}
            />
          </div>
        )}
        {!showInitialLoadingState && (
          <div className="border-t border-app-default px-4 py-3 sm:px-5 dark:border-gray-700">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p
                className="text-sm text-app-muted dark:text-gray-400"
                role="status"
                aria-live="polite"
              >
                Showing {(result.page - 1) * result.limit + 1}-
                {Math.min(result.page * result.limit, result.total)} of {result.total}
              </p>
              <Pagination
                current={page}
                pageSize={filters.limit}
                total={result.total}
                onChange={handlePageChange}
                showSizeChanger={false}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default WarehouseList;
