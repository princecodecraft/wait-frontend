'use client';
import { CameraMapper } from './CameraMapper';
import { Package, Weight, Activity, Info } from 'lucide-react';
import { Button, Card, Checkbox, Typography, Alert } from 'antd';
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
  inchargeUserId: number | null | undefined;
  inchargeEmail?: string;
  mobile?: string;
  inchargeDesignation?: string;
  mapImages: string[];
  cameraIds: string[];
  isDividedInSections: boolean;
  isMultiShed: boolean;
  grossStorageVolume: string | number | null;
  maxWeight: string | number | null;
  maxNoOfBags: string | number | null;
  currentNoOfBags: string | number | null;
  currentWeight: string | number | null;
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

  const formik = useFormik<FormValues>({
    initialValues: normalizedValues,
    validationSchema,
    onSubmit: async (values, helpers) => {
      helpers.setSubmitting(true);
      try {
        const payload = buildWarehousePayload(values);
        if (mode === 'create') {
          const newWarehouse = await WarehouseService.create(payload as CreateWarehousePayload);
          const warehouseId = newWarehouse?.id || (newWarehouse as any)?.warehouseId;

          toasts.success('Warehouse created successfully');
          if (values.isMultiShed && warehouseId) {
            router.push(`/admin/warehouse/sheds/form?warehouseId=${warehouseId}`);
          } else {
            router.push('/admin/warehouse');
          }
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
  }, [formInitKey, normalizedValues]);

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
  }, [safeFetchStates, safeFetchUsers]);

  useEffect(() => {
    if (states.length > 0 && !formik.values.stateId) {
      const westBengal = states.find(s => s.stateName === 'West Bengal');
      if (westBengal) {
        formik.setFieldValue('stateId', westBengal.id, false);
      }
    }
  }, [states, formik.values.stateId]);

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
    formik.setFieldValue,
  ]);

  // Calculations using useMemo
  const maxNoOfBags = useMemo(() => {
    const weight = Number(formik.values.maxWeight) || 0;
    return weight * 20;
  }, [formik.values.maxWeight]);

  const currentNoOfBags = useMemo(() => {
    const weight = Number(formik.values.currentWeight) || 0;
    return weight * 20;
  }, [formik.values.currentWeight]);

  const landArea = useMemo(() => {
    const l = Number(formik.values.warehouseLength) || 0;
    const w = Number(formik.values.width) || 0;
    return l * w;
  }, [formik.values.warehouseLength, formik.values.width]);

  const grossStorageVolume = useMemo(() => {
    const l = Number(formik.values.warehouseLength) || 0;
    const w = Number(formik.values.width) || 0;
    const h = Number(formik.values.height) || 0;
    return l * w * h;
  }, [formik.values.warehouseLength, formik.values.width, formik.values.height]);

  // Syncing dependent values using useEffect
  useEffect(() => {
    formik.setFieldValue('maxNoOfBags', maxNoOfBags > 0 ? Math.floor(maxNoOfBags) : '');
  }, [maxNoOfBags]);

  useEffect(() => {
    formik.setFieldValue('currentNoOfBags', currentNoOfBags > 0 ? Math.floor(currentNoOfBags) : '');
  }, [currentNoOfBags]);

  useEffect(() => {
    formik.setFieldValue('landArea', landArea > 0 ? landArea.toFixed(2) : '');
  }, [landArea]);

  useEffect(() => {
    formik.setFieldValue(
      'grossStorageVolume',
      grossStorageVolume > 0 ? grossStorageVolume.toFixed(2) : '',
    );
  }, [grossStorageVolume]);

  // Utilization Percentage
  const utilization = useMemo(() => {
    const current = Number(formik.values.currentWeight) || 0;
    const max = Number(formik.values.maxWeight) || 0;
    if (max === 0) return 0;
    return Math.min(100, Math.round((current / max) * 100));
  }, [formik.values.currentWeight, formik.values.maxWeight]);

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
                  />
                  <TextInput
                    name="latitude"
                    label="Latitude"
                    disabled={isDisabled}
                    placeholder="e.g. 22.5726"
                    type="text"
                  />
                  <TextInput
                    name="longitude"
                    label="Longitude"
                    disabled={isDisabled}
                    placeholder="e.g. 88.3639"
                    type="text"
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

              {/* Hierarchy & Structure Section */}
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-2 border-b border-app-default dark:border-gray-700">
                  <div className="flex items-center gap-2">
                    <Activity className="text-app-primary" size={20} />
                    <h3 className="text-lg font-semibold text-app-strong">Warehouse Structure</h3>
                  </div>
                  <div className="flex items-center gap-6">
                    <Checkbox
                      checked={formik.values.isMultiShed}
                      onChange={e => {
                        const isChecked = e.target.checked;
                        formik.setFieldValue('isMultiShed', isChecked);
                      }}
                      className="font-medium"
                      disabled={isDisabled}
                    >
                      Is this a Multi-Shed Warehouse?
                    </Checkbox>
                    <Checkbox
                      checked={formik.values.isDividedInSections}
                      onChange={e => {
                        const isChecked = e.target.checked;
                        formik.setFieldValue('isDividedInSections', isChecked);
                      }}
                      className="font-medium"
                      disabled={isDisabled}
                    >
                      Is the warehouse divided in sections?
                    </Checkbox>
                  </div>
                </div>

                {formik.values.isMultiShed ? null : (
                  <>
                    {/* Dimensions Section */}
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      <TextInput
                        name="warehouseLength"
                        label="Land Length (m)"
                        type="number"
                        disabled={isDisabled}
                        min={0}
                      />
                      <TextInput
                        name="width"
                        label="Land Width (m)"
                        type="number"
                        disabled={isDisabled}
                        min={0}
                      />
                      <TextInput
                        name="height"
                        label="Warehouse Height (m)"
                        type="number"
                        disabled={isDisabled}
                        min={0}
                      />
                      <TextInput
                        name="landArea"
                        label="Land Area (Sq m)"
                        type="number"
                        disabled={true}
                        placeholder="Auto-calculated"
                      />
                      <TextInput
                        name="grossStorageVolume"
                        label="Storage Volume (m³)"
                        type="number"
                        disabled={true}
                        placeholder="Auto-calculated"
                      />
                    </div>

                    {!formik.values.isDividedInSections ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Max Storage Card */}
                        <div className="relative overflow-hidden rounded-xl border border-app-default bg-gradient-to-br from-app-surface to-app-elevated p-6 shadow-theme-sm transition-all hover:shadow-theme-md dark:from-gray-800 dark:to-gray-900 dark:border-gray-700">
                          <div className="absolute -right-6 -top-6 text-app-primary/5 dark:text-white/5">
                            <Weight size={120} />
                          </div>

                          <div className="relative z-10">
                            <div className="mb-6 flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                                <Weight size={20} />
                              </div>
                              <h4 className="text-base font-bold text-app-strong uppercase tracking-wider">
                                Max Storage Capacity
                              </h4>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                              <TextInput
                                name="maxWeight"
                                label="Max Weight (MT)"
                                placeholder="Enter weight in MT"
                                disabled={isDisabled}
                                type="number"
                                min={0}
                              />
                              <div className="flex flex-col justify-end p-4 rounded-lg bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30">
                                <span className="text-xs font-semibold text-blue-600/70 dark:text-blue-400/70 uppercase">
                                  Total Bags
                                </span>
                                <span className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                                  {formik.values.maxNoOfBags || '0'}
                                  <span className="ml-1 text-sm font-medium opacity-70">Bags</span>
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Current Storage Card */}
                        <div className="relative overflow-hidden rounded-xl border border-app-default bg-gradient-to-br from-app-surface to-app-elevated p-6 shadow-theme-sm transition-all hover:shadow-theme-md dark:from-gray-800 dark:to-gray-900 dark:border-gray-700">
                          <div className="absolute -right-6 -top-6 text-emerald-500/5 dark:text-emerald-400/5">
                            <Package size={120} />
                          </div>

                          <div className="relative z-10">
                            <div className="mb-4 flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                                  <Package size={20} />
                                </div>
                                <h4 className="text-base font-bold text-app-strong uppercase tracking-wider">
                                  Current Occupancy
                                </h4>
                              </div>
                              <div className={`flex flex-col items-end`}>
                                <span className="text-xs font-bold uppercase text-app-muted">
                                  Utilization
                                </span>
                                <span
                                  className={`text-lg font-extrabold ${utilization > 90 ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'}`}
                                >
                                  {utilization}%
                                </span>
                              </div>
                            </div>

                            <div className="mb-6 space-y-1.5">
                              <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
                                <div
                                  className={`h-full rounded-full transition-all duration-700 ease-out ${
                                    utilization > 90
                                      ? 'bg-gradient-to-r from-red-500 to-orange-400'
                                      : 'bg-gradient-to-r from-emerald-500 to-teal-400'
                                  }`}
                                  style={{ width: `${utilization}%` }}
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                              <TextInput
                                name="currentWeight"
                                label="Current Weight (MT)"
                                placeholder="Current MT"
                                disabled={isDisabled}
                                type="number"
                                min={0}
                              />
                              <div className="flex flex-col justify-end p-4 rounded-lg bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30">
                                <span className="text-xs font-semibold text-emerald-600/70 dark:text-emerald-400/70 uppercase">
                                  Current Bags
                                </span>
                                <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                                  {formik.values.currentNoOfBags || '0'}
                                  <span className="ml-1 text-sm font-medium opacity-70">Bags</span>
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </>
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

            <div className="app-form-actions mt-10">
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
