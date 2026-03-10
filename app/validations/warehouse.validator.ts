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
  warehouseLength: string | number | null;
  width: string | number | null;
  height: string | number | null;
  landArea: string | number | null;
  grossStorageVolume: string | number | null;
  inchargeUserId: number | null | undefined;
  inchargeEmail?: string;
  mobile?: string;
  inchargeDesignation?: string;
  cameraIds: string[];
  mapImages: string[];
  isDividedInSections: boolean;
  isMultiShed: boolean;
  maxWeight: string | number | null;
  maxNoOfBags: string | number | null;
  currentNoOfBags: string | number | null;
  currentWeight: string | number | null;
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
    landArea: num.nullable().optional().max(1000000, 'Land Area cannot exceed 1,000,000'),
    warehouseLength: num.nullable().optional().max(1000, 'Warehouse Length cannot exceed 1000'),
    width: num.nullable().optional().max(1000, 'Width cannot exceed 1000'),
    height: num.nullable().optional().max(500, 'Height cannot exceed 500'),

    isDividedInSections: Yup.boolean(),
    inchargeUserId: Yup.number().optional().nullable(),
    cameraIds: Yup.array().of(Yup.string()).default([]),
    mapImages: Yup.array().of(Yup.string()),
    isMultiShed: Yup.boolean(),
    grossStorageVolume: num.nullable().optional(),
    maxWeight: num.nullable().optional(),
    maxNoOfBags: num.nullable().optional(),
    currentNoOfBags: num.nullable().optional(),
    currentWeight: num.nullable().optional(),
  });

export const normalizeWarehouseToFormValues = (
  warehouse?: Warehouse | null,
): WarehouseFormValues => {
  const isMultiShed = warehouse?.isMultiShed ?? false;
  const isDivided = warehouse?.isDividedInSections ?? false;

  const getNum = (val: any) => {
    if (val === null || val === undefined || val === '') return null;
    const parsed = Number(val);
    return isNaN(parsed) ? null : parsed;
  };

  return {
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
    landArea: getNum(warehouse?.landArea),
    warehouseLength: getNum(warehouse?.warehouseLength ?? (warehouse as any)?.warehouselength),
    width: getNum(warehouse?.warehouseWidth ?? (warehouse as any)?.warehouseWidth_alt),
    height: getNum(warehouse?.warehouseHeight ?? (warehouse as any)?.warehouseHeight_alt),

    isDividedInSections: isDivided,
    isMultiShed: isMultiShed,

    inchargeUserId:
      warehouse?.inchargeUserId ??
      warehouse?.inchargesId ??
      (warehouse as any)?.incharges?.id ??
      null,
    inchargeEmail: (warehouse as any)?.incharges?.email ?? undefined,
    mobile: (warehouse as any)?.incharges?.mobile ?? undefined,
    inchargeDesignation: (warehouse as any)?.incharges?.designation ?? undefined,
    cameraIds: (warehouse as any)?.cameras?.map((c: any) => c.id || c.cameraId) ?? [],
    mapImages: (warehouse as any)?.mapImages ?? [],
    grossStorageVolume: getNum(
      warehouse?.grossStorageVolume ?? (warehouse as any)?.grosstorageVolume,
    ),
    maxWeight: getNum(warehouse?.maxWeight),
    maxNoOfBags: getNum(warehouse?.maxNoOfBags),
    currentNoOfBags: getNum(warehouse?.currentNoOfBags),
    currentWeight: getNum(warehouse?.currentWeight ?? (warehouse as any)?.currentweight),
  };
};

export const buildWarehousePayload = (
  values: WarehouseFormValues,
): Partial<CreateWarehousePayload> | Partial<UpdateWarehousePayload> => {
  const parseNumOrNull = (v: any) => {
    if (v === '' || v === null || v === undefined) return null;
    const n = Number(v);
    return isNaN(n) ? null : n;
  };

  const isMultiShed = values.isMultiShed;
  const isDivided = values.isDividedInSections;

  return {
    warehouseName: values.name?.trim(),
    warehouseType: values.type || undefined,
    warehouseAddress: values.address?.trim(),
    pincode: values.pinCode ? Number(values.pinCode) : undefined,
    latitude: parseNumOrNull(values.latitude),
    longitude: parseNumOrNull(values.longitude),
    warehouseMedia: values.whImageAndVideo?.length ? values.whImageAndVideo : [],
    mapImages: values.mapImages?.length ? values.mapImages : [],
    warehouseDetail: values.aboutWarehouse || null,
    isMultiShed: values.isMultiShed,
    isDividedInSections: values.isDividedInSections,

    // Dimensions (only if not multi-shed)
    warehouseLength: !isMultiShed ? parseNumOrNull(values.warehouseLength) : null,
    warehouseWidth: !isMultiShed ? parseNumOrNull(values.width) : null,
    warehouseHeight: !isMultiShed ? parseNumOrNull(values.height) : null,
    landArea: !isMultiShed ? parseNumOrNull(values.landArea) : null,
    grossStorageVolume: !isMultiShed ? parseNumOrNull(values.grossStorageVolume) : null,

    // Capacity (only if not multi-shed AND not divided in sections)
    maxWeight: !isMultiShed && !isDivided ? parseNumOrNull(values.maxWeight) : null,
    maxNoOfBags: !isMultiShed && !isDivided ? parseNumOrNull(values.maxNoOfBags) : null,
    currentNoOfBags: !isMultiShed && !isDivided ? parseNumOrNull(values.currentNoOfBags) : null,
    currentWeight: !isMultiShed && !isDivided ? parseNumOrNull(values.currentWeight) : null,

    stateId: values.stateId || undefined,
    districtId: values.districtId || undefined,
    commissionaryId: values.commissionaryId ?? null,
    inchargeUserId: values.inchargeUserId ?? null,
  } as any;
};
