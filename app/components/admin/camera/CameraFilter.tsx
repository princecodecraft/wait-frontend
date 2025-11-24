'use client';
import React, { useMemo } from 'react';
import { useFormik, FormikProvider, Form } from 'formik';
import * as Yup from 'yup';
import debounce from 'lodash/debounce';
import FilterBox from '@/components/ui/filter/FilterBox';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { DEVICE_TYPES, DEVICE_SORT_FIELDS } from '@/types/camera.types';
import { Button } from 'antd';

export interface CameraFilterValues {
  search: string;
  deviceType: string;
  isActive: string;
  sortBy: string;
  sortOrder: string;
  limit: number;
}

const validationSchema = Yup.object({
  search: Yup.string().max(100),
  deviceType: Yup.string().oneOf(['', ...DEVICE_TYPES.map(t => t.value)]),
  isActive: Yup.string().oneOf(['', 'true', 'false']),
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

  const debouncedSubmit = useMemo(
    () => debounce(() => formik.submitForm(), 400),
    [formik.submitForm],
  );

  return (
    <FilterBox
      isFilterOpen={isFilterOpen}
      toggleFilter={() => toggleFilter()}
      title="Filter"
      hint="Click to search"
    >
      <FormikProvider value={formik}>
        <Form className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
              { label: 'Active', value: 'true' },
              { label: 'Inactive', value: 'false' },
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
          <div className="flex items-end gap-2">
            <Button type="primary" htmlType="submit" disabled={loading}>
              Apply
            </Button>
            <Button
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
