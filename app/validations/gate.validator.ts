import * as Yup from 'yup';
import { CreateGatePayload, Gate, UpdateGatePayload } from '@/types/gate.types';

export interface GateFormValues {
  gateName: string;
  warehouseId: number | null;
  shedId: number | null;
  chamberId: number | null;
  sectionIds: number[];
}

export const buildGateSchema = () =>
  Yup.object({
    gateName: Yup.string()
      .required('Gate Name is required')
      .min(2, 'Gate Name must be at least 2 characters'),

    warehouseId: Yup.number().required('Warehouse is required'),
    shedId: Yup.number().required('Shed is required'),
    chamberId: Yup.number().required('Chamber is required'),
    sectionIds: Yup.array()
      .of(Yup.number())
      .min(1, 'At least one Section is required')
      .required('Section is required'),
  });

export const normalizeGateToFormValues = (gate?: Gate | null): GateFormValues => ({
  gateName: gate?.gateName ?? '',
  warehouseId: gate?.warehouseId ?? null,
  shedId: gate?.shedId ?? null,
  chamberId: gate?.chamberId ?? null,
  sectionIds: gate?.sectionId ? [gate.sectionId] : [],
});

export const buildGatePayload = (
  values: GateFormValues,
  sectionId: number,
): CreateGatePayload | UpdateGatePayload => {
  return {
    gateName: values.gateName,
    warehouseId: Number(values.warehouseId),
    shedId: Number(values.shedId),
    chamberId: Number(values.chamberId),
    sectionId: Number(sectionId),
  };
};
