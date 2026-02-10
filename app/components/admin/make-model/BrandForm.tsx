'use client';
import { Button, Form, Input, Drawer } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useState } from 'react';
import { MakeModelService, CreateBrandPayload } from '@/services/make-model/make-model.service';
import { toasts } from '@/hooks/useToast';
import { handleApiError } from '@/lib/http/handleApiError';

interface BrandFormProps {
    open: boolean;
    onCancel: () => void;
    onSuccess: () => void;
}

const BrandForm = ({ open, onCancel, onSuccess }: BrandFormProps) => {
    const [form] = useForm();
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (values: CreateBrandPayload) => {
        setLoading(true);
        try {
            await MakeModelService.createBrand(values);
            toasts.success('Brand created successfully');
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
            title="Add New Brand"
            open={open}
            onClose={onCancel}
            size="default"
            destroyOnHidden={true}
            footer={
                <div className="flex justify-end gap-2">
                    <Button onClick={onCancel}>Cancel</Button>
                    <Button type="primary" onClick={form.submit} loading={loading}>
                        Create Brand
                    </Button>
                </div>
            }
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                initialValues={{ name: '' }}
                className="flex flex-col gap-4"
            >
                <div className="rounded-lg border border-app-default bg-app-subtle p-4">
                    <p className="text-sm text-app-muted mb-4">
                        create a new brand (Make) to categorize vehicles.
                    </p>
                    <Form.Item
                        name="name"
                        label="Brand Name"
                        rules={[{ required: true, message: 'Please enter brand name' }]}
                        className="mb-0"
                    >
                        <Input placeholder="e.g. Tata, Mahindra, Ashok Leyland" size="large" />
                    </Form.Item>
                </div>
            </Form>
        </Drawer>
    );
};

export default BrandForm;
