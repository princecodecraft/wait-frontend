'use client';
import React from 'react';
import { Tabs, Card, Typography, message, Form } from 'antd';
import { LogIn, Scale, LogOut, AlertCircle } from 'lucide-react';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { ConfigForm } from '@/components/inventory/ConfigForm';
import { inventoryLogsConfig } from '@/components/inventory/inventoryLogsConfig';

const { Title } = Typography;

const VehicleEntryExitPage = () => {
    const [activeTab, setActiveTab] = React.useState('1');
    const [visitData, setVisitData] = React.useState<any>(null);
    const [gateInForm] = Form.useForm();
    const [weighbridgeForm] = Form.useForm();
    const [gateOutForm] = Form.useForm();

    const handleGateInFinish = (values: any) => {
        const generatedVisitId = `V-${Math.floor(1000 + Math.random() * 9000)}`;
        setVisitData({
            visitId: generatedVisitId,
            vehicleNumber: values.vehicleNumber,
        });
        weighbridgeForm.setFieldsValue({ visitId: generatedVisitId });
        gateOutForm.setFieldsValue({ visitId: generatedVisitId, vehNo: values.vehicleNumber });
        message.success(`Entry Saved! Visit ID: ${generatedVisitId}`);
        setActiveTab('2');
    };

    const items = [
        {
            key: '1',
            label: (
                <span className="flex items-center gap-2">
                    <LogIn className="w-4 h-4" /> Gate In
                </span>
            ),
            children: (
                <Card className="shadow-none border-gray-100 dark:bg-gray-900 dark:border-gray-800">
                    <Title level={4} className="mb-4 dark:text-gray-100">Vehicle Entry (Gate In)</Title>
                    <ConfigForm
                        form={gateInForm}
                        config={inventoryLogsConfig.gateIn}
                        onFinish={handleGateInFinish}
                        submitButtonText="Save Entry (PROVISIONAL)"
                        submitButtonProps={{ className: 'bg-brand-500 px-10 rounded-lg h-12' }}
                        extra={<span className="text-gray-400 text-xs italic">✳️ Visit ID will be generated automatically</span>}
                        initialValues={{ entryTime: new Date().toLocaleString(), gateId: 'GT-01', operatorId: 'OP-44' }}
                    />
                </Card>
            ),
        },
        {
            key: '2',
            label: (
                <span className="flex items-center gap-2">
                    <Scale className="w-4 h-4" /> Weighbridge
                </span>
            ),
            children: (
                <Card className="shadow-none border-gray-100 dark:bg-gray-900 dark:border-gray-800">
                    <Title level={4} className="mb-4 dark:text-gray-100">Weight & Verification</Title>
                    <ConfigForm
                        form={weighbridgeForm}
                        config={inventoryLogsConfig.weighbridge}
                        onFinish={() => { message.success('Weight data saved'); setActiveTab('3'); }}
                        submitButtonText="Save Weight Data"
                        submitButtonProps={{ className: 'bg-brand-500 px-10 rounded-lg h-12' }}
                    />
                </Card>
            ),
        },
        {
            key: '3',
            label: (
                <span className="flex items-center gap-2">
                    <LogOut className="w-4 h-4" /> Gate Out
                </span>
            ),
            children: (
                <Card className="shadow-none border-gray-100 dark:bg-gray-900 dark:border-gray-800">
                    <Title level={4} className="mb-4 dark:text-gray-100">Final Confirmation (Gate Out)</Title>
                    <div className="p-4 bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-800 rounded-lg flex gap-3 mb-6">
                        <AlertCircle className="w-5 h-5 text-orange-500 mt-1" />
                        <div className="text-sm text-orange-700 dark:text-orange-300">
                            <strong>Warning:</strong> Confirming exit will close the visit cycle for this vehicle.
                        </div>
                    </div>
                    <ConfigForm
                        form={gateOutForm}
                        config={inventoryLogsConfig.gateOut}
                        onFinish={() => message.success('Vehicle Exit Finalized!')}
                        submitButtonText="Confirm Exit (CONFIRMED)"
                        submitButtonProps={{ danger: true, className: 'px-10 rounded-lg h-12 font-semibold' }}
                        initialValues={{ exitTime: new Date().toLocaleString() }}
                    />
                </Card>
            ),
        },
    ];

    return (
        <div className="min-h-screen bg-gray-50/50">
            <PageBreadCrumb
                pageTitle="Vehicle Entry / Exit"
                breadcrumbs={[
                    { label: 'Inventory Logs', href: '/admin/inventory-logs' },
                    { label: 'Entry / Exit', href: '#' },
                    { label: 'Vehicle', href: '/admin/inventory-logs/entry-exit/vehicle' },
                ]}
            />
            <div className="max-w-6xl mx-auto p-4 lg:p-6">
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-gray-800">
                    <Tabs activeKey={activeTab} onChange={setActiveTab} items={items} className="custom-tabs" />
                </div>
            </div>
        </div>
    );
};

export default VehicleEntryExitPage;
