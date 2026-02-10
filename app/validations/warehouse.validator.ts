import * as Yup from 'yup';
import { WAREHOUSE_TYPES } from '@/types/warehouse.types';
import {
  CreateWarehousePayload,
  UpdateWarehousePayload,
  Warehouse,
} from '@/services/warehouse/warehouse.service';

export interface WarehouseFormValues {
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
  currentWeight: string | number | null; // UI Only
  inchargeUserId: number | null | undefined;
  inchargeEmail?: string;
  mobile?: string;
  inchargeDesignation?: string;
  cameraIds: string[]; // Added
  mapImages: string[];
}

const num = Yup.number()
  .transform(v => (v === '' || v === null ? undefined : Number(v)))
  .typeError('Must be a number')
  .positive('Must be positive');

export const buildWarehouseSchema = () =>
  Yup.object({
    name: Yup.string()
      .required('Warehouse name is required')
      .min(3, 'Warehouse name must be at least 3 characters')
      .max(100, 'Warehouse name cannot exceed 100 characters'),

    type: Yup.string()
      .required('Warehouse Type is required')
      .oneOf(
        WAREHOUSE_TYPES.map(t => t.value),
        'Please select a valid Warehouse Type',
      ),

    stateId: Yup.mixed().required('Please select a State'),

    commissionaryId: Yup.mixed().optional().nullable(),

    districtId: Yup.mixed().required('Please select a District'),

    address: Yup.string()
      .required('Address is required')
      .min(10, 'Address must be at least 10 characters')
      .max(500, 'Address cannot exceed 500 characters'),

    pinCode: Yup.string()
      .required('Pin Code is required')
      .matches(/^\d{6}$/, 'Pin Code must be exactly 6 digits'),

    latitude: num
      .optional()
      .min(-90, 'Latitude must be greater than or equal to -90')
      .max(90, 'Latitude must be less than or equal to 90'),

    longitude: num
      .optional()
      .min(-180, 'Longitude must be greater than or equal to -180')
      .max(180, 'Longitude must be less than or equal to 180'),

    whImageAndVideo: Yup.array().of(Yup.string()),

    aboutWarehouse: Yup.string().max(2000, 'About Warehouse cannot exceed 2000 characters'),

    landArea: num
      .required('Land Area is required')
      .max(1000000, 'Land Area cannot exceed 1,000,000'),

    warehouseLength: num
      .optional()
      .max(1000, 'Warehouse Length cannot exceed 1000')
      .required('Warehouse Length is required'),

    width: num.required('Width is required').max(1000, 'Width cannot exceed 1000'),

    height: num.required('Height is required').max(500, 'Height cannot exceed 500'),

    maximumCapacity: num
      .required('Maximum Capacity is required')
      .max(1000000, 'Maximum Capacity cannot exceed 1,000,000'),

    currentCapacity: num
      .required('Current Capacity is required')
      .max(1000000, 'Current Capacity cannot exceed 1,000,000'),

    storageCapacity: num
      .required('Storage Capacity is required')
      .max(100000, 'Storage Capacity cannot exceed 100,000'),

    currentWeight: num.optional(),

    inchargeUserId: Yup.number().optional(),

    cameraIds: Yup.array().of(Yup.string()).default([]),
    mapImages: Yup.array().of(Yup.string()),
  });

export const normalizeWarehouseToFormValues = (
  warehouse?: Warehouse | null,
): WarehouseFormValues => ({
  name: warehouse?.warehouseName ?? (warehouse as any)?.name ?? null,
  warehouseCode: warehouse?.warehouseCode ?? (warehouse as any)?.code ?? null,
  type: warehouse?.warehouseType ?? (warehouse as any)?.type ?? null,
  stateId: warehouse?.stateId ?? (warehouse as any)?.state?.id ?? null,
  commissionaryId: warehouse?.commissionaryId ?? (warehouse as any)?.commissionary?.id ?? null,
  districtId: warehouse?.districtId ?? (warehouse as any)?.district?.id ?? null,
  address: warehouse?.warehouseAddress ?? (warehouse as any)?.address ?? null,
  pinCode: warehouse?.pincode ? String(warehouse.pincode) : ((warehouse as any)?.pinCode ?? null),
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
  currentWeight:
    (warehouse?.bagsPresent ?? (warehouse as any)?.currentCapacity)
      ? Number(warehouse?.bagsPresent ?? (warehouse as any)?.currentCapacity) * 0.05
      : null,
  inchargeUserId:
    warehouse?.inchargeUserId ??
    (warehouse as any)?.inchargesId ??
    (warehouse as any)?.incharges?.id ??
    null,
  inchargeEmail: (warehouse as any)?.incharges?.email ?? undefined,
  mobile: (warehouse as any)?.incharges?.mobile ?? undefined,
  inchargeDesignation: (warehouse as any)?.incharges?.designation ?? undefined,
  cameraIds: (warehouse as any)?.cameras?.map((c: any) => c.id || c.cameraId) ?? [],
  mapImages: (warehouse as any)?.mapImages ?? [],
});

export const buildWarehousePayload = (
  values: WarehouseFormValues,
): Partial<CreateWarehousePayload> | Partial<UpdateWarehousePayload> => {
  const parseNum = (v: any) => (v !== null && v !== undefined && v !== '' ? Number(v) : undefined);
  const parseNumOrNull = (v: any) => (v !== null && v !== undefined && v !== '' ? Number(v) : null);

  return {
    warehouseName: values.name?.trim(),
    warehouseType: values.type || undefined,
    warehouseAddress: values.address?.trim(),
    pincode: values.pinCode ? Number(values.pinCode) : undefined,
    latitude: parseNumOrNull(values.latitude),
    longitude: parseNumOrNull(values.longitude),
    warehouseMedia: values.whImageAndVideo?.length ? values.whImageAndVideo : null,
    mapImages: values.mapImages?.length ? values.mapImages : [],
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
    cameraIds: values.cameraIds ?? [],
    // avgQuintalPerMt: values.currentWeight ? Number(values.currentWeight) * 10 : null, // Assuming 1 MT = 10 Quintals, or leave null if unknown
    currentWeight: parseNum(values.currentWeight),
  } as any;
};
