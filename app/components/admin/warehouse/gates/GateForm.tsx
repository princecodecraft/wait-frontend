'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, Card, Typography } from 'antd';
import { useFormik, FormikProvider, Form } from 'formik';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';
import { handleApiError } from '@/lib/http/handleApiError';
import { Gate, CreateGatePayload, UpdateGatePayload } from '@/types/gate.types';
import {
    buildGateSchema,
    normalizeGateToFormValues,
    buildGatePayload,
    GateFormValues,
} from '@/validations/gate.validator';
import { GateService } from '@/services/warehouse/gate.service';
import { WarehouseService } from '@/services/warehouse/warehouse.service';
import { ShedService } from '@/services/warehouse/shed.service';
import { ChamberService } from '@/services/warehouse/chamber.service';

interface GateFormProps {
    mode: 'create' | 'update';
    gate?: Gate | null;
}

const GateForm = ({ mode, gate }: GateFormProps) => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [warehouses, setWarehouses] = useState<{ label: string; value: number }[]>([]);
    const [sheds, setSheds] = useState<{ label: string; value: number }[]>([]);
    const [chambers, setChambers] = useState<{ label: string; value: number }[]>([]);
    const [loading, setLoading] = useState(false);
    const [isEditMode, setIsEditMode] = useState(mode === 'create');

    const validationSchema = useMemo(() => buildGateSchema(), []);
    const initialValues = useMemo(() => normalizeGateToFormValues(gate), [gate]);

    const fetchWarehouses = useCallback(async () => {
        try {
            const res = await WarehouseService.fetchList({ limit: 1000 });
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

    const fetchSheds = useCallback(async (warehouseId: number) => {
        try {
            const res = await ShedService.fetchList({ warehouseId, limit: 1000 });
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

    const fetchChambers = useCallback(async (shedId: number) => {
        try {
            const res = await ChamberService.fetchList({ shedId, limit: 1000 });
            setChambers(
                res.data.map((c: any) => ({
                    label: c.chamberName,
                    value: c.id,
                })),
            );
        } catch (error) {
            if (!isCanceledError(error)) {
                toasts.error('Failed to fetch chambers');
            }
        }
    }, []);

    useEffect(() => {
        fetchWarehouses();
    }, [fetchWarehouses]);

    const formik = useFormik<GateFormValues>({
        initialValues,
        validationSchema,
        enableReinitialize: true,
        onSubmit: async (values, helpers) => {
            setLoading(true);
            try {
                const payload = buildGatePayload(values);
                if (mode === 'create') {
                    await GateService.create(payload as CreateGatePayload);
                    toasts.success('Gate created successfully');
                } else {
                    if (!gate?.id) throw new Error('Gate ID missing for update');
                    await GateService.update(gate.id, payload as UpdateGatePayload);
                    toasts.success('Gate updated successfully');
                }
                router.push('/admin/warehouse/gates');
            } catch (error) {
                handleApiError(error, toasts);
            } finally {
                setLoading(false);
                helpers.setSubmitting(false);
            }
        },
    });

    useEffect(() => {
        if (formik.values.warehouseId) {
            fetchSheds(Number(formik.values.warehouseId));
        } else {
            setSheds([]);
            setChambers([]);
        }
    }, [formik.values.warehouseId, fetchSheds]);

    useEffect(() => {
        if (formik.values.shedId) {
            fetchChambers(Number(formik.values.shedId));
        } else {
            setChambers([]);
        }
    }, [formik.values.shedId, fetchChambers]);

    return (
        <Card className="w-full">
            <div className="mb-6">
                <Typography.Title level={3}>
                    {mode === 'create' ? 'Create New Gate' : 'Update Gate'}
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
                            onChange={val => {
                                formik.setFieldValue('warehouseId', val);
                                formik.setFieldValue('shedId', null);
                                formik.setFieldValue('chamberId', null);
                            }}
                        />
                        <SelectInput
                            name="shedId"
                            label="Shed"
                            options={sheds as any}
                            required
                            loading={sheds.length === 0 && !!formik.values.warehouseId}
                            disabled={!isEditMode || !formik.values.warehouseId}
                            onChange={val => {
                                formik.setFieldValue('shedId', val);
                                formik.setFieldValue('chamberId', null);
                            }}
                        />
                        <SelectInput
                            name="chamberId"
                            label="Chamber"
                            options={chambers as any}
                            required
                            loading={chambers.length === 0 && !!formik.values.shedId}
                            disabled={!isEditMode || !formik.values.shedId}
                        />
                        <TextInput name="gateName" label="Gate Name" required disabled={!isEditMode} />
                        <TextInput name="gateCode" label="Gate Code" disabled={!isEditMode} />
                    </div>

                    <div className="flex justify-end gap-3">
                        <Button onClick={() => router.back()}>Cancel</Button>
                        {!isEditMode && mode === 'update' && (
                            <Button type="primary" onClick={() => setIsEditMode(true)}>Edit</Button>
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

export default GateForm;
