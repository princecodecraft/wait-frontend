'use client';
import { useFormik, FormikProvider, Form } from 'formik';
import * as Yup from 'yup';
import FilterBox from '@/components/ui/filter/FilterBox';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { useEffect, useState, useMemo } from 'react';
import { Button } from 'antd';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { WarehouseService } from '@/services/warehouse/warehouse.service';
import { ShedService } from '@/services/warehouse/shed.service';
import { SectionService } from '@/services/warehouse/section.service';
import { UnloadingQuery } from '@/types/loading-unloading.types';

const validationSchema = Yup.object({
  search: Yup.string().max(100),
  warehouseId: Yup.number().nullable(),
  shedId: Yup.number().nullable(),
  sectionId: Yup.number().nullable(),
  sortBy: Yup.string(),
  sortOrder: Yup.string().oneOf(['ASC', 'DESC']),
  limit: Yup.number().min(5).max(100),
});

interface Props {
  isFilterOpen: boolean;
  toggleFilter: () => void;
  initial: UnloadingQuery;
  onApply: (values: UnloadingQuery) => void;
  loading?: boolean;
  type?: 'LOADING' | 'UNLOADING';
}

const VehicleFilter = ({
  isFilterOpen,
  toggleFilter,
  initial,
  onApply,
  loading,
  type = 'UNLOADING',
}: Props) => {
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [sheds, setSheds] = useState<any[]>([]);
  const [sections, setSections] = useState<any[]>([]);
  const [warehousesLoading, setWarehousesLoading] = useState(false);
  const [shedsLoading, setShedsLoading] = useState(false);
  const [sectionsLoading, setSectionsLoading] = useState(false);

  const formik = useFormik<UnloadingQuery>({
    initialValues: initial,
    validationSchema,
    enableReinitialize: true,
    onSubmit: v => onApply(v),
  });

  // Fetch Warehouses
  useEffect(() => {
    const fetchWarehouses = async () => {
      setWarehousesLoading(true);
      try {
        const res = await WarehouseService.fetchList({ limit: 100 });
        setWarehouses(res.data || []);
      } catch (e) {
        handleApiError(e, toasts);
      } finally {
        setWarehousesLoading(false);
      }
    };
    fetchWarehouses();
  }, []);

  // Fetch Sheds when warehouse changes
  useEffect(() => {
    const warehouseId = formik.values.warehouseId;
    if (!warehouseId) {
      setSheds([]);
      formik.setFieldValue('shedId', null);
      return;
    }
    const fetchSheds = async () => {
      setShedsLoading(true);
      try {
        const res = await ShedService.fetchList({ warehouseId, limit: 100 } as any);
        setSheds(res.data || []);
      } catch (e) {
        handleApiError(e, toasts);
      } finally {
        setShedsLoading(false);
      }
    };
    fetchSheds();
  }, [formik.values.warehouseId]);

  // Fetch Sections when shed changes
  useEffect(() => {
    const shedId = formik.values.shedId;
    if (!shedId) {
      setSections([]);
      formik.setFieldValue('sectionId', null);
      return;
    }
    const fetchSections = async () => {
      setSectionsLoading(true);
      try {
        const res = await SectionService.fetchList({ shedId, limit: 100 } as any);
        setSections(res.data || []);
      } catch (e) {
        handleApiError(e, toasts);
      } finally {
        setSectionsLoading(false);
      }
    };
    fetchSections();
  }, [formik.values.shedId]);

  const warehouseOptions = useMemo(
    () => [
      { label: 'All Warehouses', value: null },
      ...warehouses.map(w => ({ label: w.warehouseName, value: w.id })),
    ],
    [warehouses],
  );

  const shedOptions = useMemo(
    () => [
      { label: 'All Sheds', value: null },
      ...sheds.map(s => ({ label: s.shedName, value: s.id })),
    ],
    [sheds],
  );

  const sectionOptions = useMemo(
    () => [
      { label: 'All Sections', value: null },
      ...sections.map(s => ({ label: s.sectionName, value: s.id })),
    ],
    [sections],
  );

  const sortByOptions = useMemo(
    () => [
      { label: 'ID', value: 'id' },
      { label: 'Visit ID', value: 'visitId' },
      { label: 'Created At', value: 'createdAt' },
      { label: 'Operation Time', value: 'operationTime' },
      { label: 'Bora Count', value: 'boraCount' },
      { label: 'Total Weight', value: 'totalWeight' },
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
    () => [10, 20, 50, 100].map(n => ({ label: String(n), value: n })),
    [],
  );

  return (
    <FilterBox
      isFilterOpen={isFilterOpen}
      toggleFilter={toggleFilter}
      title={`${type === 'LOADING' ? 'Loading' : 'Unloading'} Filters`}
      hint="Filter your vehicle operations"
    >
      <FormikProvider value={formik}>
        <Form className="space-y-4">
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-app-default bg-app-elevated p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 dark:bg-gray-800 dark:border-gray-700">
            <TextInput name="search" label="Search" placeholder="Visit ID / Truck Number" />
            <SelectInput
              name="warehouseId"
              label="Warehouse"
              options={warehouseOptions as any}
              loading={warehousesLoading as any}
            />
            <SelectInput
              name="shedId"
              label="Shed"
              options={shedOptions as any}
              loading={shedsLoading as any}
              disabled={!formik.values.warehouseId}
            />
            <SelectInput
              name="sectionId"
              label="Section"
              options={sectionOptions as any}
              loading={sectionsLoading as any}
              disabled={!formik.values.shedId}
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
              className="!h-10 !rounded-lg bg-app-primary hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              Apply Filters
            </Button>
            <Button
              htmlType="button"
              onClick={() => {
                formik.resetForm();
                onApply({
                  ...initial,
                  search: '',
                  warehouseId: null,
                  shedId: null,
                  sectionId: null,
                  sortBy: 'id',
                  sortOrder: 'DESC',
                });
              }}
              disabled={loading}
              className="!h-10 !rounded-lg border-app-default text-app-muted hover:text-app-primary dark:border-gray-700"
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
