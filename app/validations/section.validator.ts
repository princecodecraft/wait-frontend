import * as Yup from 'yup';
import { CreateSectionPayload, Section, UpdateSectionPayload } from '@/types/section.types';

export interface SectionFormValues {
  sectionName: string;
  sectionCode: string;
  warehouseId: number | null;
  shedId: number | null;
  chamberId: number | null;
  gateId: number | null;
  sectionType: string | null;
  maxWeight: string | number | null;
  maxNoOfBags: string | number | null;
  currentWeight: string | number | null;
  currentNoOfBags: string | number | null;
}

const num = Yup.number()
  .transform(v => (v === '' || v === null ? undefined : Number(v)))
  .typeError('Must be a number')
  .positive('Must be positive');

export const buildSectionSchema = () =>
  Yup.object({
    sectionName: Yup.string()
      .required('Section Name is required')
      .min(3, 'Section Name must be at least 3 characters'),
    sectionCode: Yup.string().optional(),
    warehouseId: Yup.number().required('Warehouse is required'),
    shedId: Yup.number().required('Shed is required'),
    chamberId: Yup.number().nullable().optional(),
    gateId: Yup.number().nullable().optional(),
    sectionType: Yup.string().nullable().optional(),
    maxWeight: num.nullable().optional(),
    maxNoOfBags: num.nullable().optional(),
    currentWeight: num.nullable().optional(),
    currentNoOfBags: num.nullable().optional(),
  });

export const normalizeSectionToFormValues = (section?: Section | null): SectionFormValues => ({
  sectionName: section?.sectionName ?? '',
  sectionCode: section?.sectionCode ?? '',
  warehouseId: section?.warehouseId ?? null,
  shedId: section?.shedId ?? null,
  chamberId: section?.chamberId ?? null,
  gateId: section?.gateId ?? null,
  sectionType: section?.sectionType ?? null,
  maxWeight: section?.maxWeight ?? null,
  maxNoOfBags: section?.maxNoOfBags ?? null,
  currentWeight: section?.currentWeight ?? null,
  currentNoOfBags: section?.currentNoOfBags ?? null,
});

export const buildSectionPayload = (
  values: SectionFormValues,
): Partial<CreateSectionPayload> | Partial<UpdateSectionPayload> => {
  const parseNumOrNull = (v: any) => {
    if (v === '' || v === null || v === undefined) return null;
    const n = Number(v);
    return isNaN(n) ? null : n;
  };

  return {
    sectionName: values.sectionName,
    sectionCode: values.sectionCode,
    warehouseId: Number(values.warehouseId),
    shedId: Number(values.shedId),
    chamberId: values.chamberId ? Number(values.chamberId) : undefined,
    gateId: values.gateId ? Number(values.gateId) : undefined,
    sectionType: values.sectionType as any,
    maxWeight: parseNumOrNull(values.maxWeight),
    maxNoOfBags: parseNumOrNull(values.maxNoOfBags),
    currentNoOfBags: parseNumOrNull(values.currentNoOfBags),
    currentWeight: parseNumOrNull(values.currentWeight),
  };
};

