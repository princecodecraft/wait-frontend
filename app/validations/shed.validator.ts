import * as Yup from 'yup';
import { CreateShedPayload, Shed, UpdateShedPayload } from '@/types/shed.types';

export interface ShedFormValues {
  shedName: string;
  shedCode: string;
  warehouseId: number | null;
  shedType: string | null;
  length: number | string;
  width: number | string;
  height: number | string;
  floorArea: number | string;
  grossStorageVolume: number | string;
  storageCapacity: string | number | null;
  maxNoOfBags: string | number | null;
  currentWeight: string | number | null;
  currentNoOfBags: string | number | null;
  isDividedInSections: boolean; // Flag from parent warehouse
}

const num = Yup.number()
  .transform((value, originalValue) => {
    if (typeof originalValue === 'string' && originalValue.trim() === '') {
      return undefined;
    }
    return value;
  })
  .typeError('Must be a number')
  .positive('Must be positive');

export const buildShedSchema = () =>
  Yup.object({
    shedName: Yup.string()
      .required('Shed Name is required')
      .min(3, 'Shed Name must be at least 3 characters'),
    shedCode: Yup.string().optional(),
    warehouseId: Yup.number().required('Warehouse is required'),
    shedType: Yup.string().nullable().optional(),
    length: num.required('Length is required'),
    width: num.required('Width is required'),
    height: num.required('Height is required'),
    floorArea: num.optional(),
    grossStorageVolume: num.optional(),
    storageCapacity: num.nullable().optional(),
    maxNoOfBags: num.nullable().optional(),
    currentWeight: num.nullable().optional(),
    currentNoOfBags: num.nullable().optional(),
    isDividedInSections: Yup.boolean().default(false),
  });

export const normalizeShedToFormValues = (shed?: Shed | null): ShedFormValues => ({
  shedName: shed?.shedName ?? '',
  shedCode: shed?.shedCode ?? '',
  warehouseId: shed?.warehouseId ?? null,
  shedType: shed?.shedType ?? null,
  length: shed?.length ?? '',
  width: shed?.width ?? '',
  height: shed?.height ?? '',
  floorArea: shed?.floorArea ?? '',
  grossStorageVolume: shed?.grossStorageVolume ?? '',
  storageCapacity: shed?.storageCapacity ?? null,
  maxNoOfBags: shed?.maxNoOfBags ?? null,
  currentWeight: shed?.currentWeight ?? null,
  currentNoOfBags: shed?.currentNoOfBags ?? null,
  isDividedInSections: shed?.warehouse?.isDividedInSections ?? false,
});

export const buildShedPayload = (
  values: ShedFormValues,
): Partial<CreateShedPayload> | Partial<UpdateShedPayload> => {
  const parseNumOrNull = (v: any) => {
    if (v === '' || v === null || v === undefined) return null;
    const n = Number(v);
    return isNaN(n) ? null : n;
  };

  const isDivided = values.isDividedInSections;

  return {
    shedName: values.shedName,
    shedCode: values.shedCode,
    warehouseId: Number(values.warehouseId),
    shedType: values.shedType as any,
    length: values.length ? Number(values.length) : undefined,
    width: values.width ? Number(values.width) : undefined,
    height: values.height ? Number(values.height) : undefined,

    // Recalculate values in payload
    floorArea:
      values.length && values.width ? Number(values.length) * Number(values.width) : undefined,
    grossStorageVolume:
      values.length && values.width && values.height
        ? Number(values.length) * Number(values.width) * Number(values.height)
        : undefined,

    // Capacity (only if parent warehouse is NOT divided in sections)
    storageCapacity: !isDivided ? parseNumOrNull(values.storageCapacity) : null,
    maxNoOfBags: !isDivided ? parseNumOrNull(values.maxNoOfBags) : null,
    currentWeight: !isDivided ? parseNumOrNull(values.currentWeight) : null,
    currentNoOfBags: !isDivided ? parseNumOrNull(values.currentNoOfBags) : null,
  };
};
