'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Modal } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import React from 'react';
import { WarehouseService, Warehouse } from '@/services/warehouse/warehouse.service';
import { ShedService } from '@/services/warehouse/shed.service';
import { ChamberService } from '@/services/warehouse/chamber.service';
import { GateService } from '@/services/warehouse/gate.service';
import { SectionService } from '@/services/warehouse/section.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { WarehouseFilterValues } from '../WarehouseFilter';

export type WarehouseRecord = Warehouse & {
    warehouseCode?: string | null;
    isActive?: boolean | string | number | null;
    status?: string | null;
};

export type WarehouseListResult = {
    data: WarehouseRecord[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};

export type WarehouseActiveState = 'active' | 'inactive' | 'unknown';

const defaultFilters: WarehouseFilterValues = {
    search: '',
    warehouseType: '',
    stateId: null,
    districtId: null,
    isActive: '',
    sortBy: '',
    sortOrder: 'DESC',
    limit: 10,
};

const defaultResult: WarehouseListResult = {
    data: [],
    total: 0,
    page: 1,
    limit: defaultFilters.limit,
    totalPages: 0,
};

export const useWarehouseTable = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const [modal, contextHolder] = Modal.useModal();

    const [filters, setFilters] = useState<WarehouseFilterValues>(defaultFilters);
    const [page, setPage] = useState<number>(1);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<WarehouseListResult>(defaultResult);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const [loadingSheds, setLoadingSheds] = useState<Record<number | string, boolean>>({});
    const [loadingChambers, setLoadingChambers] = useState<Record<number | string, boolean>>({});
    const [loadingGates, setLoadingGates] = useState<Record<number | string, boolean>>({});
    const [loadingSections, setLoadingSections] = useState<Record<number | string, boolean>>({});

    useEffect(() => {
        const f: WarehouseFilterValues = { ...defaultFilters };
        const getNum = (k: string) => {
            const v = searchParams.get(k);
            if (!v) return null;
            const n = Number(v);
            return Number.isFinite(n) ? n : null;
        };
        const getStr = (k: string) => searchParams.get(k) || '';

        f.search = getStr('search');
        f.warehouseType = getStr('warehouseType');
        f.stateId = getNum('stateId');
        f.districtId = getNum('districtId');
        f.isActive = getStr('isActive');
        f.sortBy = getStr('sortBy');
        f.sortOrder = getStr('sortOrder') || 'DESC';
        const limNum = getNum('limit');
        f.limit = limNum || 10;
        setFilters(f);

        const pNum = getNum('page') || 1;
        setPage(pNum);
    }, [searchParams]);

    const syncQuery = useCallback(
        (nextFilters: WarehouseFilterValues, nextPage: number) => {
            const params = new URLSearchParams();
            if (nextPage && nextPage !== 1) params.set('page', String(nextPage));
            if (nextFilters.limit !== 10) params.set('limit', String(nextFilters.limit));
            if (nextFilters.search) params.set('search', nextFilters.search);
            if (nextFilters.warehouseType) params.set('warehouseType', nextFilters.warehouseType);
            if (nextFilters.stateId) params.set('stateId', String(nextFilters.stateId));
            if (nextFilters.districtId) params.set('districtId', String(nextFilters.districtId));
            if (nextFilters.isActive) params.set('isActive', nextFilters.isActive);
            if (nextFilters.sortBy) params.set('sortBy', nextFilters.sortBy);
            if (nextFilters.sortOrder) params.set('sortOrder', nextFilters.sortOrder);
            const qs = params.toString();
            router.replace(qs ? `${pathname}?${qs}` : pathname);
        },
        [router, pathname],
    );

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const query: Record<string, unknown> = {
                page,
                limit: filters.limit,
                search: filters.search || undefined,
                warehouseType: filters.warehouseType || undefined,
                stateId: filters.stateId || undefined,
                districtId: filters.districtId || undefined,
                isActive: filters.isActive || undefined,
                sortBy: filters.sortBy || undefined,
                sortOrder: filters.sortOrder || undefined,
            };

            const res = await WarehouseService.fetchList(query);
            setResult({
                data: res?.data || [],
                total: res?.total || 0,
                page: res?.page || 1,
                limit: res?.limit || filters.limit,
                totalPages: res?.totalPages || 0,
            });
        } catch (e) {
            handleApiError(e, toasts);
            setResult(defaultResult);
        } finally {
            setLoading(false);
        }
    }, [filters, page]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleExpand = async (expanded: boolean, record: WarehouseRecord) => {
        const hasPartialSheds =
            record.sheds &&
            record.sheds.length > 0 &&
            record.sheds.some(s => !s.shedCode && !s.shedType);

        if (expanded && hasPartialSheds) {
            try {
                setLoadingSheds(prev => ({ ...prev, [record.id]: true }));
                const response = await ShedService.fetchList({
                    warehouseId: record.id,
                    limit: 1000,
                });

                const fullSheds = response.data || [];

                setResult(prev => ({
                    ...prev,
                    data: prev.data.map(w => (w.id === record.id ? { ...w, sheds: fullSheds } : w)),
                }));
            } catch (e) {
                handleApiError(e, toasts);
            } finally {
                setLoadingSheds(prev => ({ ...prev, [record.id]: false }));
            }
        }
    };

    const handleShedExpand = async (expanded: boolean, record: any, warehouseId: number) => {
        if (expanded && (!record.chambers || record.chambers.length === 0)) {
            try {
                setLoadingChambers(prev => ({ ...prev, [record.id]: true }));
                const response = await ChamberService.fetchList({
                    warehouseId,
                    shedId: record.id,
                    limit: 1000,
                });

                const chambers = response.data || [];

                setResult(prev => ({
                    ...prev,
                    data: prev.data.map(w => {
                        if (w.id === warehouseId) {
                            return {
                                ...w,
                                sheds: w.sheds?.map(s => (s.id === record.id ? { ...s, chambers } : s)),
                            };
                        }
                        return w;
                    }),
                }));
            } catch (e) {
                handleApiError(e, toasts);
            } finally {
                setLoadingChambers(prev => ({ ...prev, [record.id]: false }));
            }
        }
    };

    const handleChamberExpand = async (
        expanded: boolean,
        record: any,
        warehouseId: number,
        shedId: number,
    ) => {
        if (expanded && (!record.gates || record.gates.length === 0)) {
            try {
                setLoadingGates(prev => ({ ...prev, [record.id]: true }));
                const response = await GateService.fetchList({
                    warehouseId,
                    shedId,
                    chamberId: record.id,
                    limit: 1000,
                });
                console.log('Fetched gates for chamber', record.id, response.data);

                const gates = response.data || [];

                setResult(prev => ({
                    ...prev,
                    data: prev.data.map(w => {
                        if (w.id === warehouseId) {
                            return {
                                ...w,
                                sheds: w.sheds?.map(s => {
                                    if (s.id === shedId) {
                                        return {
                                            ...s,
                                            chambers: s.chambers?.map(c => (c.id === record.id ? { ...c, gates } : c)),
                                        };
                                    }
                                    return s;
                                }),
                            };
                        }
                        return w;
                    }),
                }));
                console.log('Updated result with gates', gates);
            } catch (e) {
                handleApiError(e, toasts);
            } finally {
                setLoadingGates(prev => ({ ...prev, [record.id]: false }));
            }
        }
    };

    const handleGateExpand = async (
        expanded: boolean,
        record: any,
        warehouseId: number,
        shedId: number,
        chamberId: number,
    ) => {
        if (expanded && (!record.sections || record.sections.length === 0)) {
            try {
                setLoadingSections(prev => ({ ...prev, [record.id]: true }));
                const response = await SectionService.fetchList({
                    warehouseId,
                    shedId,
                    chamberId,
                    gateId: record.id,
                    limit: 1000,
                });

                const sections = response.data || [];

                setResult(prev => ({
                    ...prev,
                    data: prev.data.map(w => {
                        if (w.id === warehouseId) {
                            return {
                                ...w,
                                sheds: w.sheds?.map(s => {
                                    if (s.id === shedId) {
                                        return {
                                            ...s,
                                            chambers: s.chambers?.map(c => {
                                                if (c.id === chamberId) {
                                                    return {
                                                        ...c,
                                                        gates: c.gates?.map(g => (g.id === record.id ? { ...g, sections } : g)),
                                                    };
                                                }
                                                return c;
                                            }),
                                        };
                                    }
                                    return s;
                                }),
                            };
                        }
                        return w;
                    }),
                }));
            } catch (e) {
                handleApiError(e, toasts);
            } finally {
                setLoadingSections(prev => ({ ...prev, [record.id]: false }));
            }
        }
    };

    const handleApplyFilters = (v: WarehouseFilterValues) => {
        setFilters(v);
        setPage(1);
        syncQuery(v, 1);
    };

    const handlePageChange = (p: number) => {
        setPage(p);
        syncQuery(filters, p);
    };

    const handleDelete = (record: WarehouseRecord) => {
        modal.confirm({
            title: 'Delete Warehouse',
            icon: React.createElement(ExclamationCircleOutlined),
            content: `Are you sure you want to delete warehouse ${record.warehouseName}?`,
            okText: 'Delete',
            okType: 'danger',
            cancelText: 'Cancel',
            async onOk() {
                try {
                    setLoading(true);
                    const ok = await WarehouseService.delete(record.id);
                    if (ok) {
                        toasts.success('Warehouse deleted');
                        await fetchData();
                    } else {
                        toasts.error('Delete failed');
                    }
                } catch (e) {
                    handleApiError(e, toasts);
                } finally {
                    setLoading(false);
                }
            },
        });
    };

    return {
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
    };
};
