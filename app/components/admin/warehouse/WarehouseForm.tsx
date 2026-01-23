'use client';
import { Button } from 'antd';
import { useFormik, FormikProvider, Form } from 'formik';
import FileInput from '@/components/common/form/FileInput';
import RichTextInput from '@/components/common/form/RichTextInput';
import SelectInput from '@/components/common/form/SelectInput';
import TextAreaInput from '@/components/common/form/TextAreaInput';
import TextInput from '@/components/common/form/TextInput';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { toasts } from '@/hooks/useToast';
import { Commissionary, District, State, WAREHOUSE_TYPES } from '@/types/warehouse.types';
import { StateService } from '@/services/states/state.service';
import { UsersService } from '@/services/users/users.service';
import {
  WarehouseService,
  Warehouse,
  CreateWarehousePayload,
  UpdateWarehousePayload,
} from '@/services/warehouse/warehouse.service';
import { handleApiError } from '@/lib/http/handleApiError';
import debounce from 'lodash/debounce';
import {
  buildWarehouseSchema,
  normalizeWarehouseToFormValues,
  buildWarehousePayload,
} from '@/validations/warehouse.validator';
import { CameraMapper } from './CameraMapper';
import { isCanceledError } from '@/lib/error-handler';
import WarehouseDbConnectModal from './WarehouseDbConfig';

type UserLite = { id: number; fullName: string; email?: string };
type Mode = 'create' | 'update';

interface WarehouseFormProps {
  mode: Mode;
  warehouse?: Warehouse | null;
}

interface FormValues {
  name: string | null;
  type: string | null;
  stateId: number | null;
  commissionaryId: number | null;
  districtId: number | null;
  address: string | null;
  pinCode: string | null;
  latitude: string | number | null;
  longitude: string | number | null;
  whImageAndVideo: string[];
  aboutWarehouse: string | null;
  landArea: string | number | null;
  warehouseLength: string | number | null;
  width: string | number | null;
  height: string | number | null;
  maximumCapacity: string | number | null;
  currentCapacity: string | number | null;
  storageCapacity: string | number | null;
  inchargeUserId: number | null | undefined;
  cameraIds: string[];
}

const WarehouseForm = ({ mode, warehouse }: WarehouseFormProps) => {
  const router = useRouter();
  const [isEditMode, setIsEditMode] = useState(mode === 'create');
  const [states, setStates] = useState<State[]>([]);
  const [commissionaries, setCommissionaries] = useState<Commissionary[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [users, setUsers] = useState<UserLite[]>([]);
  const [statesLoading, setStatesLoading] = useState(false);
  const [commissionariesLoading, setCommissionariesLoading] = useState(false);
  const [districtsLoading, setDistrictsLoading] = useState(false);
  const [usersLoading, setUsersLoading] = useState(false);
  const [openDbModal, setOpenDbModal] = useState(false);

  const validationSchema = useMemo(() => buildWarehouseSchema(), []);

  const normalizedValues: FormValues = useMemo(
    () => normalizeWarehouseToFormValues(warehouse) as FormValues,
    [warehouse],
  );

  const buildPayload = (
    values: FormValues,
  ): Partial<CreateWarehousePayload> | Partial<UpdateWarehousePayload> => {
    return buildWarehousePayload(values);
  };

  const formik = useFormik<FormValues>({
    initialValues: normalizedValues,
    validationSchema,
    onSubmit: async (values, helpers) => {
      helpers.setSubmitting(true);
      try {
        const casted = validationSchema.cast(values, { stripUnknown: true }) as FormValues;
        const payload = buildPayload(casted);
        if (mode === 'create') {
          await WarehouseService.create(payload as CreateWarehousePayload);
          toasts.success('Warehouse created successfully');
          router.push('/admin/warehouse');
        } else {
          const id = warehouse?.id ?? (warehouse as any)?.warehouseId;
          if (!id) {
            toasts.error('Missing warehouse id for update');
          } else {
            await WarehouseService.update(id, payload as UpdateWarehousePayload);
            toasts.success('Warehouse updated successfully');
            setIsEditMode(false);
            router.refresh();
          }
        }
      } catch (error) {
        if (!isCanceledError(error)) {
          handleApiError(error, toasts);
        }
        toasts.error(`Failed to ${mode} warehouse`);
      } finally {
        helpers.setSubmitting(false);
      }
    },
    enableReinitialize: true,
  });

  const formInitKey = useMemo(() => {
    if (mode === 'create') return 'create';
    return String(warehouse?.id ?? (warehouse as any)?.warehouseId ?? 'update');
  }, [mode, warehouse]);

  const lastInitKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (lastInitKeyRef.current !== formInitKey) {
      lastInitKeyRef.current = formInitKey;
      formik.resetForm({ values: normalizedValues });
    }
  }, [formInitKey, normalizedValues, formik]);

  const safeFetchStates = useCallback(async (signal?: AbortSignal) => {
    setStatesLoading(true);
    try {
      const res = await StateService.fetchStates(signal);
      setStates(res ?? []);
    } catch (err: any) {
      if (!isCanceledError(err)) {
        handleApiError(err, toasts);
      }
    } finally {
      setStatesLoading(false);
    }
  }, []);

  const safeFetchCommissionaries = useCallback(
    async (stateId: string | number, signal?: AbortSignal) => {
      setCommissionariesLoading(true);
      try {
        const res = await StateService.fetchCommissionariesOfState(stateId, signal);
        setCommissionaries(res ?? []);
      } catch (err: any) {
        if (!isCanceledError(err)) {
          handleApiError(err, toasts);
        }
      } finally {
        setCommissionariesLoading(false);
      }
    },
    [],
  );

  const safeFetchDistricts = useCallback(async (stateId: string | number, signal?: AbortSignal) => {
    setDistrictsLoading(true);
    try {
      const res = await StateService.fetchDistrictsOfState(stateId, signal);
      setDistricts(res ?? []);
    } catch (err: any) {
      if (!isCanceledError(err)) {
        handleApiError(err, toasts);
      }
    } finally {
      setDistrictsLoading(false);
    }
  }, []);

  const safeFetchUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const res = await UsersService.fetchUsers({ isActive: true, limit: 0, populate: '' });
      setUsers(res ?? []);
    } catch (err: any) {
      if (!isCanceledError(err)) {
        handleApiError(err, toasts);
      }
    } finally {
      setUsersLoading(false);
    }
  }, []);

  // useEffect(() => {
  //   const controller = new AbortController();
  //   safeFetchStates(controller.signal);
  //   return () => controller.abort();

  // }, [safeFetchStates]);

  // useEffect(() => {
  //   safeFetchUsers();
  // }, [safeFetchUsers,formik]);
  useEffect(() => {
    const controller = new AbortController();
    safeFetchStates(controller.signal);
    safeFetchUsers();
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (states.length > 0 && !formik.values.stateId) {
      const westBengal = states.find(s => s.stateName === 'West Bengal');
      if (westBengal) {
        formik.setFieldValue('stateId', westBengal.id, false);
      }
    }
  }, [states]);

  const prevStateId = useRef<number | null>(null);
  const initialLoadRef = useRef(true);

  const debouncedFetchCommissionaries = useMemo(
    () =>
      debounce(async (stateId: string | number, signal?: AbortSignal) => {
        await Promise.all([
          safeFetchCommissionaries(stateId, signal),
          safeFetchDistricts(stateId, signal),
        ]);
      }, 300),
    [safeFetchCommissionaries, safeFetchDistricts],
  );

  const stateId = formik.values.stateId;

  // useEffect(() => {
  //   const controller = new AbortController();

  //   if (stateId && stateId !== prevStateId.current) {
  //     prevStateId.current = stateId;
  //     debouncedFetchCommissionaries(stateId, controller.signal);
  //     if (!initialLoadRef.current) {
  //       formik.setFieldValue('commissionaryId', null, false);
  //       formik.setFieldValue('districtId', null, false);
  //     }
  //   } else if (!stateId && prevStateId.current !== null) {
  //     prevStateId.current = null;
  //     setCommissionaries([]);
  //     setDistricts([]);
  //     formik.setFieldValue('commissionaryId', null, false);
  //     formik.setFieldValue('districtId', null, false);
  //   }
  //   if (initialLoadRef.current) {
  //     initialLoadRef.current = false;
  //   }

  //   return () => {
  //     controller.abort();
  //     debouncedFetchCommissionaries.cancel();
  //   };
  // }, [stateId, debouncedFetchCommissionaries, formik]);

  useEffect(() => {
    const controller = new AbortController();

    if (stateId) {
      debouncedFetchCommissionaries(stateId, controller.signal);
      if (!initialLoadRef.current && prevStateId.current !== stateId) {
        formik.setFieldValue('commissionaryId', null, false);
        formik.setFieldValue('districtId', null, false);
      }
      prevStateId.current = stateId;
    } else {
      prevStateId.current = null;
      setCommissionaries([]);
      setDistricts([]);
      formik.setFieldValue('commissionaryId', null, false);
      formik.setFieldValue('districtId', null, false);
    }
    initialLoadRef.current = false;

    return () => {
      controller.abort();
      debouncedFetchCommissionaries.cancel();
    };
  }, [stateId, debouncedFetchCommissionaries]);

  // const stateOptions = useMemo(
  //   () => (states ?? []).map(s => ({ label: s.stateName, value: s.id })),
  //   [states],
  // );
  const stateOptions = useMemo(() => {
    return (states ?? [])
      .filter(s => s.stateName === 'West Bengal')
      .map(s => ({
        label: s.stateName,
        value: s.id,
      }));
  }, [states]);

  const commissionaryOptions = useMemo(
    () => (commissionaries ?? []).map(c => ({ label: c.commissionaryName, value: c.id })),
    [commissionaries],
  );
  const districtOptions = useMemo(
    () => (districts ?? []).map(d => ({ label: d.districtName, value: d.id })),
    [districts],
  );
  // const userOptions = useMemo(
  //   () => (users ?? []).map(u => {
  //     return ({ label: u.fullName, value: u.id })
  //   }),
  //   [users],
  // );
  const userOptions = useMemo(() => {
    return (users ?? [])
      .filter(u => (u as any)?.roles?.some((role: any) => role.name === 'warehouse-incharge'))
      .map(u => ({
        label: u.fullName,
        value: u.id,
      }));
  }, [users]);

  const isDisabled = mode === 'update' && !isEditMode;

  return (
    <div className="min-h-full w-full bg-white rounded-xl px-4 py-2 my-2">
      <FormikProvider value={formik}>
        <Form>
          {/* DB Connection Here */}
          <div className="flex justify-end mb-4">
            <Button type="default" onClick={() => setOpenDbModal(true)}>
              Connect Database
            </Button>
          </div>
          <WarehouseDbConnectModal
            open={openDbModal}
            onClose={() => setOpenDbModal(false)}
            warehouseId={123456}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput
              name="name"
              label="Name:"
              required
              disabled={isDisabled}
              placeholder="e.g. Central Warehouse - Kolkata"
              minLength={3}
              maxLength={100}
            />
            <SelectInput
              name="type"
              label="Warehouse Type"
              required
              options={WAREHOUSE_TYPES}
              disabled={isDisabled}
              placeholder="Select warehouse type"
              allowClear
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <SelectInput
              name="stateId"
              label="State"
              required
              options={stateOptions as any}
              disabled={isDisabled || statesLoading}
              placeholder="Select state"
              allowClear
            />
            <SelectInput
              name="commissionaryId"
              label="Commissionary"
              options={commissionaryOptions as any}
              disabled={isDisabled || !formik.values.stateId || commissionariesLoading}
              placeholder="Select commissionary (optional)"
              allowClear
            />
            <SelectInput
              name="districtId"
              label="District"
              required
              options={districtOptions as any}
              disabled={isDisabled || districtsLoading}
              placeholder="Select district"
              allowClear
            />
          </div>

          <TextAreaInput
            name="address"
            label="Address:"
            required
            disabled={isDisabled}
            placeholder="Enter Complete Address of Warehouse"
            minLength={10}
            maxLength={500}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
            <TextInput
              name="pinCode"
              label="Pin Code:"
              required
              disabled={isDisabled}
              placeholder="Enter Pin Code"
              type="number"
              minLength={6}
              maxLength={6}
              pattern="\d{6}"
            />
            <TextInput
              name="latitude"
              label="Latitude:"
              disabled={isDisabled}
              placeholder="Enter latitude (e.g. 22.5726)"
              type="text"
              pattern="^-?\d*(\.\d*)?$"
            />

            <TextInput
              name="longitude"
              label="Longitude:"
              disabled={isDisabled}
              placeholder="Enter longitude (e.g. 88.3639)"
              type="text"
              pattern="^-?\d*(\.\d*)?$"
            />
          </div>

          <FileInput
            name="whImageAndVideo"
            label="WH Image & Video:"
            accept="image/*,video/*"
            multiple
            disabled={isDisabled}
            isEditMode={mode === 'update'}
            folder="warehouse-images"
          />

          <RichTextInput
            name="aboutWarehouse"
            label="About Warehouse:"
            placeholder="Enter details about the warehouse..."
            disabled={isDisabled}
            maxLength={2000}
          />

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 my-2">
            <TextInput
              name="landArea"
              label="Land Area (Sq Meters):"
              placeholder="Enter total land area in sq.m."
              required
              disabled={isDisabled}
              type="number"
              min={0}
              max={1000000}
            />
            <TextInput
              name="warehouseLength"
              label="Warehouse Length (Meters):"
              placeholder="Enter length of warehouse in meters"
              disabled={isDisabled}
              type="number"
              min={0}
              max={1000}
              required={true}
            />
            <TextInput
              name="width"
              label="Width (Meters):"
              placeholder="Enter width of warehouse in meters"
              required
              disabled={isDisabled}
              type="number"
              min={0}
              max={1000}
            />
            <TextInput
              name="height"
              label="Height of the Warehouse (Meters):"
              placeholder="Enter height of warehouse in meters"
              required
              disabled={isDisabled}
              type="number"
              min={0}
              max={500}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-2">
            <TextInput
              name="maximumCapacity"
              label="Maximum Capacity of Bags:"
              placeholder="Enter maximum number of bags"
              required
              disabled={isDisabled}
              type="number"
              min={0}
              max={1000000}
            />
            <TextInput
              name="currentCapacity"
              label="Bag Capacity (Current):"
              placeholder="Enter current number of bags stored"
              required
              disabled={isDisabled}
              type="number"
              min={0}
              max={1000000}
            />
            <TextInput
              name="storageCapacity"
              label="Storage Capacity (MT):"
              placeholder="Enter total storage capacity in metric tons"
              required
              disabled={isDisabled}
              type="number"
              min={0}
              max={100000}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-2">
            <SelectInput
              name="inchargeUserId"
              label="Incharge User"
              options={userOptions as any}
              disabled={isDisabled || usersLoading}
              placeholder="Select incharge"
              required
              allowClear
            />
          </div>

          <CameraMapper
            value={formik.values.cameraIds}
            onChange={ids => formik.setFieldValue('cameraIds', ids)}
            disabled={isDisabled}
          />

          <div className="flex justify-end my-4">
            {mode === 'update' && !isEditMode && (
              <button
                type="button"
                onClick={() => setIsEditMode(true)}
                className="mb-4 bg-secondary text-white px-4 py-2 rounded hover:bg-primary transition-colors"
              >
                Edit
              </button>
            )}
            {(isEditMode || mode === 'create') && (
              <Button
                type="primary"
                htmlType="submit"
                className="!bg-secondary hover:!bg-primary !border-none !shadow-sm px-6 py-2 min-w-30"
                size="large"
                disabled={!formik.isValid || formik.isSubmitting}
                style={{
                  color: !formik.isValid || formik.isSubmitting ? 'white' : 'gray-100',
                }}
              >
                {mode === 'create' ? 'Save' : 'Update'}
              </Button>
            )}
          </div>
        </Form>
      </FormikProvider>
    </div>
  );
};

export default WarehouseForm;
