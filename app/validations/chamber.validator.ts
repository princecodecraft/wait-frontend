import * as Yup from 'yup';
import { CreateChamberPayload, Chamber, UpdateChamberPayload } from '@/types/chamber.types';

export interface ChamberFormValues {
  chamberName: string;
  warehouseId: number | null;
  shedId: number | null;
}



export const buildChamberSchema = () =>
  Yup.object({
    chamberName: Yup.string()
      .required('Chamber Name is required')
      .min(3, 'Chamber Name must be at least 3 characters'),
    warehouseId: Yup.number().required('Warehouse is required'),
    shedId: Yup.number().required('Shed is required'),
  });

export const normalizeChamberToFormValues = (chamber?: Chamber | null): ChamberFormValues => ({
  chamberName: chamber?.chamberName ?? '',
  warehouseId: chamber?.warehouseId ?? null,
  shedId: chamber?.shedId ?? null,
});

export const buildChamberPayload = (
  values: ChamberFormValues,
): Partial<CreateChamberPayload> | Partial<UpdateChamberPayload> => {
  const parseNumOrNull = (v: any) => {
    if (v === '' || v === null || v === undefined) return null;
    const n = Number(v);
    return isNaN(n) ? null : n;
  };

  return {
    chamberName: values.chamberName,
    warehouseId: Number(values.warehouseId),
    shedId: Number(values.shedId),
  };
};
