'use client';
import React, { useMemo, useSyncExternalStore } from 'react';
import { Card, Typography, Table, Tag, Button } from 'antd';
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
const subscribe = () => () => {};

const InventoryLogsSummaryPage = () => {
  const isClient = useSyncExternalStore(subscribe, () => true, () => false);
  const todayLabel = useMemo(() => {
    if (!isClient) return '';
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date());
  }, [isClient]);

  const stats = useMemo(
    () => [
      {
        title: 'Total Visits Today',
        value: 24,
        icon: <Truck className="h-8 w-8 text-white" />,
        gradient: 'from-blue-500 to-indigo-600',
        shadow: 'shadow-blue-200 dark:shadow-blue-900/20',
        trend: '+12% vs yesterday',
      },
      {
        title: 'Pending Weighment',
        value: 5,
        icon: <Scale className="h-8 w-8 text-white" />,
        gradient: 'from-orange-400 to-pink-500',
        shadow: 'shadow-orange-200 dark:shadow-orange-900/20',
        trend: '3 urgents',
      },
      {
        title: 'Loading / Unloading',
        value: 3,
        icon: <BaggageClaim className="h-8 w-8 text-white" />,
        gradient: 'from-app-primary to-app-secondary',
        shadow: 'shadow-theme-md',
        trend: 'On schedule',
      },
    ],
    [],
  );

  const dataSource = useMemo(
    () => [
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
    ],
    [],
  );

  const columns = useMemo(
    () => [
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
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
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
          if (status === 'Completed') {
            colorClass = 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400';
          }
          if (status === 'Pending Weighment') {
            colorClass =
              'bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400';
          }
          if (status === 'Loading') {
            colorClass = 'bg-blue-50 text-blue-600 dark:bg-cyan-900/20 dark:text-cyan-400';
          }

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
            <Clock className="h-3.5 w-3.5" />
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
            className="rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
            icon={<ArrowRight className="h-4 w-4 text-gray-400" />}
          />
        ),
      },
    ],
    [],
  );

  return (
    <div className="min-h-screen space-y-6 bg-gray-50/50 p-4 lg:p-6 dark:bg-black/5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <Title
            level={2}
            className="!m-0 bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text !font-bold text-transparent dark:from-white dark:to-gray-400"
          >
            Inventory Overview
          </Title>
          <Text className="text-base text-gray-500 dark:text-gray-400">
            Real-time monitoring and logistics management
          </Text>
        </div>
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-100 bg-white p-2 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <Calendar className="ml-2 h-5 w-5 text-gray-400" />
          <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
            {todayLabel || 'Loading date...'}
          </span>
          <Tag color="blue" className="mr-0 rounded-lg px-3">
            Today
          </Tag>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-6">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className="group relative overflow-hidden rounded-3xl border border-white/50 bg-white p-5 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900 md:p-6"
          >
            <div
              className={`absolute -right-6 -top-6 h-32 w-32 rounded-full bg-gradient-to-br opacity-10 blur-3xl ${stat.gradient}`}
            />

            <div className="mb-4 flex items-start justify-between">
              <div
                className={`rounded-2xl bg-gradient-to-br p-4 shadow-lg transition-transform duration-300 group-hover:scale-110 ${stat.gradient} ${stat.shadow}`}
              >
                {stat.icon}
              </div>
              <div className="flex items-center gap-1 rounded-lg bg-green-50 px-2 py-1 text-xs font-semibold text-green-600 dark:bg-green-900/20 dark:text-green-400">
                <TrendingUp className="h-3 w-3" />
                {stat.trend}
              </div>
            </div>

            <div className="relative z-10">
              <Text className="mb-1 block font-medium text-gray-500 dark:text-gray-400">{stat.title}</Text>
              <Title level={2} className="!m-0 !font-bold text-gray-800 dark:text-white">
                {stat.value}
              </Title>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
        <div className="space-y-6 lg:col-span-2 lg:space-y-8">
          <section>
            <div className="mb-4 flex items-center gap-2">
              <div className="rounded-lg bg-indigo-50 p-2 dark:bg-indigo-900/20">
                <Activity className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <Title level={4} className="!m-0">
                Quick Operations
              </Title>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Link href="/admin/inventory-logs/entry-exit/vehicle/form" className="group">
                <div className="relative flex h-32 flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-blue-500 to-blue-600 p-6 text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-blue-500/30">
                  <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 transform opacity-10">
                    <Truck size={120} />
                  </div>
                  <div className="w-fit rounded-xl bg-white/20 p-3 backdrop-blur-sm">
                    <Truck className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">New Entry / Exit</h3>
                    <p className="text-sm text-blue-100 opacity-90">Log vehicle movement</p>
                  </div>
                </div>
              </Link>

              <Link href="/admin/inventory-logs/loading-unloading/form" className="group">
                <div className="relative flex h-32 flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-app-primary to-app-secondary p-6 text-white shadow-theme-md transition-all duration-300 hover:scale-[1.02] hover:shadow-theme-lg">
                  <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 transform opacity-10">
                    <BaggageClaim size={120} />
                  </div>
                  <div className="w-fit rounded-xl bg-white/20 p-3 backdrop-blur-sm">
                    <BaggageClaim className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">Loading / Unloading</h3>
                    <p className="text-sm text-app-surface-elevated opacity-90">Record operations</p>
                  </div>
                </div>
              </Link>
            </div>
          </section>

          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-orange-50 p-2 dark:bg-orange-900/20">
                  <Clock className="h-5 w-5 text-orange-600 dark:text-orange-400" />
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
              className="overflow-hidden rounded-3xl border-none bg-white/80 shadow-sm backdrop-blur-xl dark:bg-gray-900/80"
              styles={{ body: { padding: 0 } }}
            >
              <Table
                dataSource={dataSource}
                columns={columns}
                pagination={false}
                size="middle"
                scroll={{ x: 900 }}
                rowClassName="cursor-pointer transition-colors hover:bg-gray-50/50 dark:hover:bg-white/5"
              />
            </Card>
          </section>
        </div>

        <div className="lg:col-span-1">
          <section className="h-full">
            <div className="mb-4 flex items-center gap-2">
              <div className="rounded-lg bg-red-50 p-2 dark:bg-red-900/20">
                <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <Title level={4} className="!m-0">
                Live Alerts
              </Title>
            </div>

            <Card className="h-full rounded-3xl border-none bg-white/80 shadow-sm backdrop-blur-xl dark:bg-gray-900/80">
              <div className="space-y-4">
                <div className="cursor-pointer rounded-2xl border border-red-100 bg-gradient-to-r from-red-50 to-white p-4 transition-all hover:shadow-md dark:border-red-900/30 dark:from-red-900/20 dark:to-gray-900">
                  <div className="flex gap-3">
                    <div className="mt-1">
                      <div className="h-2 w-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)] animate-pulse" />
                    </div>
                    <div>
                      <Text strong className="block text-gray-800 dark:text-gray-200">
                        Weight Mismatch
                      </Text>
                      <Text className="mb-2 block text-xs text-gray-500">Visit V-4485 • 2 mins ago</Text>
                      <div className="inline-block rounded-lg bg-red-50 px-2 py-1 text-sm font-medium text-red-600 dark:bg-red-900/20 dark:text-red-400">
                        2% Deviation detected
                      </div>
                    </div>
                  </div>
                </div>

                <div className="cursor-pointer rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-white p-4 transition-all hover:shadow-md dark:border-blue-900/30 dark:from-blue-900/20 dark:to-gray-900">
                  <div className="flex gap-3">
                    <div className="mt-1">
                      <CheckCircle2 className="h-4 w-4 text-blue-500" />
                    </div>
                    <div>
                      <Text strong className="block text-gray-800 dark:text-gray-200">
                        Gate Pass Generated
                      </Text>
                      <Text className="block text-xs text-gray-500">V-4489 • 15 mins ago</Text>
                      <Text className="mt-1 block text-sm text-gray-600 dark:text-gray-400">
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
