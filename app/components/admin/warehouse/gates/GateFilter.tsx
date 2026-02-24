'use client';
import { useFormik, FormikProvider, Form } from 'formik';
import * as Yup from 'yup';
import FilterBox from '@/components/ui/filter/FilterBox';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { WarehouseService } from '@/services/warehouse/warehouse.service';
import { ShedService } from '@/services/warehouse/shed.service';
import { ChamberService } from '@/services/warehouse/chamber.service';
import { useEffect, useState, useMemo } from 'react';
import { Button } from 'antd';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';

export interface GateFilterValues {
    search: string;
    warehouseId: number | null;
    shedId: number | null;
    chamberId: number | null;
    limit: number;
}

const validationSchema = Yup.object({
    search: Yup.string().max(100),
    warehouseId: Yup.number().nullable(),
    shedId: Yup.number().nullable(),
    chamberId: Yup.number().nullable(),
    limit: Yup.number().min(5).max(100),
});

interface Props {
    isFilterOpen: boolean;
    toggleFilter: () => void;
    initial: GateFilterValues;
    onApply: (values: GateFilterValues) => void;
    loading?: boolean;
}

const GateFilter = ({ isFilterOpen, toggleFilter, initial, onApply, loading }: Props) => {
    const [warehouses, setWarehouses] = useState<{ label: string; value: number }[]>([]);
    const [sheds, setSheds] = useState<{ label: string; value: number }[]>([]);
    const [chambers, setChambers] = useState<{ label: string; value: number }[]>([]);
    const [warehousesLoading, setWarehousesLoading] = useState(false);
    const [shedsLoading, setShedsLoading] = useState(false);
    const [chambersLoading, setChambersLoading] = useState(false);

    const formik = useFormik<GateFilterValues>({
        initialValues: initial,
        validationSchema,
        enableReinitialize: true,
        onSubmit: v => onApply(validationSchema.cast(v) as GateFilterValues),
    });

    useEffect(() => {
        const fetchWarehouses = async () => {
            setWarehousesLoading(true);
            try {
                const res = await WarehouseService.fetchList({ limit: 1000 });
                setWarehouses(
                    res.data.map((w: any) => ({
                        label: w.warehouseName,
                        value: w.id,
                    })),
                );
            } catch (e) {
                handleApiError(e, toasts);
            } finally {
                setWarehousesLoading(false);
            }
        };
        fetchWarehouses();
    }, []);

    useEffect(() => {
        const fetchSheds = async () => {
            if (!formik.values.warehouseId) {
                setSheds([]);
                return;
            }
            setShedsLoading(true);
            try {
                const res = await ShedService.fetchList({
                    warehouseId: formik.values.warehouseId,
                    limit: 1000,
                });
                setSheds(
                    res.data.map((s: any) => ({
                        label: s.shedName,
                        value: s.id,
                    })),
                );
            } catch (e) {
                handleApiError(e, toasts);
            } finally {
                setShedsLoading(false);
            }
        };
        fetchSheds();
    }, [formik.values.warehouseId]);

    useEffect(() => {
        const fetchChambers = async () => {
            if (!formik.values.shedId) {
                setChambers([]);
                return;
            }
            setChambersLoading(true);
            try {
                const res = await ChamberService.fetchList({
                    shedId: formik.values.shedId,
                    limit: 1000,
                });
                setChambers(
                    res.data.map((c: any) => ({
                        label: c.chamberName,
                        value: c.id,
                    })),
                );
            } catch (e) {
                handleApiError(e, toasts);
            } finally {
                setChambersLoading(false);
            }
        };
        fetchChambers();
    }, [formik.values.shedId]);

    const limitOptions = useMemo(
        () =>
            [10, 20, 30, 50, 100].map(n => ({
                label: String(n),
                value: n,
            })),
        [],
    );

    return (
        <FilterBox
            isFilterOpen={isFilterOpen}
            toggleFilter={toggleFilter}
            title="Filter"
            hint="Click to search"
        >
            <FormikProvider value={formik}>
                <Form className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 rounded-xl border border-app-default bg-app-elevated p-4 sm:grid-cols-2 xl:grid-cols-5 dark:bg-gray-800 dark:border-gray-700">
                        <TextInput name="search" label="Search" placeholder="Name / Code" />
                        <SelectInput
                            name="warehouseId"
                            label="Warehouse"
                            options={warehouses as any}
                            loading={warehousesLoading}
                            searchEnabled
                            onChange={val => {
                                formik.setFieldValue('warehouseId', val);
                                formik.setFieldValue('shedId', null);
                                formik.setFieldValue('chamberId', null);
                            }}
                        />
                        <SelectInput
                            name="shedId"
                            label="Shed"
                            options={sheds as any}
                            loading={shedsLoading}
                            searchEnabled
                            disabled={!formik.values.warehouseId}
                            onChange={val => {
                                formik.setFieldValue('shedId', val);
                                formik.setFieldValue('chamberId', null);
                            }}
                        />
                        <SelectInput
                            name="chamberId"
                            label="Chamber"
                            options={chambers as any}
                            loading={chambersLoading}
                            searchEnabled
                            disabled={!formik.values.shedId}
                        />
                        <SelectInput name="limit" label="Limit" options={limitOptions as any} />
                    </div>
                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-end sm:justify-end">
                        <Button
                            type="primary"
                            htmlType="submit"
                            disabled={loading}
                            className="!h-10 !w-full !rounded-lg !border-none !bg-[var(--color-app-primary)] !px-4 hover:!bg-[var(--color-app-secondary)] focus-visible:!outline-none focus-visible:!ring-2 focus-visible:!ring-[var(--color-app-primary)] focus-visible:!ring-offset-2 focus-visible:!ring-offset-[var(--color-app-surface)] sm:!w-auto"
                        >
                            Apply Filters
                        </Button>
                        <Button
                            htmlType="button"
                            onClick={() => {
                                formik.resetForm();
                                onApply({
                                    search: '',
                                    warehouseId: null,
                                    shedId: null,
                                    chamberId: null,
                                    limit: 10,
                                });
                            }}
                            disabled={loading}
                            className="!h-10 !w-full !rounded-lg !border-app-default !px-4 !text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)] focus-visible:!outline-none focus-visible:!border-[var(--color-app-primary)] sm:!w-auto dark:border-gray-600 dark:text-gray-400 dark:hover:text-white dark:hover:border-gray-500 dark:bg-transparent"
                        >
                            Reset
                        </Button>
                    </div>
                </Form>
            </FormikProvider>
        </FilterBox>
    );
};

export default GateFilter;
