'use client';
import React from 'react';
import { Card, Row, Col, Typography, Table, Tag, Button, Statistic } from 'antd';
import {
  Truck,
  Scale,
  BaggageClaim,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import Link from 'next/link';

const { Title, Text } = Typography;

const InventoryLogsSummaryPage = () => {
  const stats = [
    {
      title: 'Total Visits Today',
      value: 24,
      icon: <Truck className="w-6 h-6 text-blue-500" />,
      color: 'bg-blue-50',
    },
    {
      title: 'Pending Weighment',
      value: 5,
      icon: <Scale className="w-6 h-6 text-orange-500" />,
      color: 'bg-orange-50',
    },
    {
      title: 'Recent Loading/Unloading',
      value: 3,
      icon: <BaggageClaim className="w-6 h-6 text-green-500" />,
      color: 'bg-green-50',
    },
  ];

  const dataSource = [
    {
      key: '1',
      visitId: 'V-4491',
      vehNo: 'WB 23 A 1234',
      type: 'Inbound',
      status: 'Pending Weighment',
      time: '10:30 AM',
    },
    {
      key: '2',
      visitId: 'V-4492',
      vehNo: 'BR 01 B 5678',
      type: 'Outbound',
      status: 'Loading',
      time: '11:15 AM',
    },
    {
      key: '3',
      visitId: 'V-4489',
      vehNo: 'JH 05 C 9012',
      type: 'Transfer',
      status: 'Completed',
      time: '09:45 AM',
    },
  ];

  const columns = [
    {
      title: 'Visit ID',
      dataIndex: 'visitId',
      key: 'visitId',
      render: (text: string) => <Text className="font-medium text-brand-600">{text}</Text>,
    },
    { title: 'Vehicle Number', dataIndex: 'vehNo', key: 'vehNo' },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color={type === 'Inbound' ? 'blue' : type === 'Outbound' ? 'orange' : 'purple'}>
          {type}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        let color = 'default';
        if (status === 'Completed') color = 'success';
        if (status === 'Pending Weighment') color = 'warning';
        if (status === 'Loading') color = 'processing';
        return <Tag color={color}>{status}</Tag>;
      },
    },
    { title: 'Entry Time', dataIndex: 'time', key: 'time' },
    {
      title: 'Action',
      key: 'action',
      render: () => <Button type="text" icon={<ArrowRight className="w-4 h-4" />} />,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50">
      <PageBreadCrumb
        pageTitle="Inventory Logs Summary"
        breadcrumbs={[{ label: 'Inventory Logs', href: '#' }]}
      />
      <div className="max-w-6xl mx-auto p-4 lg:p-6">
        {/* Stats Section */}
        <Row gutter={20} className="mb-8">
          {stats.map((stat, idx) => (
            <Col xs={24} sm={8} key={idx}>
              <Card className="shadow-sm border-none rounded-2xl overflow-hidden hover:shadow-md transition-shadow">
                <div className="flex items-center gap-4">
                  <div className={`p-4 rounded-xl ${stat.color}`}>{stat.icon}</div>
                  <Statistic
                    title={<Text className="text-gray-500 font-medium">{stat.title}</Text>}
                    value={stat.value}
                    valueStyle={{ fontWeight: 800, fontSize: '1.75rem' }}
                  />
                </div>
              </Card>
            </Col>
          ))}
        </Row>

        {/* Shortcuts Section */}
        <Title level={4} className="mb-4 dark:text-gray-100 flex items-center gap-2">
          <Clock className="w-5 h-5 text-brand-500" /> Recent Activity
        </Title>
        <Row gutter={20} className="mb-8">
          <Col xs={24} lg={16}>
            <Card title="Quick Actions" className="shadow-sm border-none rounded-2xl mb-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <Link href="/admin/inventory-logs/entry-exit/vehicle/form">
                  <Button
                    block
                    className="h-20 flex flex-col items-center justify-center gap-2 rounded-xl bg-blue-50 border-blue-100 text-blue-600 hover:bg-blue-100"
                  >
                    <Truck className="w-6 h-6" /> Entry / Exit
                  </Button>
                </Link>
                <Link href="/admin/inventory-logs/loading-unloading/form">
                  <Button
                    block
                    className="h-20 flex flex-col items-center justify-center gap-2 rounded-xl bg-green-50 border-green-100 text-green-600 hover:bg-green-100"
                  >
                    <BaggageClaim className="w-6 h-6" /> Loading / Unloading
                  </Button>
                </Link>
              </div>
            </Card>
            <Card title="Recent Transactions" className="shadow-sm border-none rounded-2xl">
              <Table dataSource={dataSource} columns={columns} pagination={false} size="middle" />
              <div className="text-center mt-4">
                <Button type="link">View All Transactions</Button>
              </div>
            </Card>
          </Col>
          <Col xs={24} lg={8}>
            <Card
              title="Alerts & Notifications"
              className="shadow-sm border-none rounded-2xl h-full"
            >
              <div className="space-y-4">
                <div className="p-3 bg-red-50 border border-red-100 rounded-lg flex gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 mt-1" />
                  <div>
                    <Text strong className="text-red-700 block text-sm">
                      Weight Mismatch
                    </Text>
                    <Text className="text-red-600 text-xs">Visit V-4485 show 2% deviation</Text>
                  </div>
                </div>
                <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg flex gap-3">
                  <CheckCircle2 className="w-5 h-5 text-blue-500 mt-1" />
                  <div>
                    <Text strong className="text-blue-700 block text-sm">
                      Gate Pass Generated
                    </Text>
                    <Text className="text-blue-600 text-xs">V-4489 pass sent to supervisor</Text>
                  </div>
                </div>
              </div>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default InventoryLogsSummaryPage;
