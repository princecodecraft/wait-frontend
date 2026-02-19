'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Table, Button, Badge, Modal, Pagination } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { EditOutlined, PlusOutlined, ReloadOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { SectionService } from '@/services/warehouse/section.service';
import { Section, SectionQuery } from '@/types/section.types';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';
import { handleApiError } from '@/lib/http/handleApiError';
import RowActionsMenu from '@/components/common/RowActionsMenu';
import SectionFilter, { SectionFilterValues } from './SectionFilter';

const defaultFilters: SectionFilterValues = {
    search: '',
    warehouseId: null,
    shedId: null,
    sectionType: '',
    status: '',
    limit: 10,
};

const SectionList = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState<Section[]>([]);
    const [total, setTotal] = useState(0);
    const [filters, setFilters] = useState<SectionFilterValues>(defaultFilters);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [modal, contextHolder] = Modal.useModal();

    useEffect(() => {
        const getNum = (k: string) => {
            const v = searchParams.get(k);
            if (!v) return null;
            const n = Number(v);
            return Number.isFinite(n) ? n : null;
        };
        const getStr = (k: string) => searchParams.get(k) || '';

        setFilters({
            search: getStr('search'),
            warehouseId: getNum('warehouseId'),
            shedId: getNum('shedId'),
            sectionType: getStr('sectionType'),
            status: getStr('status'),
            limit: getNum('limit') || 10,
        });
        setPage(getNum('page') || 1);
    }, [searchParams]);

    const syncQuery = useCallback(
        (nextFilters: SectionFilterValues, nextPage: number) => {
            const params = new URLSearchParams();
            if (nextPage && nextPage !== 1) params.set('page', String(nextPage));
            if (nextFilters.limit !== 10) params.set('limit', String(nextFilters.limit));
            if (nextFilters.search) params.set('search', nextFilters.search);
            if (nextFilters.warehouseId) params.set('warehouseId', String(nextFilters.warehouseId));
            if (nextFilters.shedId) params.set('shedId', String(nextFilters.shedId));
            if (nextFilters.sectionType) params.set('sectionType', nextFilters.sectionType);
            if (nextFilters.status) params.set('status', nextFilters.status);

            const qs = params.toString();
            router.replace(qs ? `${pathname}?${qs}` : pathname);
        },
        [router, pathname],
    );

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const query: SectionQuery = {
                page,
                limit: filters.limit,
                search: filters.search || undefined,
                warehouseId: filters.warehouseId || undefined,
                shedId: filters.shedId || undefined,
                sectionType: filters.sectionType || undefined,
                status: filters.status || undefined,
            };
            const res = await SectionService.fetchList(query);
            setData(res.data);
            setTotal(res.total);
            setTotalPages(res.totalPages);
        } catch (error) {
            if (!isCanceledError(error)) {
                handleApiError(error, toasts);
            }
        } finally {
            setLoading(false);
        }
    }, [filters, page]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleApplyFilters = (v: SectionFilterValues) => {
        setFilters(v);
        setPage(1);
        syncQuery(v, 1);
    };

    const handlePageChange = (p: number) => {
        setPage(p);
        syncQuery(filters, p);
    };

    const handleDelete = useCallback((record: Section) => {
        modal.confirm({
            title: 'Delete Section',
            icon: <ExclamationCircleOutlined />,
            content: (
                <span>
                    Are you sure you want to delete section
                    <b className="mx-1">{record.sectionName}</b>?
                </span>
            ),
            okText: 'Delete',
            okType: 'danger',
            cancelText: 'Cancel',
            async onOk() {
                try {
                    setLoading(true);
                    await SectionService.delete(record.id);
                    toasts.success('Section deleted successfully');
                    await fetchData();
                } catch (error) {
                    toasts.error('Failed to delete section');
                } finally {
                    setLoading(false);
                }
            },
        });
    }, [fetchData, modal]);

    const showInitialLoadingState = loading && data.length === 0;

    const columns: ColumnsType<Section> = useMemo(() => [
        {
            title: 'Section Code',
            dataIndex: 'sectionCode',
            key: 'sectionCode',
            render: (value: string) => (
                <span className="text-app-muted dark:text-gray-400">{value || '-'}</span>
            ),
        },
        {
            title: 'Section Name',
            dataIndex: 'sectionName',
            key: 'sectionName',
            render: (text: string) => (
                <span className="font-semibold text-[var(--color-app-text-primary)] dark:text-white">
                    {text || '-'}
                </span>
            ),
        },
        {
            title: 'Type',
            dataIndex: 'sectionType',
            key: 'sectionType',
        },
        {
            title: 'Warehouse',
            key: 'warehouse',
            render: (_, record) => record.warehouse?.warehouseName || '-',
        },
        {
            title: 'Shed',
            key: 'shed',
            render: (_, record) => record.shed?.shedName || '-',
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: status => {
                let badgeStatus: 'success' | 'error' | 'warning' = 'warning';
                let className = 'border-app-default bg-app-elevated text-app-muted dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300';

                if (status === 'ACTIVE') {
                    badgeStatus = 'success';
                    className = 'border-success-200 bg-success-100 text-[var(--color-app-status-success)]';
                }
                else if (status === 'INACTIVE') {
                    badgeStatus = 'error';
                    className = 'border-error-200 bg-error-50 text-[var(--color-app-status-danger)]';
                }

                return (
                    <span className={`inline-flex rounded-full border px-2.5 py-1 text-theme-xs font-semibold ${className} dark:border-transparent`}>
                        {status}
                    </span>
                );
            },
        },
        {
            title: 'Actions',
            key: 'actions',
            fixed: 'right',
            width: 120,
            render: (_, record) => (
                <div className="flex w-full items-center justify-end">
                    <RowActionsMenu
                        entityLabel={record.sectionName}
                        onView={() => router.push(`/admin/warehouse/sections/form/${record.id}`)}

                        onDelete={() => handleDelete(record)}
                    />
                </div>
            ),
        },
    ], [handleDelete, router]);

    return (
        <div className="space-y-4 sm:space-y-5">
            {contextHolder}
            <section className="px-1 py-1 sm:px-0">
                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
                    <Button
                        icon={<ReloadOutlined className={loading ? 'animate-spin' : ''} />}
                        onClick={fetchData}
                        disabled={loading}
                        aria-label="Refresh section list"
                        className="h-11 rounded-xl border-app-default px-4 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)] dark:border-gray-700 dark:text-gray-400 dark:hover:!border-gray-500 dark:hover:!text-white dark:bg-transparent"
                    >
                        Refresh
                    </Button>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => router.push('/admin/warehouse/sections/form')}
                        aria-label="Create new section"
                        className="flex h-11 items-center gap-2 rounded-xl border-none bg-app-primary px-6 font-semibold shadow-theme-sm hover:!bg-[var(--color-app-secondary)]"
                    >
                        Add New
                    </Button>
                </div>
            </section>

            <SectionFilter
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
                        aria-label="Loading section list"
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
                        aria-label="Section listing table"
                    >
                        <Table
                            columns={columns}
                            dataSource={data}
                            rowKey="id"
                            loading={loading}
                            pagination={false}
                            scroll={{ x: 'max-content' }}
                            size="middle"
                            locale={{
                                emptyText: (
                                    <div
                                        className="py-10 text-center text-sm text-app-muted dark:text-gray-400"
                                        role="status"
                                    >
                                        No sections found for current filters.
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
                                Showing {(page - 1) * filters.limit + 1}-
                                {Math.min(page * filters.limit, total)} of {total}
                            </p>
                            <Pagination
                                current={page}
                                pageSize={filters.limit}
                                total={total}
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

export default SectionList;
