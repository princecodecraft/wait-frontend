'use client';
import { useFormik, FormikProvider, Form } from 'formik';
import * as Yup from 'yup';
import FilterBox from '@/components/ui/filter/FilterBox';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { DEVICE_TYPES, DEVICE_SORT_FIELDS } from '@/types/camera.types';
import { Button } from 'antd';

export interface CameraFilterValues {
  search: string;
  deviceType: string;
  isActive: boolean | '';
  sortBy: string;
  sortOrder: string;
  limit: number;
}

const validationSchema = Yup.object({
  search: Yup.string().max(100),
  deviceType: Yup.string().oneOf(['', ...DEVICE_TYPES.map(t => t.value)]),
  isActive: Yup.mixed<boolean | ''>().oneOf(['', true, false]),
  sortBy: Yup.string().oneOf(['', ...DEVICE_SORT_FIELDS]),
  sortOrder: Yup.string().oneOf(['', 'ASC', 'DESC']),
  limit: Yup.number().min(5).max(100),
});

interface Props {
  isFilterOpen: boolean;
  toggleFilter: () => void;
  initial: CameraFilterValues;
  onApply: (values: CameraFilterValues) => void;
  loading?: boolean;
}

const CameraFilter = ({ isFilterOpen, toggleFilter, initial, onApply, loading }: Props) => {
  const formik = useFormik<CameraFilterValues>({
    initialValues: initial,
    validationSchema,
    enableReinitialize: true,
    onSubmit: v => onApply(validationSchema.cast(v) as CameraFilterValues),
  });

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
            <TextInput
              name="search"
              label="Search"
              placeholder="Name / Code / Location"
              disabled={loading}
            />
            <SelectInput
              name="deviceType"
              label="Device Type"
              options={[{ label: 'All', value: '' }, ...DEVICE_TYPES]}
              disabled={loading}
            />
            <SelectInput
              name="isActive"
              label="Status"
              options={[
                { label: 'All', value: '' },
                { label: 'Active', value: true },
                { label: 'Inactive', value: false },
              ]}
              disabled={loading}
            />
            <SelectInput
              name="sortBy"
              label="Sort By"
              options={[
                { label: 'Default', value: '' },
                ...DEVICE_SORT_FIELDS.map(f => ({ label: f, value: f })),
              ]}
              disabled={loading}
            />
            <SelectInput
              name="sortOrder"
              label="Order"
              options={[
                { label: 'ASC', value: 'ASC' },
                { label: 'DESC', value: 'DESC' },
              ]}
              disabled={loading || !formik.values.sortBy}
            />
            <SelectInput
              name="limit"
              label="Limit"
              options={[10, 20, 30, 50, 100].map(n => ({ label: String(n), value: n }))}
              disabled={loading}
            />
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-end sm:justify-end">
            <Button
              type="primary"
              htmlType="submit"
              disabled={loading}
              aria-label="Apply device filters"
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
                  deviceType: '',
                  isActive: '',
                  sortBy: '',
                  sortOrder: 'DESC',
                  limit: 10,
                });
              }}
              disabled={loading}
              aria-label="Reset device filters"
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

export default CameraFilter;
