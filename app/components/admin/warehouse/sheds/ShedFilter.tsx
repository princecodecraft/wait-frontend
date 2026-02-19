'use client';
import { useFormik, FormikProvider, Form } from 'formik';
import * as Yup from 'yup';
import FilterBox from '@/components/ui/filter/FilterBox';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { SHED_TYPES, SHED_STATUSES } from '@/types/shed.types';
import { WarehouseService } from '@/services/warehouse/warehouse.service';
import { useEffect, useState, useMemo } from 'react';
import { Button } from 'antd';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';

export interface ShedFilterValues {
    search: string;
    warehouseId: number | null;
    shedType: string;
    status: string;
    limit: number;
}

const validationSchema = Yup.object({
    search: Yup.string().max(100),
    warehouseId: Yup.number().nullable(),
    shedType: Yup.string().oneOf(['', ...SHED_TYPES.map(t => t.value)]),
    status: Yup.string().oneOf(['', ...SHED_STATUSES.map(t => t.value)]),
    limit: Yup.number().min(5).max(100),
});

interface Props {
    isFilterOpen: boolean;
    toggleFilter: () => void;
    initial: ShedFilterValues;
    onApply: (values: ShedFilterValues) => void;
    loading?: boolean;
}

const ShedFilter = ({ isFilterOpen, toggleFilter, initial, onApply, loading }: Props) => {
    const [warehouses, setWarehouses] = useState<{ label: string; value: number }[]>([]);
    const [warehousesLoading, setWarehousesLoading] = useState(false);

    const formik = useFormik<ShedFilterValues>({
        initialValues: initial,
        validationSchema,
        enableReinitialize: true,
        onSubmit: v => onApply(validationSchema.cast(v) as ShedFilterValues),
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

    const typeOptions = useMemo(() => [{ label: 'All', value: '' }, ...SHED_TYPES], []);
    const statusOptions = useMemo(() => [{ label: 'All', value: '' }, ...SHED_STATUSES], []);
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
                    <div className="grid grid-cols-1 gap-4 rounded-xl border border-app-default bg-app-elevated p-4 sm:grid-cols-2 xl:grid-cols-4 dark:bg-gray-800 dark:border-gray-700">
                        <TextInput name="search" label="Search" placeholder="Name / Code" />
                        <SelectInput
                            name="warehouseId"
                            label="Warehouse"
                            options={warehouses as any}
                            loading={warehousesLoading}
                            searchEnabled
                        />
                        <SelectInput name="shedType" label="Type" options={typeOptions as any} />
                        <SelectInput name="status" label="Status" options={statusOptions as any} />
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
                                    shedType: '',
                                    status: '',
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

export default ShedFilter;
