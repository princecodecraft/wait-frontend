'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, Typography, Switch } from 'antd';
import { Fan, Flame } from 'lucide-react';
import { useFormik, FormikProvider, Form } from 'formik';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import TextAreaInput from '@/components/common/form/TextAreaInput';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';
import { handleApiError } from '@/lib/http/handleApiError';
import {
    Shed,
    CreateShedPayload,
    UpdateShedPayload,
    SHED_TYPES,
    FLOOR_TYPES,
    SHED_STATUSES,
} from '@/types/shed.types';
import {
    buildShedSchema,
    normalizeShedToFormValues,
    buildShedPayload,
    ShedFormValues,
} from '@/validations/shed.validator';
import { ShedService } from '@/services/warehouse/shed.service';
import { WarehouseService } from '@/services/warehouse/warehouse.service';

interface ShedFormProps {
    mode: 'create' | 'update';
    shed?: Shed | null;
}

const ShedForm = ({ mode, shed }: ShedFormProps) => {
    const router = useRouter();
    const [warehouses, setWarehouses] = useState<{ label: string; value: number }[]>([]);
    const [loading, setLoading] = useState(false);
    const [isEditMode, setIsEditMode] = useState(mode === 'create');

    const validationSchema = useMemo(() => buildShedSchema(), []);
    const initialValues = useMemo(() => normalizeShedToFormValues(shed), [shed]);

    const fetchWarehouses = useCallback(async () => {
        try {
            const res = await WarehouseService.fetchList({ limit: 1000 }); // Fetch all
            setWarehouses(
                res.data.map((w: any) => ({
                    label: w.warehouseName,
                    value: w.id,
                })),
            );
        } catch (error) {
            if (!isCanceledError(error)) {
                toasts.error('Failed to fetch warehouses');
            }
        }
    }, []);

    useEffect(() => {
        fetchWarehouses();
    }, [fetchWarehouses]);

    const formik = useFormik<ShedFormValues>({
        initialValues,
        validationSchema,
        enableReinitialize: true,
        onSubmit: async (values, helpers) => {
            setLoading(true);
            try {
                const payload = buildShedPayload(values);
                if (mode === 'create') {
                    await ShedService.create(payload as CreateShedPayload);
                    toasts.success('Shed created successfully');
                } else {
                    if (!shed?.id) throw new Error('Shed ID missing for update');
                    await ShedService.update(shed.id, payload as UpdateShedPayload);
                    toasts.success('Shed updated successfully');
                }
                router.push('/admin/warehouse/sheds');
            } catch (error) {
                handleApiError(error, toasts);
            } finally {
                setLoading(false);
                helpers.setSubmitting(false);
            }
        },
    });

    useEffect(() => {
        if (mode === 'create' && formik.values.shedName && formik.values.shedType) {
            const nameInitials = formik.values.shedName
                .split(' ')
                .map(n => n[0])
                .join('')
                .toUpperCase();
            const typeInitials = formik.values.shedType
                .split(' ')
                .map(n => n[0])
                .join('')
                .toUpperCase();
            const code = `${nameInitials}-${typeInitials}`;
            formik.setFieldValue('shedCode', code);
        }
    }, [formik.values.shedName, formik.values.shedType, mode]);

    return (
        <Card className="w-full">
            <div className="mb-6">
                <Typography.Title level={3}>
                    {mode === 'create' ? 'Create New Shed' : 'Update Shed'}
                </Typography.Title>
            </div>

            <FormikProvider value={formik}>
                <Form className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <SelectInput
                            name="warehouseId"
                            label="Warehouse"
                            options={warehouses as any}
                            required
                            loading={warehouses.length === 0}
                            disabled={!isEditMode || warehouses.length === 0}
                        />
                        <TextInput name="shedName" label="Shed Name" required disabled={!isEditMode} />
                        <SelectInput name="shedType" label="Shed Type" options={SHED_TYPES} disabled={!isEditMode} />
                        <TextInput name="shedCode" label="Shed Code" disabled />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <TextInput name="length" label="Length (m)" type="number" disabled={!isEditMode} />
                        <TextInput name="width" label="Width (m)" type="number" disabled={!isEditMode} />
                        <TextInput name="height" label="Height (m)" type="number" disabled={!isEditMode} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <TextInput
                            name="totalCapacity"
                            label="Total Capacity (Tons/Units)"
                            type="number"
                            disabled={!isEditMode}
                        />
                        <SelectInput name="floorType" label="Floor Type" options={FLOOR_TYPES} disabled={!isEditMode} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="flex items-center justify-between rounded-lg border border-app-default p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                                    <Fan size={20} />
                                </div>
                                <div>
                                    <h4 className="text-sm font-medium">Ventilation Available</h4>
                                    <p className="text-xs text-app-muted dark:text-gray-400">
                                        Enable if ventilation system is present
                                    </p>
                                </div>
                            </div>
                            <Switch
                                checked={formik.values.ventilationAvailable}
                                onChange={checked => formik.setFieldValue('ventilationAvailable', checked)}
                                disabled={!isEditMode}
                            />
                        </div>

                        <div className="flex items-center justify-between rounded-lg border border-app-default p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400">
                                    <Flame size={20} />
                                </div>
                                <div>
                                    <h4 className="text-sm font-medium">Fire Safety Available</h4>
                                    <p className="text-xs text-app-muted dark:text-gray-400">
                                        Enable if fire safety measures are in place
                                    </p>
                                </div>
                            </div>
                            <Switch
                                checked={formik.values.fireSafetyAvailable}
                                onChange={checked => formik.setFieldValue('fireSafetyAvailable', checked)}
                                disabled={!isEditMode}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <SelectInput name="status" label="Status" options={SHED_STATUSES} disabled={!isEditMode} />
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        <TextAreaInput name="remarks" label="Remarks" rows={4} disabled={!isEditMode} />
                    </div>

                    <div className="flex justify-end gap-3">
                        <Button onClick={() => router.back()}>Cancel</Button>
                        {!isEditMode && mode === 'update' && (
                            <Button type="primary" onClick={() => setIsEditMode(true)}>
                                Edit
                            </Button>
                        )}
                        {isEditMode && (
                            <Button type="primary" htmlType="submit" loading={loading}>
                                {mode === 'create' ? 'Create' : 'Update'}
                            </Button>
                        )}
                    </div>
                </Form>
            </FormikProvider>
        </Card>
    );
};

export default ShedForm;
