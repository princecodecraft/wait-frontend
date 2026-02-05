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
  TrendingUp,
  Activity,
  Calendar,
} from 'lucide-react';
import Link from 'next/link';

const { Title, Text } = Typography;

const InventoryLogsSummaryPage = () => {
  const stats = [
    {
      title: 'Total Visits Today',
      value: 24,
      icon: <Truck className="w-8 h-8 text-white" />,
      gradient: 'from-blue-500 to-indigo-600',
      shadow: 'shadow-blue-200 dark:shadow-blue-900/20',
      trend: '+12% vs yesterday',
    },
    {
      title: 'Pending Weighment',
      value: 5,
      icon: <Scale className="w-8 h-8 text-white" />,
      gradient: 'from-orange-400 to-pink-500',
      shadow: 'shadow-orange-200 dark:shadow-orange-900/20',
      trend: '3 urgents',
    },
    {
      title: 'Loading / Unloading',
      value: 3,
      icon: <BaggageClaim className="w-8 h-8 text-white" />,
      gradient: 'from-emerald-400 to-teal-600',
      shadow: 'shadow-emerald-200 dark:shadow-emerald-900/20',
      trend: 'On schedule',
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
      render: (text: string) => (
        <span className="font-bold text-gray-700 dark:text-gray-200">{text}</span>
      ),
    },
    {
      title: 'Vehicle',
      dataIndex: 'vehNo',
      key: 'vehNo',
      render: (text: string) => (
        <span className="font-mono text-gray-600 dark:text-gray-400">{text}</span>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold
          ${
            type === 'Inbound'
              ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-300'
              : type === 'Outbound'
                ? 'bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-300'
                : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
          }`}
        >
          {type}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        let colorClass = 'bg-gray-100 text-gray-600';
        if (status === 'Completed')
          colorClass = 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400';
        if (status === 'Pending Weighment')
          colorClass = 'bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400';
        if (status === 'Loading')
          colorClass = 'bg-blue-50 text-blue-600 dark:bg-cyan-900/20 dark:text-cyan-400';

        return (
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                status === 'Completed'
                  ? 'bg-green-500'
                  : status === 'Pending Weighment'
                    ? 'bg-orange-500 animate-pulse'
                    : 'bg-blue-500 animate-pulse'
              }`}
            />
            <span className="font-medium text-gray-700 dark:text-gray-300">{status}</span>
          </div>
        );
      },
    },
    {
      title: 'Time',
      dataIndex: 'time',
      key: 'time',
      render: (text: string) => (
        <div className="flex items-center gap-2 text-gray-500">
          <Clock className="w-3.5 h-3.5" />
          <span>{text}</span>
        </div>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: () => (
        <Button
          type="text"
          className="hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
          icon={<ArrowRight className="w-4 h-4 text-gray-400" />}
        />
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-black/5 p-4 lg:p-6 space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Title
            level={2}
            className="!m-0 !font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400"
          >
            Inventory Overview
          </Title>
          <Text className="text-gray-500 dark:text-gray-400 text-base">
            Real-time monitoring and logistics management
          </Text>
        </div>
        <div className="flex items-center gap-3 bg-white dark:bg-gray-900 p-2 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
          <Calendar className="w-5 h-5 text-gray-400 ml-2" />
          <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </span>
          <Tag color="blue" className="mr-0 rounded-lg px-3">
            Today
          </Tag>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className={`
              relative overflow-hidden rounded-3xl p-6 
              bg-white dark:bg-gray-900 
              border border-white/50 dark:border-gray-800
              shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1
              group
            `}
          >
            <div
              className={`
              absolute -right-6 -top-6 w-32 h-32 rounded-full opacity-10 blur-3xl 
              bg-gradient-to-br ${stat.gradient}
            `}
            />

            <div className="flex justify-between items-start mb-4">
              <div
                className={`
                p-4 rounded-2xl bg-gradient-to-br ${stat.gradient} 
                shadow-lg ${stat.shadow}
                group-hover:scale-110 transition-transform duration-300
              `}
              >
                {stat.icon}
              </div>
              <div className="flex items-center gap-1 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 px-2 py-1 rounded-lg text-xs font-semibold">
                <TrendingUp className="w-3 h-3" />
                {stat.trend}
              </div>
            </div>

            <div className="relative z-10">
              <Text className="block text-gray-500 dark:text-gray-400 font-medium mb-1">
                {stat.title}
              </Text>
              <Title level={2} className="!m-0 !font-bold text-gray-800 dark:text-white">
                {stat.value}
              </Title>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Quick Actions & Recent Activity */}
        <div className="lg:col-span-2 space-y-8">
          {/* Quick Actions */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                <Activity className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <Title level={4} className="!m-0">
                Quick Operations
              </Title>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link href="/admin/inventory-logs/entry-exit/vehicle/form" className="group">
                <div
                  className="
                  h-32 rounded-3xl p-6
                  bg-gradient-to-br from-blue-500 to-blue-600
                  text-white shadow-lg shadow-blue-500/20
                  hover:shadow-blue-500/30 hover:scale-[1.02] transition-all duration-300
                  flex flex-col justify-between relative overflow-hidden
                "
                >
                  <div className="absolute right-0 top-0 opacity-10 transform translate-x-4 -translate-y-4">
                    <Truck size={120} />
                  </div>
                  <div className="bg-white/20 w-fit p-3 rounded-xl backdrop-blur-sm">
                    <Truck className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">New Entry / Exit</h3>
                    <p className="text-blue-100 text-sm opacity-90">Log vehicle movement</p>
                  </div>
                </div>
              </Link>

              <Link href="/admin/inventory-logs/loading-unloading/form" className="group">
                <div
                  className="
                  h-32 rounded-3xl p-6
                  bg-gradient-to-br from-emerald-500 to-teal-600
                  text-white shadow-lg shadow-emerald-500/20
                  hover:shadow-emerald-500/30 hover:scale-[1.02] transition-all duration-300
                  flex flex-col justify-between relative overflow-hidden
                "
                >
                  <div className="absolute right-0 top-0 opacity-10 transform translate-x-4 -translate-y-4">
                    <BaggageClaim size={120} />
                  </div>
                  <div className="bg-white/20 w-fit p-3 rounded-xl backdrop-blur-sm">
                    <BaggageClaim className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">Loading / Unloading</h3>
                    <p className="text-emerald-100 text-sm opacity-90">Record operations</p>
                  </div>
                </div>
              </Link>
            </div>
          </section>

          {/* Recent Transactions */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                  <Clock className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                </div>
                <Title level={4} className="!m-0">
                  Recent Activity
                </Title>
              </div>
              <Button type="link" className="text-gray-500 hover:text-gray-800">
                View All
              </Button>
            </div>

            <Card
              className="
              shadow-sm border-none rounded-3xl overflow-hidden 
              bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl
            "
              styles={{ body: { padding: 0 } }}
            >
              <Table
                dataSource={dataSource}
                columns={columns}
                pagination={false}
                size="middle"
                rowClassName="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors cursor-pointer"
              />
            </Card>
          </section>
        </div>

        {/* Right Column: Notifications */}
        <div className="lg:col-span-1">
          <section className="h-full">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <Title level={4} className="!m-0">
                Live Alerts
              </Title>
            </div>

            <Card
              className="
              border-none shadow-sm rounded-3xl h-full
              bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl
            "
            >
              <div className="space-y-4">
                <div
                  className="
                  p-4 rounded-2xl bg-gradient-to-r from-red-50 to-white dark:from-red-900/20 dark:to-gray-900 
                  border border-red-100 dark:border-red-900/30
                  hover:shadow-md transition-all cursor-pointer
                "
                >
                  <div className="flex gap-3">
                    <div className="mt-1">
                      <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
                    </div>
                    <div>
                      <Text strong className="block text-gray-800 dark:text-gray-200">
                        Weight Mismatch
                      </Text>
                      <Text className="text-gray-500 text-xs block mb-2">
                        Visit V-4485 • 2 mins ago
                      </Text>
                      <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded-lg inline-block font-medium">
                        2% Deviation detected
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  className="
                  p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-900 
                  border border-blue-100 dark:border-blue-900/30
                  hover:shadow-md transition-all cursor-pointer
                "
                >
                  <div className="flex gap-3">
                    <div className="mt-1">
                      <CheckCircle2 className="w-4 h-4 text-blue-500" />
                    </div>
                    <div>
                      <Text strong className="block text-gray-800 dark:text-gray-200">
                        Gate Pass Generated
                      </Text>
                      <Text className="text-gray-500 text-xs block">V-4489 • 15 mins ago</Text>
                      <Text className="text-gray-600 dark:text-gray-400 text-sm mt-1 block">
                        Pass sent to supervisor for approval
                      </Text>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </section>
        </div>
      </div>
    </div>
  );
};

export default InventoryLogsSummaryPage;
