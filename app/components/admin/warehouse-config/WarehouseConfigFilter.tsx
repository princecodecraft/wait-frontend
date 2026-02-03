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
        <Form className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
          <div className="flex items-end gap-2">
            <Button
              type="primary"
              htmlType="submit"
              disabled={loading}
              className="!bg-secondary hover:!bg-primary !border-none"
            >
              Apply
            </Button>
            <Button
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
