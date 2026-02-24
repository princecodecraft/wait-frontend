'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Table, Button, Badge, Modal, Pagination } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
    PlusOutlined,
    ReloadOutlined,
    ExclamationCircleOutlined,
} from '@ant-design/icons';
import { GateService } from '@/services/warehouse/gate.service';
import { Gate, GateQuery } from '@/types/gate.types';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';
import { handleApiError } from '@/lib/http/handleApiError';
import RowActionsMenu from '@/components/common/RowActionsMenu';
import GateFilter, { GateFilterValues } from '@/components/admin/warehouse/gates/GateFilter';

const defaultFilters: GateFilterValues = {
    search: '',
    warehouseId: null,
    shedId: null,
    chamberId: null,
    limit: 10,
};

const GateList = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState<Gate[]>([]);
    const [total, setTotal] = useState(0);
    const [filters, setFilters] = useState<GateFilterValues>(defaultFilters);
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
            chamberId: getNum('chamberId'),
            limit: getNum('limit') || 10,
        });
        setPage(getNum('page') || 1);
    }, [searchParams]);

    const syncQuery = useCallback(
        (nextFilters: GateFilterValues, nextPage: number) => {
            const params = new URLSearchParams();
            if (nextPage && nextPage !== 1) params.set('page', String(nextPage));
            if (nextFilters.limit !== 10) params.set('limit', String(nextFilters.limit));
            if (nextFilters.search) params.set('search', nextFilters.search);
            if (nextFilters.warehouseId) params.set('warehouseId', String(nextFilters.warehouseId));
            if (nextFilters.shedId) params.set('shedId', String(nextFilters.shedId));
            if (nextFilters.chamberId) params.set('chamberId', String(nextFilters.chamberId));

            const qs = params.toString();
            router.replace(qs ? `${pathname}?${qs}` : pathname);
        },
        [router, pathname],
    );

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const query: GateQuery = {
                page,
                limit: filters.limit,
                search: filters.search || undefined,
                warehouseId: filters.warehouseId || undefined,
                shedId: filters.shedId || undefined,
                chamberId: filters.chamberId || undefined,
            };
            const res = await GateService.fetchList(query);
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

    const handleApplyFilters = (v: GateFilterValues) => {
        setFilters(v);
        setPage(1);
        syncQuery(v, 1);
    };

    const handlePageChange = (p: number) => {
        setPage(p);
        syncQuery(filters, p);
    };

    const handleDelete = useCallback(
        (record: Gate) => {
            modal.confirm({
                title: 'Delete Gate',
                icon: <ExclamationCircleOutlined />,
                content: (
                    <span>
                        Are you sure you want to delete gate
                        <b className="mx-1">{record.gateName}</b>?
                    </span>
                ),
                okText: 'Delete',
                okType: 'danger',
                cancelText: 'Cancel',
                async onOk() {
                    try {
                        setLoading(true);
                        await GateService.delete(record.id);
                        toasts.success('Gate deleted successfully');
                        await fetchData();
                    } catch (error) {
                        toasts.error('Failed to delete gate');
                    } finally {
                        setLoading(false);
                    }
                },
            });
        },
        [fetchData, modal],
    );

    const columns: ColumnsType<Gate> = useMemo(
        () => [
            {
                title: 'Gate Code',
                dataIndex: 'gateCode',
                key: 'gateCode',
                render: (value: string) => (
                    <span className="text-app-muted dark:text-gray-400">{value || '-'}</span>
                ),
            },
            {
                title: 'Gate Name',
                dataIndex: 'gateName',
                key: 'gateName',
                render: (text: string) => (
                    <span className="font-semibold text-[var(--color-app-text-primary)] dark:text-white">
                        {text || '-'}
                    </span>
                ),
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
                title: 'Chamber',
                key: 'chamber',
                render: (_, record) => record.chamber?.chamberName || '-',
            },
            {
                title: 'Actions',
                key: 'actions',
                fixed: 'right',
                width: 120,
                render: (_, record) => (
                    <div className="flex w-full items-center justify-end">
                        <RowActionsMenu
                            entityLabel={record.gateName}
                            onView={() => router.push(`/admin/warehouse/gates/form/${record.id}`)}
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
                        className="h-11 rounded-xl border-app-default px-4 text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)] dark:border-gray-700 dark:text-gray-400 dark:hover:!border-gray-500 dark:hover:!text-white dark:bg-transparent"
                    >
                        Refresh
                    </Button>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => router.push('/admin/warehouse/gates/form')}
                        className="flex h-11 items-center gap-2 rounded-xl border-none bg-app-primary px-6 font-semibold shadow-theme-sm hover:!bg-[var(--color-app-secondary)]"
                    >
                        Add New
                    </Button>
                </div>
            </section>

            <GateFilter
                isFilterOpen={isFilterOpen}
                toggleFilter={() => setIsFilterOpen(prev => !prev)}
                initial={filters}
                onApply={handleApplyFilters}
                loading={loading}
            />

            <section className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-xs dark:bg-gray-800 dark:border-gray-700">
                <div className="warehouse-table-modern overflow-x-auto p-3 sm:p-4">
                    <Table
                        columns={columns}
                        dataSource={data}
                        rowKey="id"
                        loading={loading}
                        pagination={false}
                        scroll={{ x: 'max-content' }}
                        size="middle"
                    />
                </div>
                <div className="border-t border-app-default px-4 py-3 sm:px-5 dark:border-gray-700">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-app-muted dark:text-gray-400">
                            Showing {(page - 1) * filters.limit + 1}-{Math.min(page * filters.limit, total)} of {total}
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
            </section>
        </div>
    );
};

export default GateList;
