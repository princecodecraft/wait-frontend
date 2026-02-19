import * as Yup from 'yup';
import { CreateSectionPayload, Section, UpdateSectionPayload } from '@/types/section.types';
import { SECTION_TYPES, SECTION_STATUSES } from '@/types/section.types';

export interface SectionFormValues {
    sectionName: string;
    sectionCode: string;
    warehouseId: number | null;
    shedId: number | null;
    sectionType: string | null;
    capacity: number | string;
    rackCount: number | string;
    temperatureControlled: boolean;
    minTemperature?: number | string;
    maxTemperature?: number | string;
    supervisorName: string;
    status: string | null;
    description: string;
}

const num = Yup.number()
    .transform(v => (v === '' || v === null ? undefined : Number(v)))
    .typeError('Must be a number')
    .positive('Must be positive');

const tempNum = Yup.number()
    .transform(v => (v === '' || v === null ? undefined : Number(v)))
    .typeError('Must be a number');

export const buildSectionSchema = () =>
    Yup.object({
        sectionName: Yup.string()
            .required('Section Name is required')
            .min(3, 'Section Name must be at least 3 characters'),
        sectionCode: Yup.string()
            .optional(),
        warehouseId: Yup.number().required('Warehouse is required'),
        shedId: Yup.number().required('Shed is required'),
        sectionType: Yup.string().nullable().optional(),
        capacity: num.optional(),
        rackCount: num.optional(),
        temperatureControlled: Yup.boolean(),
        minTemperature: tempNum.optional(),
        maxTemperature: tempNum.optional(),
        supervisorName: Yup.string().optional(),
        status: Yup.string().nullable().optional(),
        description: Yup.string().optional(),
    });

export const normalizeSectionToFormValues = (section?: Section | null): SectionFormValues => ({
    sectionName: section?.sectionName ?? '',
    sectionCode: section?.sectionCode ?? '',
    warehouseId: section?.warehouseId ?? null,
    shedId: section?.shedId ?? null,
    sectionType: section?.sectionType ?? null,
    capacity: section?.capacity ?? '',
    rackCount: section?.rackCount ?? '',
    temperatureControlled: section?.temperatureControlled ?? false,
    minTemperature: section?.minTemperature ?? '',
    maxTemperature: section?.maxTemperature ?? '',
    supervisorName: section?.supervisorName ?? '',
    status: section?.status ?? 'ACTIVE',
    description: section?.description ?? '',
});

export const buildSectionPayload = (
    values: SectionFormValues,
): Partial<CreateSectionPayload> | Partial<UpdateSectionPayload> => {
    return {
        sectionName: values.sectionName,
        sectionCode: values.sectionCode,
        warehouseId: Number(values.warehouseId),
        shedId: Number(values.shedId),
        sectionType: values.sectionType as any,
        capacity: Number(values.capacity),
        rackCount: Number(values.rackCount),
        temperatureControlled: values.temperatureControlled,
        minTemperature: values.minTemperature ? Number(values.minTemperature) : null,
        maxTemperature: values.maxTemperature ? Number(values.maxTemperature) : null,
        supervisorName: values.supervisorName,
        status: values.status as any,
        description: values.description,
    };
};
