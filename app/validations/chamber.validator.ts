import * as Yup from 'yup';
import { CreateChamberPayload, Chamber, UpdateChamberPayload } from '@/types/chamber.types';

export interface ChamberFormValues {
  chamberName: string;
  warehouseId: number | null;
  shedIds: number[];
  maxWeight: string | number | null;
  maxNoOfBags: string | number | null;
  currentWeight: string | number | null;
  currentNoOfBags: string | number | null;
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

export const buildChamberSchema = (maxShedCapacity?: number) =>
  Yup.object({
    chamberName: Yup.string()
      .required('Chamber Name is required')
      .min(3, 'Chamber Name must be at least 3 characters'),
    warehouseId: Yup.number().required('Warehouse is required'),
    shedIds: Yup.array()
      .of(Yup.number())
      .min(1, 'At least one Shed is required')
      .required('Shed is required'),
    maxWeight: maxShedCapacity
      ? num
          .nullable()
          .optional()
          .max(
            maxShedCapacity,
            `Chamber capacity cannot exceed Shed capacity (${maxShedCapacity} MT)`,
          )
      : num.nullable().optional(),
    maxNoOfBags: num.nullable().optional(),
    currentWeight: num.nullable().optional(),
    currentNoOfBags: num.nullable().optional(),
  });

export const normalizeChamberToFormValues = (chamber?: Chamber | null): ChamberFormValues => ({
  chamberName: chamber?.chamberName ?? '',
  warehouseId: chamber?.warehouseId ?? null,
  shedIds: chamber?.shedId ? [chamber.shedId] : [],
  maxWeight: chamber?.maxWeight ?? null,
  maxNoOfBags: chamber?.maxNoOfBags ?? null,
  currentWeight: chamber?.currentWeight ?? null,
  currentNoOfBags: chamber?.currentNoOfBags ?? null,
});

export const buildChamberPayload = (
  values: ChamberFormValues,
  shedId: number,
): Partial<CreateChamberPayload> | Partial<UpdateChamberPayload> => {
  const parseNumOrNull = (v: any) => {
    if (v === '' || v === null || v === undefined) return null;
    const n = Number(v);
    return isNaN(n) ? null : n;
  };

  return {
    chamberName: values.chamberName,
    warehouseId: Number(values.warehouseId),
    shedId: Number(shedId),
    maxWeight: parseNumOrNull(values.maxWeight),
    maxNoOfBags: parseNumOrNull(values.maxNoOfBags),
    currentWeight: parseNumOrNull(values.currentWeight),
    currentNoOfBags: parseNumOrNull(values.currentNoOfBags),
  };
};
