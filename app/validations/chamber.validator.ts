import * as Yup from 'yup';
import { CreateChamberPayload, Chamber, UpdateChamberPayload } from '@/types/chamber.types';

export interface ChamberFormValues {
    chamberName: string;
    chamberCode: string;
    warehouseId: number | null;
    shedId: number | null;
    storageCapacity: string | number | null;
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

export const buildChamberSchema = () =>
    Yup.object({
        chamberName: Yup.string()
            .required('Chamber Name is required')
            .min(3, 'Chamber Name must be at least 3 characters'),
        chamberCode: Yup.string().optional(),
        warehouseId: Yup.number().required('Warehouse is required'),
        shedId: Yup.number().required('Shed is required'),
        storageCapacity: num.nullable().optional(),
        maxNoOfBags: num.nullable().optional(),
        currentWeight: num.nullable().optional(),
        currentNoOfBags: num.nullable().optional(),
    });

export const normalizeChamberToFormValues = (chamber?: Chamber | null): ChamberFormValues => ({
    chamberName: chamber?.chamberName ?? '',
    chamberCode: chamber?.chamberCode ?? '',
    warehouseId: chamber?.warehouseId ?? null,
    shedId: chamber?.shedId ?? null,
    storageCapacity: chamber?.storageCapacity ?? null,
    maxNoOfBags: chamber?.maxNoOfBags ?? null,
    currentWeight: chamber?.currentWeight ?? null,
    currentNoOfBags: chamber?.currentNoOfBags ?? null,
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
        chamberCode: values.chamberCode,
        warehouseId: Number(values.warehouseId),
        shedId: Number(values.shedId),
        storageCapacity: parseNumOrNull(values.storageCapacity),
        maxNoOfBags: parseNumOrNull(values.maxNoOfBags),
        currentWeight: parseNumOrNull(values.currentWeight),
        currentNoOfBags: parseNumOrNull(values.currentNoOfBags),
    };
};
