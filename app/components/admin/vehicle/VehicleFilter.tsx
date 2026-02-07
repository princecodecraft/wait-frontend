'use client';
import { useFormik, FormikProvider, Form } from 'formik';
import * as Yup from 'yup';
import FilterBox from '@/components/ui/filter/FilterBox';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { Button } from 'antd';
import { VehicleUpdateType } from '@/types/vehicle.types';

export interface VehicleFilterValues {
  search: string;
  model: string;
  updateType: string;
  sortBy: string;
  sortOrder: string;
  limit: number;
}

interface Props {
  isFilterOpen: boolean;
  toggleFilter: () => void;
  initial: VehicleFilterValues;
  onApply: (values: VehicleFilterValues) => void;
  loading?: boolean;
}

const validationSchema = Yup.object({
  search: Yup.string().max(100),
  model: Yup.string().max(100),
  updateType: Yup.string().oneOf(['', ...Object.values(VehicleUpdateType)]),
  sortBy: Yup.string().oneOf(['', 'createdAt', 'truckNumber', 'model', 'tareWeight']),
  sortOrder: Yup.string().oneOf(['', 'ASC', 'DESC']),
  limit: Yup.number().min(0).max(100),
});

const VehicleFilter = ({ isFilterOpen, toggleFilter, initial, onApply, loading }: Props) => {
  const formik = useFormik<VehicleFilterValues>({
    initialValues: initial,
    validationSchema,
    enableReinitialize: true,
    onSubmit: v => onApply(validationSchema.cast(v) as VehicleFilterValues),
  });

  const updateTypeOptions = [
    { label: 'All', value: '' },
    ...Object.values(VehicleUpdateType).map(v => ({ label: v, value: v })),
  ];

  const activeOptions = [
    { label: 'All', value: '' },
    { label: 'Active', value: 'true' },
    { label: 'Inactive', value: 'false' },
  ];

  const sortByOptions = [
    { label: 'Default', value: '' },
    { label: 'Created At', value: 'createdAt' },
    { label: 'Truck Number', value: 'truckNumber' },
    { label: 'Model', value: 'model' },
    { label: 'Tare Weight', value: 'tareWeight' },
  ];

  const sortOrderOptions = [
    { label: 'ASC', value: 'ASC' },
    { label: 'DESC', value: 'DESC' },
  ];

  const limitOptions = [0, 10, 20, 30, 50, 100].map(n => ({
    label: n === 0 ? 'All' : String(n),
    value: n,
  }));

  return (
    <FilterBox
      isFilterOpen={isFilterOpen}
      toggleFilter={toggleFilter}
      title="Filter Vehicles"
      hint="Click to search"
    >
      <FormikProvider value={formik}>
        <Form>
          <div className="grid grid-cols-1 gap-4 rounded-lg bg-app-elevated p-4 md:grid-cols-4">
            <TextInput
              name="search"
              label="Search"
              placeholder="Truck / Desc / Model"
              disabled={loading}
            />
            <TextInput
              name="model"
              label="Model"
              placeholder="Model contains..."
              disabled={loading}
            />
            <SelectInput
              name="updateType"
              label="Added Type"
              options={updateTypeOptions as any}
              disabled={loading}
            />
            <SelectInput
              name="sortBy"
              label="Sort By"
              options={sortByOptions as any}
              disabled={loading}
            />
            <SelectInput
              name="sortOrder"
              label="Order"
              options={
                [
                  { label: 'ASC', value: 'ASC' },
                  { label: 'DESC', value: 'DESC' },
                ] as any
              }
              disabled={loading || !formik.values.sortBy}
            />
            <SelectInput
              name="limit"
              label="Limit"
              options={limitOptions as any}
              disabled={loading}
            />
          </div>

          <div className="flex items-end gap-2">
            <Button
              type="primary"
              htmlType="submit"
              disabled={loading}
              className="!border-none !bg-[var(--color-app-primary)] hover:!bg-[var(--color-app-secondary)]"
            >
              Apply
            </Button>
            <Button
              onClick={() => {
                formik.resetForm();
                onApply({
                  search: '',
                  updateType: '',
                  model: '',
                  sortBy: '',
                  sortOrder: 'DESC',
                  limit: 10,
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

export default VehicleFilter;
