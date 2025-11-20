'use client';
import { useFormik, FormikProvider, Form } from 'formik';
import * as Yup from 'yup';
import FilterBox from '@/components/ui/filter/FilterBox';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { WAREHOUSE_TYPES } from '@/types/warehouse.types';
import { StateService } from '@/services/states/state.service';
import { useEffect, useState, useMemo } from 'react';
import { Commissionary, District, State } from '@/types/warehouse.types';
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

  // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const stateOptions = useMemo(
    () => states.map(s => ({ label: s.stateName, value: s.id })),
    [states],
  );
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
        <Form className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <TextInput name="search" label="Search" placeholder="Name / Code" />
          <SelectInput name="warehouseType" label="Type" options={typeOptions as any} />
          <SelectInput
            name="stateId"
            label="State"
            options={stateOptions as any}
            loading={statesLoading as any}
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
                  warehouseType: '',
                  stateId: null,
                  districtId: null,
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

export default WarehouseFilter;
