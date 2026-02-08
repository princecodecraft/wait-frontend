'use client';
import { useFormik, FormikProvider, Form } from 'formik';
import * as Yup from 'yup';
import FilterBox from '@/components/ui/filter/FilterBox';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { Button } from 'antd';
import { useState, useEffect, useMemo } from 'react';
import { WarehouseService } from '@/services/warehouse/warehouse.service';
import { toasts } from '@/hooks/useToast';
import { handleApiError } from '@/lib/http/handleApiError';

export interface WarehouseConfigFilterValues {
  search: string;
  sortBy: string;
  sortOrder: string;
  limit: number;
  warehouseId: number | null;
}

const validationSchema = Yup.object({
  search: Yup.string().max(100),
  sortBy: Yup.string().oneOf(['', 'createdAt']),
  sortOrder: Yup.string().oneOf(['', 'ASC', 'DESC']),
  limit: Yup.number().min(5).max(100),
  warehouseId: Yup.number().nullable(),
});

interface Props {
  isFilterOpen: boolean;
  toggleFilter: () => void;
  initial: WarehouseConfigFilterValues;
  onApply: (values: WarehouseConfigFilterValues) => void;
  loading?: boolean;
}

const WarehouseConfigFilter = ({
  isFilterOpen,
  toggleFilter,
  initial,
  onApply,
  loading,
}: Props) => {
  const [warehouses, setWarehouses] = useState<any[]>([]);

  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        const res = await WarehouseService.fetchList({ limit: 100 });
        setWarehouses(res.data || []);
      } catch (e) {
        handleApiError(e, toasts);
      }
    };
    fetchWarehouses();
  }, []);

  const formik = useFormik<WarehouseConfigFilterValues>({
    initialValues: initial,
    validationSchema,
    enableReinitialize: true,
    onSubmit: v => onApply(validationSchema.cast(v) as WarehouseConfigFilterValues),
  });

  const sortByOptions = useMemo(
    () => [
      { label: 'Default', value: '' },
      { label: 'Created At', value: 'createdAt' },
    ],
    [],
  );
  const sortOrderOptions = useMemo(
    () => [
      { label: 'ASC', value: 'ASC' },
      { label: 'DESC', value: 'DESC' },
    ],
    [],
  );
  const limitOptions = useMemo(
    () =>
      [10, 20, 30, 50, 100].map(n => ({
        label: String(n),
        value: n,
      })),
    [],
  );

  const warehouseOptions = useMemo(
    () =>
      warehouses.map(w => ({
        label: w.warehouseName,
        value: w.id,
      })),
    [warehouses],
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
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-app-default bg-app-elevated p-4 sm:grid-cols-2 xl:grid-cols-4">
            <TextInput name="search" label="Search" placeholder="DB Name / Host" />
            <SelectInput
              name="warehouseId"
              label="Warehouse"
              options={warehouseOptions}
              placeholder="Select Warehouse"
            />
            <SelectInput name="sortBy" label="Sort By" options={sortByOptions as any} />
            <SelectInput name="sortOrder" label="Order" options={sortOrderOptions as any} />
            <SelectInput name="limit" label="Limit" options={limitOptions as any} />
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-end sm:justify-end">
            <Button
              type="primary"
              htmlType="submit"
              disabled={loading}
              aria-label="Apply warehouse config filters"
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
                  sortBy: '',
                  sortOrder: 'DESC',
                  limit: 10,
                  warehouseId: null,
                });
              }}
              disabled={loading}
              aria-label="Reset warehouse config filters"
              className="!h-10 !w-full !rounded-lg !border-app-default !px-4 !text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)] focus-visible:!outline-none focus-visible:!border-[var(--color-app-primary)] sm:!w-auto"
            >
              Reset
            </Button>
          </div>
        </Form>
      </FormikProvider>
    </FilterBox>
  );
};

export default WarehouseConfigFilter;
