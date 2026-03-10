import * as Yup from 'yup';
import { CreateGatePayload, Gate, UpdateGatePayload } from '@/types/gate.types';

export interface GateFormValues {
  gateName: string;
  gateCode: string;
  warehouseId: number | null;
  shedId: number | null;
  chamberId: number | null;
  sectionId: number | null;
}

export const buildGateSchema = () =>
  Yup.object({
    gateName: Yup.string()
      .required('Gate Name is required')
      .min(2, 'Gate Name must be at least 2 characters'),
    gateCode: Yup.string()
      .required('Gate Code is required')
      .min(2, 'Gate Code must be at least 2 characters'),

    warehouseId: Yup.number().required('Warehouse is required'),
    shedId: Yup.number().required('Shed is required'),
    chamberId: Yup.number().required('Chamber is required'),
    sectionId: Yup.number().required('Section is required'),
  });

export const normalizeGateToFormValues = (gate?: Gate | null): GateFormValues => ({
  gateName: gate?.gateName ?? '',
  gateCode: gate?.gateCode ?? '',
  warehouseId: gate?.warehouseId ?? null,
  shedId: gate?.shedId ?? null,
  chamberId: gate?.chamberId ?? null,
  sectionId: gate?.sectionId ?? null,
});

export const buildGatePayload = (values: GateFormValues): CreateGatePayload | UpdateGatePayload => {
  return {
    gateName: values.gateName,
    gateCode: values.gateCode,
    warehouseId: Number(values.warehouseId),
    shedId: Number(values.shedId),
    chamberId: Number(values.chamberId),
    sectionId: Number(values.sectionId),
  };
};
