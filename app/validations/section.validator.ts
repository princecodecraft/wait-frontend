import * as Yup from 'yup';
import { CreateSectionPayload, Section, UpdateSectionPayload } from '@/types/section.types';

export interface SectionFormValues {
  sectionName: string;
  warehouseId: number | null;
  shedId: number | null;
  chamberIds: number[];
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
    warehouseId: Yup.number().required('Warehouse is required'),
    shedId: Yup.number().required('Shed is required'),
    chamberIds: Yup.array()
      .of(Yup.number())
      .min(1, 'At least one Chamber is required')
      .required('Chamber is required'),
    maxWeight: num.nullable().optional(),
    maxNoOfBags: num.nullable().optional(),
    currentWeight: num.nullable().optional(),
    currentNoOfBags: num.nullable().optional(),
  });

export const normalizeSectionToFormValues = (section?: Section | null): SectionFormValues => ({
  sectionName: section?.sectionName ?? '',
  warehouseId: section?.warehouseId ?? null,
  shedId: section?.shedId ?? null,
  chamberIds: section?.chamberId ? [section.chamberId] : [],
  maxWeight: section?.maxWeight ?? null,
  maxNoOfBags: section?.maxNoOfBags ?? null,
  currentWeight: section?.currentWeight ?? null,
  currentNoOfBags: section?.currentNoOfBags ?? null,
});

export const buildSectionPayload = (
  values: SectionFormValues,
  chamberId: number,
): CreateSectionPayload | UpdateSectionPayload => {
  const parseNumOrNull = (v: any) => {
    if (v === '' || v === null || v === undefined) return null;
    const n = Number(v);
    return isNaN(n) ? null : n;
  };

  return {
    sectionName: values.sectionName,
    warehouseId: Number(values.warehouseId),
    shedId: Number(values.shedId),
    chamberId: Number(chamberId),
    maxWeight: parseNumOrNull(values.maxWeight),
    maxNoOfBags: parseNumOrNull(values.maxNoOfBags),
    currentNoOfBags: parseNumOrNull(values.currentNoOfBags),
    currentWeight: parseNumOrNull(values.currentWeight),
  };
};
