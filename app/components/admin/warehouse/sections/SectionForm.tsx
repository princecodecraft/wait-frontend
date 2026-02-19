'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, Typography, Switch } from 'antd';
import { Thermometer } from 'lucide-react';
import { useFormik, FormikProvider, Form } from 'formik';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import TextAreaInput from '@/components/common/form/TextAreaInput';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';
import { handleApiError } from '@/lib/http/handleApiError';
import {
    Section,
    CreateSectionPayload,
    UpdateSectionPayload,
    SECTION_TYPES,
    SECTION_STATUSES,
} from '@/types/section.types';
import {
    buildSectionSchema,
    normalizeSectionToFormValues,
    buildSectionPayload,
    SectionFormValues,
} from '@/validations/section.validator';
import { SectionService } from '@/services/warehouse/section.service';
import { WarehouseService } from '@/services/warehouse/warehouse.service';
import { ShedService } from '@/services/warehouse/shed.service';

interface SectionFormProps {
    mode: 'create' | 'update';
    section?: Section | null;
}

const SectionForm = ({ mode, section }: SectionFormProps) => {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [warehouses, setWarehouses] = useState<{ label: string; value: number }[]>([]);
    const [sheds, setSheds] = useState<{ label: string; value: number }[]>([]);
    const [isEditMode, setIsEditMode] = useState(mode === 'create');

    const validationSchema = useMemo(() => buildSectionSchema(), []);
    const initialValues = useMemo(() => normalizeSectionToFormValues(section), [section]);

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

    const fetchSheds = useCallback(async (warehouseId?: number) => {
        try {
            const res = await ShedService.fetchList({ limit: 1000, warehouseId }); // Fetch all, filter by warehouse if provided
            setSheds(
                res.data.map((s: any) => ({
                    label: s.shedName,
                    value: s.id,
                })),
            );
        } catch (error) {
            if (!isCanceledError(error)) {
                toasts.error('Failed to fetch sheds');
            }
        }
    }, []);

    useEffect(() => {
        fetchWarehouses();
        if (initialValues.warehouseId) {
            fetchSheds(initialValues.warehouseId);
        } else {
            fetchSheds();
        }
    }, [fetchWarehouses, fetchSheds, initialValues.warehouseId]);

    const formik = useFormik<SectionFormValues>({
        initialValues,
        validationSchema,
        enableReinitialize: true,
        onSubmit: async (values, helpers) => {
            setLoading(true);
            try {
                const payload = buildSectionPayload(values);
                if (mode === 'create') {
                    await SectionService.create(payload as CreateSectionPayload);
                    toasts.success('Section created successfully');
                } else {
                    if (!section?.id) throw new Error('Section ID missing for update');
                    await SectionService.update(section.id, payload as UpdateSectionPayload);
                    toasts.success('Section updated successfully');
                }
                router.push('/admin/warehouse/sections');
            } catch (error) {
                handleApiError(error, toasts);
            } finally {
                setLoading(false);
                helpers.setSubmitting(false);
            }
        },
    });

    useEffect(() => {
        if (mode === 'create' && formik.values.sectionName && formik.values.sectionType) {
            const nameInitials = formik.values.sectionName
                .split(' ')
                .map(n => n[0])
                .join('')
                .toUpperCase();
            const typeInitials = formik.values.sectionType
                .split(' ')
                .map(n => n[0])
                .join('')
                .toUpperCase();
            const code = `${nameInitials}-${typeInitials}`;
            formik.setFieldValue('sectionCode', code);
        }
    }, [formik.values.sectionName, formik.values.sectionType, mode]);

    return (
        <Card className="w-full">
            <div className="mb-6">
                <Typography.Title level={3}>
                    {mode === 'create' ? 'Create New Section' : 'Update Section'}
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
                            onChange={value => {
                                formik.setFieldValue('warehouseId', value);
                                formik.setFieldValue('shedId', null); // Reset shed when warehouse changes
                                fetchSheds(Number(value));
                            }}
                            disabled={!isEditMode || warehouses.length === 0}
                        />
                        <SelectInput
                            name="shedId"
                            label="Shed"
                            options={sheds as any}
                            required
                            loading={sheds.length === 0}
                            disabled={!isEditMode || !formik.values.warehouseId}
                        />
                        <TextInput name="sectionName" label="Section Name" required disabled={!isEditMode} />
                        <SelectInput name="sectionType" label="Section Type" options={SECTION_TYPES} disabled={!isEditMode} />
                        <TextInput name="sectionCode" label="Section Code" disabled />
                        <TextInput name="capacity" label="Capacity" type="number" disabled={!isEditMode} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <TextInput name="rackCount" label="Rack Count" type="number" disabled={!isEditMode} />
                        <div className="flex items-center justify-between rounded-lg border border-app-default p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                                    <Thermometer size={20} />
                                </div>
                                <div>
                                    <h4 className="text-sm font-medium">Temperature Control</h4>
                                    <p className="text-xs text-app-muted dark:text-gray-400">
                                        Enable for temperature sensitive storage
                                    </p>
                                </div>
                            </div>
                            <Switch
                                checked={formik.values.temperatureControlled}
                                onChange={checked => formik.setFieldValue('temperatureControlled', checked)}
                                disabled={!isEditMode}
                            />
                        </div>
                        {formik.values.temperatureControlled && (
                            <>
                                <TextInput name="minTemperature" label="Min Temperature" type="number" disabled={!isEditMode} />
                                <TextInput name="maxTemperature" label="Max Temperature" type="number" disabled={!isEditMode} />
                            </>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <TextInput name="supervisorName" label="Supervisor Name" disabled={!isEditMode} />
                        <SelectInput name="status" label="Status" options={SECTION_STATUSES} disabled={!isEditMode} />
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        <TextAreaInput name="description" label="Description" rows={4} disabled={!isEditMode} />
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

export default SectionForm;
