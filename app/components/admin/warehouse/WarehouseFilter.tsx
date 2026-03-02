'use client';
import { useFormik, FormikProvider, Form } from 'formik';
import * as Yup from 'yup';
import FilterBox from '@/components/ui/filter/FilterBox';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { WAREHOUSE_TYPES } from '@/types/warehouse.types';
import { StateService } from '@/services/states/state.service';
import { useEffect, useState, useMemo } from 'react';
import { District, State } from '@/types/warehouse.types';
import { Button } from 'antd';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';

export interface WarehouseFilterValues {
  search: string;
  warehouseType: string;
  stateId: number | null;
  districtId: number | null;
  isActive: string;
  sortBy: string;
  sortOrder: string;
  limit: number;
}

const validationSchema = Yup.object({
  search: Yup.string().max(100),
  warehouseType: Yup.string().oneOf(['', ...WAREHOUSE_TYPES.map(t => t.value)]),
  stateId: Yup.number().nullable(),
  districtId: Yup.number().nullable(),
  isActive: Yup.string().oneOf(['', 'true', 'false']),
  sortBy: Yup.string().oneOf([
    '',
    'createdAt',
    'warehouseName',
    'warehouseCode',
    'storageCapacity',
  ]),
  sortOrder: Yup.string().oneOf(['', 'ASC', 'DESC']),
  limit: Yup.number().min(5).max(100),
});

interface Props {
  isFilterOpen: boolean;
  toggleFilter: () => void;
  initial: WarehouseFilterValues;
  onApply: (values: WarehouseFilterValues) => void;
  loading?: boolean;
}

const WarehouseFilter = ({ isFilterOpen, toggleFilter, initial, onApply, loading }: Props) => {
  const [states, setStates] = useState<State[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [districtsLoading, setDistrictsLoading] = useState(false);
  const [statesLoading, setStatesLoading] = useState(false);

  const formik = useFormik<WarehouseFilterValues>({
    initialValues: initial,
    validationSchema,
    enableReinitialize: true,
    onSubmit: v => onApply(validationSchema.cast(v) as WarehouseFilterValues),
  });

  useEffect(() => {
    const run = async () => {
      setStatesLoading(true);
      try {
        const s = await StateService.fetchStates();
        setStates(s);
      } catch (e) {
        handleApiError(e, toasts);
      } finally {
        setStatesLoading(false);
      }
    };
    run();
  }, []);

  useEffect(() => {
    const stateId = formik.values.stateId;
    if (!stateId) {
      setDistricts([]);
      formik.setFieldValue('districtId', null, false);
      return;
    }
    const fetchDistricts = async () => {
      setDistrictsLoading(true);
      try {
        const d = await StateService.fetchDistrictsOfState(stateId);
        setDistricts(d);
      } catch (e) {
        handleApiError(e, toasts);
      } finally {
        setDistrictsLoading(false);
      }
    };
    fetchDistricts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formik.values.stateId]);

  const stateOptions = useMemo(() => {
    const wb = states.find(s => s.stateName === 'West Bengal');
    if (wb) {
      return [{ label: wb.stateName, value: wb.id }];
    }
    return [];
  }, [states]);
  const districtOptions = useMemo(
    () => districts.map(d => ({ label: d.districtName, value: d.id })),
    [districts],
  );
  const typeOptions = useMemo(() => [{ label: 'All', value: '' }, ...WAREHOUSE_TYPES], []);
  const activeOptions = useMemo(
    () => [
      { label: 'All', value: '' },
      { label: 'Active', value: 'true' },
      { label: 'Inactive', value: 'false' },
    ],
    [],
  );
  const sortByOptions = useMemo(
    () => [
      { label: 'Default', value: '' },
      { label: 'Created At', value: 'createdAt' },
      { label: 'Name', value: 'warehouseName' },
      { label: 'Code', value: 'warehouseCode' },
      { label: 'Storage Capacity', value: 'storageCapacity' },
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
            <SelectInput name="warehouseType" label="Type" options={typeOptions as any} />
            <SelectInput
              name="stateId"
              label="State"
              options={stateOptions as any}
              loading={statesLoading as any}
              disabled={stateOptions.length <= 1}
            />
            <SelectInput
              name="districtId"
              label="District"
              options={districtOptions as any}
              loading={districtsLoading as any}
              disabled={!formik.values.stateId}
            />
            <SelectInput name="isActive" label="Status" options={activeOptions as any} />
            <SelectInput name="sortBy" label="Sort By" options={sortByOptions as any} />
            <SelectInput name="sortOrder" label="Order" options={sortOrderOptions as any} />
            <SelectInput name="limit" label="Limit" options={limitOptions as any} />
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-end sm:justify-end">
            <Button
              type="primary"
              htmlType="submit"
              disabled={loading}
              aria-label="Apply warehouse filters"
              className="!h-10 !w-full !rounded-lg !border-none !bg-[var(--color-app-primary)] !px-4 hover:!bg-[var(--color-app-secondary)] focus-visible:!outline-none focus-visible:!ring-2 focus-visible:!ring-[var(--color-app-primary)] focus-visible:!ring-offset-2 focus-visible:!ring-offset-[var(--color-app-surface)] sm:!w-auto"
            >
              Apply Filters
            </Button>
            <Button
              htmlType="button"
              onClick={() => {
                formik.resetForm();
                const wb = states.find(s => s.stateName === 'West Bengal');
                onApply({
                  search: '',
                  warehouseType: '',
                  stateId: wb ? wb.id : null,
                  districtId: null,
                  isActive: '',
                  sortBy: '',
                  sortOrder: 'DESC',
                  limit: 10,
                });
              }}
              disabled={loading}
              aria-label="Reset warehouse filters"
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

export default WarehouseFilter;
