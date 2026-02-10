'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { Button, Modal, Pagination, Table, Tooltip, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useRouter } from 'next/navigation';
import { ExclamationCircleOutlined, PlusOutlined, ReloadOutlined, DeleteOutlined } from '@ant-design/icons';

import { VehicleModel, MakeModelService } from '@/services/make-model/make-model.service';
import { toasts } from '@/hooks/useToast';
import { handleApiError } from '@/lib/http/handleApiError';
import RowActionsMenu from '@/components/common/RowActionsMenu';
import BrandForm from './BrandForm';
import ModelForm from './ModelForm';

const MakeModelList = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState<VehicleModel[]>([]);
    const [total, setTotal] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(10);

    const [isBrandFormOpen, setIsBrandFormOpen] = useState(false);
    const [isModelFormOpen, setIsModelFormOpen] = useState(false);

    const abortControllerRef = React.useRef<AbortController | null>(null);

    const fetchData = useCallback(async () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();

        setLoading(true);
        try {
            const res = await MakeModelService.fetchModels({
                page: currentPage,
                limit: pageSize,
                sortBy: 'id',
                order: 'DESC'
            });
            setData(res.data || []);
            setTotal(res.total || 0);
        } catch (error: any) {
            if (error.name !== 'CanceledError') {
                handleApiError(error, toasts);
            }
        } finally {
            setLoading(false);
        }
    }, [currentPage, pageSize]);

    useEffect(() => {
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleDelete = useCallback(
        (record: VehicleModel) => {
            Modal.confirm({
                title: 'Delete Model',
                icon: <ExclamationCircleOutlined />,
                content: (
                    <span>
                        Are you sure you want to delete model
                        <b className="mx-1">{record.name}</b>?
                    </span>
                ),
                okText: 'Delete',
                okType: 'danger',
                cancelText: 'Cancel',
                async onOk() {
                    try {
                        await MakeModelService.deleteModel(record.id);
                        toasts.success('Model deleted successfully');
                        await fetchData();
                    } catch (error) {
                        handleApiError(error, toasts);
                    }
                },
            });
        },
        [fetchData],
    );

    const columns: ColumnsType<VehicleModel> = useMemo(
        () => [
            {
                title: 'ID',
                dataIndex: 'id',
                key: 'id',
                width: 80,
                render: (value: number) => <span className="text-app-muted">{value}</span>,
            },
            {
                title: 'Model Name',
                dataIndex: 'name',
                key: 'name',
                render: (value: string) => (
                    <span className="font-semibold text-[var(--color-app-text-primary)]">{value || '-'}</span>
                ),
            },
            {
                title: 'Brand / Make',
                dataIndex: 'brand',
                key: 'brand',
                render: (value: any) => (
                    <span className="inline-flex rounded-full border border-info-200 bg-info-50 px-2.5 py-1 text-theme-xs font-semibold text-[var(--color-app-status-info)]">
                        {value?.name || value || '-'}
                    </span>
                ),
            },
            {
                title: 'Year',
                dataIndex: 'year',
                key: 'year',
                render: (value: number) => <span className="text-app-muted">{value || '-'}</span>,
            },
            {
                title: 'Actions',
                key: 'actions',
                width: 88,
                render: (_: unknown, record) => (
                    <div className="flex w-full items-center justify-end">
                        <RowActionsMenu
                            entityLabel={record.name || 'model'}
                            //   onEdit={() => {}} // TODO: Implement specific Edit if needed, or stick to delete for now
                            onDelete={() => handleDelete(record)}
                        />
                    </div>
                ),
            },
        ],
        [handleDelete],
    );

    const start = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const end = total === 0 ? 0 : Math.min(currentPage * pageSize, total);
    const showInitialLoadingState = loading && data.length === 0;

    return (
        <div className="space-y-4 sm:space-y-5">
            <section className="px-1 py-1 sm:px-0">
                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
                    <Button
                        icon={<ReloadOutlined className={loading ? 'animate-spin' : ''} />}
                        onClick={fetchData}
                        loading={loading}
                        aria-label="Refresh list"
                        className="h-11 rounded-xl border-app-default px-4 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)]"
                    >
                        Refresh
                    </Button>

                    <Button
                        onClick={() => setIsBrandFormOpen(true)}
                        className="h-11 rounded-xl border-app-default px-4 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)]"
                    >
                        + Add Brand
                    </Button>

                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        className="flex h-11 items-center gap-2 rounded-xl border-none bg-app-primary px-6 font-semibold shadow-theme-sm hover:!bg-[var(--color-app-secondary)]"
                        onClick={() => setIsModelFormOpen(true)}
                        aria-label="Add New Model"
                    >
                        Add Model
                    </Button>
                </div>
            </section>

            <section
                className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-xs"
                aria-busy={loading}
            >
                {showInitialLoadingState ? (
                    <div className="space-y-2 p-4 sm:p-5" role="status" aria-live="polite">
                        {Array.from({ length: 8 }).map((_, idx) => (
                            <div
                                key={idx}
                                className="h-11 animate-pulse rounded-lg border border-app-default bg-app-elevated"
                            />
                        ))}
                    </div>
                ) : (
                    <div className="warehouse-table-modern overflow-x-auto p-3 sm:p-4">
                        <Table<VehicleModel>
                            columns={columns}
                            dataSource={data}
                            rowKey="id"
                            loading={loading}
                            pagination={false}
                            scroll={{ x: 'max-content' }}
                            size="middle"
                            locale={{
                                emptyText: (
                                    <div className="py-10 text-center text-sm text-app-muted" role="status">
                                        No records found.
                                    </div>
                                ),
                            }}
                        />
                    </div>
                )}

                {!showInitialLoadingState && (
                    <div className="border-t border-app-default px-4 py-3 sm:px-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-app-muted" role="status" aria-live="polite">
                                Showing {start}-{end} of {total}
                            </p>
                            <Pagination
                                current={currentPage}
                                pageSize={pageSize}
                                total={total}
                                showSizeChanger={false}
                                onChange={setCurrentPage}
                            />
                        </div>
                    </div>
                )}
            </section>

            <BrandForm
                open={isBrandFormOpen}
                onCancel={() => setIsBrandFormOpen(false)}
                onSuccess={() => {
                    setIsBrandFormOpen(false);
                    toasts.success('Now you can add models for this brand.');
                }}
            />

            <ModelForm
                open={isModelFormOpen}
                onCancel={() => setIsModelFormOpen(false)}
                onSuccess={() => {
                    setIsModelFormOpen(false);
                    fetchData();
                }}
            />
        </div>
    );
};

export default MakeModelList;
