'use client';
import { Button, Card, Checkbox, Typography } from 'antd';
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
import { isCanceledError } from '@/lib/error-handler';
import { generateWarehouseCode } from '@/utils/warehouse-code-generator';

type UserLite = {
  id: number;
  fullName: string;
  email?: string;
  mobile?: string;
  designation?: string;
};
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
  currentWeight: string | number | null;
  inchargeUserId: number | null | undefined;
  inchargeEmail?: string;
  mobile?: string;
  inchargeDesignation?: string;
  cameraIds: string[];
  mapImages: string[];
  isDividedInSections: boolean;
  isMultiShed: boolean;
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
            router.push('/admin/warehouse');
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
  const userOptions = useMemo(() => {
    return (users ?? [])
      .filter(u => {
        return (u as any)?.roles?.some((role: any) => role.name === 'warehouse-incharge');
      })
      .map(u => ({
        label: u.fullName,
        value: u.id,
      }));
  }, [users]);

  const isDisabled = mode === 'update' && !isEditMode;

  useEffect(() => {
    const userId = formik.values.inchargeUserId;
    if (userId) {
      const selectedUser = users.find(u => u.id === userId);
      console.log('selectedUser', selectedUser);
      if (selectedUser) {
        formik.setFieldValue('inchargeEmail', selectedUser.email || '');
        formik.setFieldValue('mobile', selectedUser.mobile || '');
        formik.setFieldValue('inchargeDesignation', selectedUser.designation || '');
      }
    } else {
      formik.setFieldValue('inchargeEmail', '');
      formik.setFieldValue('mobile', '');
      formik.setFieldValue('inchargeDesignation', '');
    }
  }, [formik.values.inchargeUserId, users, formik.setFieldValue]);

  // Auto-generate warehouse code
  useEffect(() => {
    if (mode === 'create') {
      const selectedState = states.find(s => s.id === formik.values.stateId);
      const selectedCommissionary = commissionaries.find(
        c => c.id === formik.values.commissionaryId,
      );
      const selectedDistrict = districts.find(d => d.id === formik.values.districtId);
      const selectedType = formik.values.type;

      if (selectedState && selectedDistrict && selectedType) {
        const selectedTypeObj = WAREHOUSE_TYPES.find(t => t.value === selectedType);
        const typeLabel = selectedTypeObj ? selectedTypeObj.label : selectedType;

        const code = generateWarehouseCode(
          selectedState,
          selectedCommissionary,
          selectedDistrict,
          typeLabel,
        );
        formik.setFieldValue('warehouseCode', code);
      }
    }
  }, [
    formik.values.stateId,
    formik.values.commissionaryId,
    formik.values.districtId,
    formik.values.type,
    states,
    commissionaries,
    districts,
    mode,
  ]);

  // Auto-calculate Weight
  useEffect(() => {
    // Max Storage Capacity
    if (formik.values.maximumCapacity) {
      const weight = Number(formik.values.maximumCapacity) * 0.05;
      formik.setFieldValue('storageCapacity', weight);
    } else {
      formik.setFieldValue('storageCapacity', '');
    }

    // Current Storage Capacity
    if (formik.values.currentCapacity) {
      const weight = Number(formik.values.currentCapacity) * 0.05;
      formik.setFieldValue('currentWeight', weight);
    } else {
      formik.setFieldValue('currentWeight', '');
    }
  }, [formik.values.maximumCapacity, formik.values.currentCapacity]);

  return (
    <div className="w-full pb-10">
      <Card
        className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-md dark:bg-gray-800 dark:border-gray-700"
        title={
          <div className="flex items-center gap-3 py-1">
            <span className="text-xl font-bold text-[var(--color-app-text-primary)] dark:text-white">
              {mode === 'create' ? 'Add New Warehouse' : 'Update Warehouse Details'}
            </span>
          </div>
        }
      >
        <FormikProvider value={formik}>
          <Form>
            <div className="space-y-8">
              {/* Basic Information Section */}
              <div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <SelectInput
                    name="stateId"
                    label="State"
                    required
                    options={stateOptions as any}
                    disabled={isDisabled || mode === 'update' || statesLoading}
                    placeholder="Select state"
                  />
                  <SelectInput
                    name="commissionaryId"
                    label="Commissionary"
                    options={commissionaryOptions as any}
                    disabled={
                      isDisabled ||
                      mode === 'update' ||
                      !formik.values.stateId ||
                      commissionariesLoading
                    }
                    placeholder="Select commissionary (optional)"
                  />
                  <SelectInput
                    name="districtId"
                    label="District"
                    required
                    options={districtOptions as any}
                    disabled={isDisabled || mode === 'update' || districtsLoading}
                    placeholder="Select district"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <SelectInput
                    name="type"
                    label="Warehouse Type"
                    required
                    options={WAREHOUSE_TYPES}
                    disabled={isDisabled || mode === 'update'}
                    placeholder="Select warehouse type"
                  />
                  <TextInput
                    name="warehouseCode"
                    label="Warehouse Code"
                    required
                    disabled={true}
                    placeholder="Auto-generated Code"
                    minLength={3}
                    maxLength={100}
                  />
                  <TextInput
                    name="name"
                    label="Name"
                    required
                    disabled={isDisabled}
                    placeholder="e.g. Central Warehouse - Kolkata"
                    minLength={3}
                    maxLength={100}
                  />
                </div>
              </div>

              <div className="border-t border-app-default dark:border-gray-700" />

              {/* Location Details Section */}
              <div>
                <TextAreaInput
                  name="address"
                  label="Address"
                  required
                  disabled={isDisabled}
                  placeholder="Enter Complete Address of Warehouse"
                  minLength={10}
                  maxLength={500}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <TextInput
                    name="pinCode"
                    label="Pin Code"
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
                    label="Latitude"
                    disabled={isDisabled}
                    placeholder="e.g. 22.5726"
                    type="text"
                    pattern="^-?\d*(\.\d*)?$"
                  />
                  <TextInput
                    name="longitude"
                    label="Longitude"
                    disabled={isDisabled}
                    placeholder="e.g. 88.3639"
                    type="text"
                    pattern="^-?\d*(\.\d*)?$"
                  />
                </div>
              </div>

              <div className="border-t border-app-default dark:border-gray-700" />

              {/* Media & Description Section */}
              <div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FileInput
                    name="whImageAndVideo"
                    label="Warehouse Images & Videos"
                    accept="image/*,video/*"
                    multiple
                    disabled={isDisabled}
                    isEditMode={mode === 'update'}
                    folder="warehouse-images"
                  />
                  <FileInput
                    name="mapImages"
                    label="Map Images"
                    accept="image/*"
                    multiple
                    disabled={isDisabled}
                    isEditMode={mode === 'update'}
                    folder="warehouse-maps"
                  />
                </div>
                <div className="mt-4">
                  <RichTextInput
                    name="aboutWarehouse"
                    label="About Warehouse"
                    placeholder="Enter details about the warehouse..."
                    disabled={isDisabled}
                    maxLength={2000}
                  />
                </div>
              </div>

              <div className="border-t border-app-default dark:border-gray-700" />

              {/* Dimensions Section */}
              <div>
                <div className="mb-4">
                  <Checkbox
                    checked={formik.values.isMultiShed}
                    onChange={e => {
                      const isChecked = e.target.checked;
                      formik.setFieldValue('isMultiShed', isChecked);
                    }}
                  >
                    Are there multiple sheds in the warehouse?
                  </Checkbox>
                </div>

                {!formik.values.isMultiShed && (
                  <div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <TextInput
                        name="landArea"
                        label="Total Land Area (Sq m)"
                        placeholder="Total land area"
                        disabled={isDisabled}
                        type="number"
                        min={0}
                        max={1000000}
                      />
                      <TextInput
                        name="warehouseLength"
                        label="Warehouse Length (m)"
                        placeholder="Warehouse Length in meters"
                        disabled={isDisabled}
                        type="number"
                        min={0}
                        max={1000}
                      />
                      <TextInput
                        name="width"
                        label="Warehouse Width (m)"
                        placeholder="Warehouse Width in meters"
                        disabled={isDisabled}
                        type="number"
                        min={0}
                        max={1000}
                      />
                      <TextInput
                        name="height"
                        label="Warehouse Height (m)"
                        placeholder="Warehouse Height in meters"
                        disabled={isDisabled}
                        type="number"
                        min={0}
                        max={500}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-app-default dark:border-gray-700" />

              {/* Capacity Information Section */}
              <div>
                <div className="mb-4">
                  <Checkbox
                    checked={formik.values.isDividedInSections}
                    onChange={e => {
                      const isChecked = e.target.checked;
                      formik.setFieldValue('isDividedInSections', isChecked);
                    }}
                  >
                    Is the warehouse divided in sections?
                  </Checkbox>
                </div>

                {!formik.values.isDividedInSections && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Max Storage */}
                    <div className="bg-app-elevated p-4 rounded-lg border border-app-default dark:bg-gray-800 dark:border-gray-700">
                      <h4 className="font-medium text-app-muted mb-3 text-sm dark:text-gray-400">
                        Max Storage Capacity
                      </h4>
                      <div className="grid grid-cols-1 gap-4">
                        <TextInput
                          name="maximumCapacity"
                          label="No of Bags (50 KG)"
                          placeholder="Max no. of bags"
                          required
                          disabled={isDisabled}
                          type="number"
                          min={0}
                          max={1000000}
                        />
                        <TextInput
                          name="storageCapacity"
                          label="Max Weight (MT)"
                          placeholder="Auto Calculated"
                          required
                          disabled={true}
                          type="number"
                          min={0}
                          max={100000}
                        />
                      </div>
                    </div>

                    {/* Current Storage */}
                    <div className="bg-app-elevated p-4 rounded-lg border border-app-default dark:bg-gray-800 dark:border-gray-700">
                      <h4 className="font-medium text-app-muted mb-3 text-sm dark:text-gray-400">
                        Current Storage Capacity
                      </h4>
                      <div className="grid grid-cols-1 gap-4">
                        <TextInput
                          name="currentCapacity"
                          label="No Of Bags (50 KG Each)"
                          placeholder="Current no. of bags"
                          required
                          disabled={isDisabled}
                          type="number"
                          min={0}
                          max={1000000}
                        />
                        <TextInput
                          name="currentWeight"
                          label="Current Weight (MT)"
                          placeholder="Auto Calculated"
                          disabled={true}
                          type="number"
                          min={0}
                          max={100000}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-app-default dark:border-gray-700" />

              {/* Incharge Details Section */}
              <div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <SelectInput
                    name="inchargeUserId"
                    label="Warehouse Incharge"
                    options={userOptions as any}
                    disabled={isDisabled || mode === 'update' || usersLoading}
                    placeholder="Select incharge"
                  />
                  <TextInput
                    name="inchargeDesignation"
                    label="Designation"
                    placeholder="Incharge Designation"
                    disabled={true}
                  />
                  <TextInput
                    name="inchargeEmail"
                    label="Email"
                    placeholder="Incharge Email"
                    disabled={true}
                  />
                  <TextInput
                    name="mobile"
                    label="Mobile"
                    placeholder="Incharge Phone"
                    disabled={true}
                  />
                </div>
              </div>
            </div>

            {/* <CameraMapper
            value={formik.values.cameraIds}
            onChange={ids => formik.setFieldValue('cameraIds', ids)}
            disabled={isDisabled}
          /> */}

            <div className="app-form-actions">
              {mode === 'update' && !isEditMode && (
                <button
                  type="button"
                  onClick={() => setIsEditMode(true)}
                  className="rounded bg-app-primary px-4 py-2 text-white transition-colors hover:bg-[var(--color-app-secondary)]"
                >
                  Edit
                </button>
              )}
              {(isEditMode || mode === 'create') && (
                <Button
                  type="primary"
                  htmlType="submit"
                  className="min-w-30 !border-none !bg-[var(--color-app-primary)] px-6 py-2 !shadow-sm hover:!bg-[var(--color-app-secondary)]"
                  size="large"
                  loading={formik.isSubmitting}
                  disabled={!formik.isValid || formik.isSubmitting}
                  style={{
                    color: !formik.isValid || formik.isSubmitting ? 'white' : '#f8fafc',
                  }}
                >
                  {mode === 'create' ? 'Save' : 'Update'}
                </Button>
              )}
            </div>
          </Form>
        </FormikProvider>
      </Card>
    </div>
  );
};

export default WarehouseForm;
