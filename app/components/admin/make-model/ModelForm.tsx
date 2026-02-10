'use client';
import { Button, Form, Input, InputNumber, Drawer, Select } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { MakeModelService, CreateModelPayload, Brand } from '@/services/make-model/make-model.service';
import { toasts } from '@/hooks/useToast';
import { handleApiError } from '@/lib/http/handleApiError';

interface ModelFormProps {
    open: boolean;
    onCancel: () => void;
    onSuccess: () => void;
}

const ModelForm = ({ open, onCancel, onSuccess }: ModelFormProps) => {
    const [form] = useForm();
    const [loading, setLoading] = useState(false);
    const [brands, setBrands] = useState<Brand[]>([]);
    const [brandsLoading, setBrandsLoading] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        if (open) {
            fetchBrands(controller.signal);
        }
        return () => {
            controller.abort();
        };
    }, [open]);

    const fetchBrands = async (signal?: AbortSignal) => {
        setBrandsLoading(true);
        try {
            const data = await MakeModelService.fetchBrands(signal);
            setBrands(data);
        } catch (error: any) {
            if (error.name !== 'CanceledError') {
                handleApiError(error, toasts);
            }
        } finally {
            setBrandsLoading(false);
        }
    };

    const handleSubmit = async (values: any) => {
        setLoading(true);
        try {
            const payload: CreateModelPayload = {
                name: values.name,
                brand_id: values.brand_id,
                year: values.year
            }
            await MakeModelService.createModel(payload);
            toasts.success('Model created successfully');
            form.resetFields();
            onSuccess();
        } catch (error) {
            handleApiError(error, toasts);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Drawer
            title="Add New Model"
            open={open}
            onClose={onCancel}
            size="default"
            destroyOnHidden={true}
            footer={
                <div className="flex justify-end gap-2">
                    <Button onClick={onCancel}>Cancel</Button>
                    <Button type="primary" onClick={form.submit} loading={loading}>
                        Create Model
                    </Button>
                </div>
            }
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                className="flex flex-col gap-4"
            >
                <div className="rounded-lg border border-app-default bg-app-subtle p-4 space-y-4">
                    <p className="text-sm text-app-muted">
                        Link a new model to an existing brand.
                    </p>

                    <Form.Item
                        name="brand_id"
                        label="Select Brand"
                        rules={[{ required: true, message: 'Please select a brand' }]}
                        className="mb-0"
                    >
                        <Select
                            placeholder="Select a brand"
                            loading={brandsLoading}
                            options={brands.map((brand) => ({ label: brand.name, value: brand.id }))}
                            showSearch
                            size="large"
                            filterOption={(input, option) =>
                                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                            }
                        />
                    </Form.Item>

                    <Form.Item
                        name="name"
                        label="Model Name"
                        rules={[{ required: true, message: 'Please enter model name' }]}
                        className="mb-0"
                    >
                        <Input placeholder="e.g. Signa 2823.K, Blazo X 28" size="large" />
                    </Form.Item>

                    <Form.Item
                        name="year"
                        label="Model Year"
                        rules={[{ required: true, message: 'Please enter model year' }]}
                        className="mb-0"
                    >
                        <InputNumber
                            placeholder="YYYY"
                            style={{ width: '100%' }}
                            min={1900}
                            size="large"
                            max={new Date().getFullYear() + 1}
                        />
                    </Form.Item>
                </div>
            </Form>
        </Drawer>
    );
};

export default ModelForm;
