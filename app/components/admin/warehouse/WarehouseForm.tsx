'use client';
import '@ant-design/v5-patch-for-react-19';
import { Button } from 'antd';
import { useFormik, FormikProvider, Form } from 'formik';
import * as Yup from 'yup';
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

type UserLite = { id: number; fullName: string; email?: string };
type Mode = 'create' | 'update';

interface WarehouseFormProps {
  mode: Mode;
  warehouse?: Warehouse | null;
}

interface FormValues {
  name: string | null;
  warehouseCode: string | null;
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

  const num = Yup.number()
    .transform(v => (v === '' || v === null ? undefined : Number(v)))
    .typeError('Must be a number')
    .positive('Must be positive');

  const validationSchema = Yup.object({
    name: Yup.string().required('Warehouse name is required').min(3).max(100),
    warehouseCode: Yup.string()
      .matches(/^[A-Z0-9-]+$/, 'Warehouse code must be uppercase letters, numbers, or -')
      .min(3)
      .max(20),
    type: Yup.string()
      .required('Warehouse Type is required')
      .oneOf(WAREHOUSE_TYPES.map(t => t.value)),
    stateId: Yup.mixed().required('Please select a State'),
    commissionaryId: Yup.mixed().optional().nullable(),
    districtId: Yup.mixed().required('Please select a District'),
    address: Yup.string().required('Address is required').min(10).max(500),
    pinCode: Yup.string()
      .required('Pin Code is required')
      .matches(/^\d{6}$/, 'Pin Code must be 6 digits'),
    latitude: num.optional().min(-90).max(90),
    longitude: num.optional().min(-180).max(180),
    whImageAndVideo: Yup.array().of(Yup.string()),
    aboutWarehouse: Yup.string().max(2000),
    landArea: num.required('Land Area is required').max(1000000),
    warehouseLength: num.optional().max(1000),
    width: num.required('Width is required').max(1000),
    height: num.required('Height is required').max(500),
    maximumCapacity: num.required('Maximum Capacity is required').max(1000000),
    currentCapacity: num.required('Current Capacity is required').max(1000000),
    storageCapacity: num.required('Storage Capacity is required').max(100000),
    inchargeUserId: Yup.number().optional(),
  });

  const normalizedValues: FormValues = useMemo(
    () => ({
      name: warehouse?.warehouseName ?? (warehouse as any)?.name ?? null,
      warehouseCode: warehouse?.warehouseCode ?? null,
      type: warehouse?.warehouseType ?? (warehouse as any)?.type ?? null,
      stateId: warehouse?.stateId ?? (warehouse as any)?.state?.id ?? null,
      commissionaryId: warehouse?.commissionaryId ?? (warehouse as any)?.commissionary?.id ?? null,
      districtId: warehouse?.districtId ?? (warehouse as any)?.district?.id ?? null,
      address: warehouse?.warehouseAddress ?? (warehouse as any)?.address ?? null,
      pinCode: warehouse?.pincode
        ? String(warehouse.pincode)
        : ((warehouse as any)?.pinCode ?? null),
      latitude: warehouse?.latitude ?? null,
      longitude: warehouse?.longitude ?? null,
      whImageAndVideo: warehouse?.warehouseMedia ?? (warehouse as any)?.whImageAndVideo ?? [],
      aboutWarehouse: warehouse?.warehouseDetail ?? (warehouse as any)?.aboutWarehouse ?? null,
      landArea: warehouse?.landArea ?? null,
      warehouseLength: warehouse?.warehouseLength ?? null,
      width: warehouse?.warehouseWidth ?? (warehouse as any)?.width ?? null,
      height: warehouse?.warehouseHeight ?? (warehouse as any)?.height ?? null,
      maximumCapacity: warehouse?.maxCapacityBags ?? (warehouse as any)?.maximumCapacity ?? null,
      currentCapacity: warehouse?.bagsPresent ?? (warehouse as any)?.currentCapacity ?? null,
      storageCapacity: warehouse?.storageCapacity ?? null,
      inchargeUserId: warehouse?.inchargeUserId ?? (warehouse as any)?.incharges?.id ?? null,
    }),
    [warehouse],
  );

  const buildPayload = (
    values: FormValues,
  ): Partial<CreateWarehousePayload> | Partial<UpdateWarehousePayload> => {
    const parseNum = (v: any) =>
      v !== null && v !== undefined && v !== '' ? Number(v) : undefined;
    const parseNumOrNull = (v: any) =>
      v !== null && v !== undefined && v !== '' ? Number(v) : null;
    return {
      warehouseName: values.name?.trim(),
      warehouseCode: values.warehouseCode?.trim(),
      warehouseType: values.type || undefined,
      warehouseAddress: values.address?.trim(),
      pincode: values.pinCode ? Number(values.pinCode) : undefined,
      latitude: parseNumOrNull(values.latitude),
      longitude: parseNumOrNull(values.longitude),
      warehouseMedia: values.whImageAndVideo?.length ? values.whImageAndVideo : null,
      warehouseDetail: values.aboutWarehouse || null,
      landArea: parseNum(values.landArea),
      warehouseLength: parseNumOrNull(values.warehouseLength),
      warehouseWidth: parseNum(values.width),
      warehouseHeight: parseNum(values.height),
      storageCapacity: parseNum(values.storageCapacity),
      bagsPresent: parseNum(values.currentCapacity),
      maxCapacityBags: parseNum(values.maximumCapacity),
      stateId: values.stateId || undefined,
      districtId: values.districtId || undefined,
      commissionaryId: values.commissionaryId ?? null,
      inchargeUserId: values.inchargeUserId ?? null,
    };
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
          // router.refresh();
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
        handleApiError(error, toasts);
        toasts.error(`Failed to ${mode} warehouse`);
      } finally {
        helpers.setSubmitting(false);
      }
    },
    enableReinitialize: true,
  });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (JSON.stringify(formik.values) !== JSON.stringify(normalizedValues)) {
      formik.resetForm({ values: normalizedValues });
    }
  }, [normalizedValues]);

  const safeFetchStates = useCallback(async () => {
    setStatesLoading(true);
    try {
      const res = await StateService.fetchStates();
      setStates(res ?? []);
    } catch (err: any) {
      handleApiError(err, toasts);
    } finally {
      setStatesLoading(false);
    }
  }, []);

  const safeFetchCommissionaries = useCallback(async (stateId: string | number) => {
    setCommissionariesLoading(true);
    try {
      const res = await StateService.fetchCommissionariesOfState(stateId);
      setCommissionaries(res ?? []);
    } catch (err: any) {
      handleApiError(err, toasts);
    } finally {
      setCommissionariesLoading(false);
    }
  }, []);

  const safeFetchDistricts = useCallback(async (stateId: string | number) => {
    setDistrictsLoading(true);
    try {
      const res = await StateService.fetchDistrictsOfState(stateId);
      setDistricts(res ?? []);
    } catch (err: any) {
      handleApiError(err, toasts);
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
      handleApiError(err, toasts);
    } finally {
      setUsersLoading(false);
    }
  }, []);

  useEffect(() => {
    safeFetchStates();
    safeFetchUsers();
  }, [safeFetchStates, safeFetchUsers]);

  const prevStateId = useRef<number | null>(null);
  const initialLoadRef = useRef(true);

  const debouncedFetchCommissionaries = useMemo(
    () =>
      debounce(async (stateId: string | number) => {
        await Promise.all([safeFetchCommissionaries(stateId), safeFetchDistricts(stateId)]);
      }, 300),
    [safeFetchCommissionaries, safeFetchDistricts],
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const stateId = formik.values.stateId;
    if (stateId && stateId !== prevStateId.current) {
      prevStateId.current = stateId;
      debouncedFetchCommissionaries(stateId);
      if (!initialLoadRef.current) {
        formik.setFieldValue('commissionaryId', null, false);
        formik.setFieldValue('districtId', null, false);
      }
    } else if (!stateId && prevStateId.current !== null) {
      prevStateId.current = null;
      setCommissionaries([]);
      setDistricts([]);
      formik.setFieldValue('commissionaryId', null, false);
      formik.setFieldValue('districtId', null, false);
    }
    if (initialLoadRef.current) {
      initialLoadRef.current = false;
    }
  }, [formik.values.stateId, debouncedFetchCommissionaries]);

  const stateOptions = useMemo(
    () => (states ?? []).map(s => ({ label: s.stateName, value: s.id })),
    [states],
  );
  const commissionaryOptions = useMemo(
    () => (commissionaries ?? []).map(c => ({ label: c.commissionaryName, value: c.id })),
    [commissionaries],
  );
  const districtOptions = useMemo(
    () => (districts ?? []).map(d => ({ label: d.districtName, value: d.id })),
    [districts],
  );
  const userOptions = useMemo(
    () => (users ?? []).map(u => ({ label: u.fullName, value: u.id })),
    [users],
  );

  const isDisabled = mode === 'update' && !isEditMode;
  return (
    <div className="min-h-full w-full bg-white rounded-xl px-4 py-2 my-2">
      <FormikProvider value={formik}>
        <Form>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <TextInput
              name="name"
              label="Name:"
              required
              disabled={isDisabled}
              placeholder="e.g. Central Warehouse - Kolkata"
              minLength={3}
              maxLength={100}
            />
            <TextInput
              name="warehouseCode"
              label="Warehouse Code:"
              disabled={isDisabled}
              placeholder="e.g. WB-KOL-001"
              minLength={3}
              maxLength={20}
              required={true}
            />
            <SelectInput
              name="type"
              label="Warehouse Type"
              required
              options={WAREHOUSE_TYPES}
              disabled={isDisabled}
              placeholder="Select warehouse type"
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
            />
            <SelectInput
              name="commissionaryId"
              label="Commissionary"
              options={commissionaryOptions as any}
              disabled={isDisabled || !formik.values.stateId || commissionariesLoading}
              placeholder="Select commissionary (optional)"
            />
            <SelectInput
              name="districtId"
              label="District"
              required
              options={districtOptions as any}
              disabled={isDisabled || districtsLoading}
              placeholder="Select district"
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
              type="number"
              min={-90}
              max={90}
            />
            <TextInput
              name="longitude"
              label="Longitude:"
              disabled={isDisabled}
              placeholder="Enter longitude (e.g. 88.3639)"
              type="number"
              min={-180}
              max={180}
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
            />
          </div>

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
