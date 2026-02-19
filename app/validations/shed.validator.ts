import * as Yup from 'yup';
import { CreateShedPayload, Shed, UpdateShedPayload } from '@/types/shed.types';
import { SHED_TYPES, FLOOR_TYPES, SHED_STATUSES } from '@/types/shed.types';

export interface ShedFormValues {
    shedName: string;
    shedCode: string;
    warehouseId: number | null;
    shedType: string | null;
    length: number | string;
    width: number | string;
    height: number | string;
    totalCapacity: number | string;
    floorType: string | null;
    ventilationAvailable: boolean;
    fireSafetyAvailable: boolean;
    status: string | null;
    remarks: string;
}

const num = Yup.number()
    .transform(v => (v === '' || v === null ? undefined : Number(v)))
    .typeError('Must be a number')
    .positive('Must be positive');

export const buildShedSchema = () =>
    Yup.object({
        shedName: Yup.string()
            .required('Shed Name is required')
            .min(3, 'Shed Name must be at least 3 characters'),
        shedCode: Yup.string()
            .optional(),
        warehouseId: Yup.number().required('Warehouse is required'),
        shedType: Yup.string().nullable().optional(),
        length: num.optional(),
        width: num.optional(),
        height: num.optional(),
        totalCapacity: num.optional(),
        floorType: Yup.string().nullable().optional(),
        ventilationAvailable: Yup.boolean(),
        fireSafetyAvailable: Yup.boolean(),
        status: Yup.string().nullable().optional(),
        remarks: Yup.string().optional(),
    });

export const normalizeShedToFormValues = (shed?: Shed | null): ShedFormValues => ({
    shedName: shed?.shedName ?? '',
    shedCode: shed?.shedCode ?? '',
    warehouseId: shed?.warehouseId ?? null,
    shedType: shed?.shedType ?? null,
    length: shed?.length ?? '',
    width: shed?.width ?? '',
    height: shed?.height ?? '',
    totalCapacity: shed?.totalCapacity ?? '',
    floorType: shed?.floorType ?? null,
    ventilationAvailable: shed?.ventilationAvailable ?? false,
    fireSafetyAvailable: shed?.fireSafetyAvailable ?? false,
    status: shed?.status ?? 'ACTIVE',
    remarks: shed?.remarks ?? '',
});

export const buildShedPayload = (
    values: ShedFormValues,
): Partial<CreateShedPayload> | Partial<UpdateShedPayload> => {
    return {
        shedName: values.shedName,
        shedCode: values.shedCode,
        warehouseId: Number(values.warehouseId),
        shedType: values.shedType as any,
        length: values.length ? Number(values.length) : undefined,
        width: values.width ? Number(values.width) : undefined,
        height: values.height ? Number(values.height) : undefined,
        totalCapacity: Number(values.totalCapacity),
        floorType: values.floorType as any,
        ventilationAvailable: values.ventilationAvailable,
        fireSafetyAvailable: values.fireSafetyAvailable,
        status: values.status as any,
        remarks: values.remarks,
    };
};
