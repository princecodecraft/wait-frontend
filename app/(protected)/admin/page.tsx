'use client'; // keep everything client-side

import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { WarningOutlined, CloseOutlined, LinkOutlined } from '@ant-design/icons';
import { Formik, Form } from 'formik';
import SelectInput from '@/components/common/form/SelectInput';
import { useEffect, useRef } from 'react';
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Legend,
  Tooltip,
} from 'chart.js';
import { DatePicker } from 'antd';

export default function page() {
  // Register all components you are using
  Chart.register(BarController, BarElement, CategoryScale, LinearScale, Legend, Tooltip);
  // For Chart
  const chartRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = chartRef.current?.getContext('2d');
    if (!ctx) return;

    const chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Servers', 'Storage', 'NVR', 'ANPR', 'Bullet Camera', 'Dome Camera', 'PTZ'],
        datasets: [
          {
            label: 'No of devices',
            data: [8, 8, 8, 38, 62, 40, 42],
            backgroundColor: '#4ade80',
          },
          {
            label: 'Working',
            data: [8, 8, 8, 38, 25, 35, 33],
            backgroundColor: '#2563eb',
          },
        ],
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'top' }, tooltip: { enabled: true } },
        scales: {
          y: {
            type: 'linear',
            beginAtZero: true,
            max: 70,
            ticks: { stepSize: 10 },
          },
          x: { type: 'category' },
        },
      },
    });

    return () => {
      chart.destroy();
    };
  }, []);

  // For Alert
  const alertsData = [
    {
      location: 'Warehouse 1',
      type: 'Fire Alert',
      message: 'Camera 1 has observed fire in the premise.',
      dateTime: '22 June | 11:00 PM',
      accountablePerson: 'ABC Kumar',
      action: 'Raised',
      priority: 'high',
    },
    {
      location: 'Warehouse 2',
      type: 'Vehicle Entry',
      message: 'ANPR 1 has observed entry of vehicle No. abc123',
      dateTime: '22 June | 09:00 AM',
      accountablePerson: 'XYZ Kumar',
      action: 'Informed',
      priority: 'medium',
    },
    {
      location: 'Warehouse 4',
      type: 'Device Failure',
      message: 'No response from Camera No 1 since 2hr. Installed at Gate no 1',
      dateTime: '22 June | 11:00 PM',
      accountablePerson: 'ABC Kumar',
      action: 'Escalated',
      priority: 'normal',
    },
    {
      location: 'Warehouse 6',
      type: 'Human Entry',
      message: 'Gate camera has observed a human entry from the side gate.',
      dateTime: '22 June | 11:00 PM',
      accountablePerson: 'ABC Kumar',
      action: 'Escalated',
      priority: 'low',
    },
  ];

  // Color for Alert on basis of Priority
  const getPriorityBg = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-500';
      case 'medium':
        return 'bg-red-100';
      case 'low':
        return 'bg-yellow-100';
      default:
        return 'bg-white';
    }
  };

  // False camera data fro the last component
  const cameraData = [
    {
      id: 1,
      warehouse: 'Warehouse1',
      camera: 'Cam 1',
      image: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400&h=250&fit=crop',
    },
    {
      id: 2,
      warehouse: 'Warehouse4',
      camera: 'Cam 4',
      image: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=400&h=250&fit=crop',
    },
    {
      id: 3,
      warehouse: 'Warehouse4',
      camera: 'Cam 5',
      image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=250&fit=crop',
    },
    {
      id: 4,
      warehouse: 'Warehouse2',
      camera: 'Cam 1',
      image: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=400&h=250&fit=crop',
    },
    {
      id: 5,
      warehouse: 'Warehouse2',
      camera: 'Cam 1',
      image: 'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=400&h=250&fit=crop',
    },
    {
      id: 6,
      warehouse: 'Warehouse2',
      camera: 'Cam 6',
      image: 'https://images.unsplash.com/photo-1591768793355-74d04bb6608f?w=400&h=250&fit=crop',
    },
    {
      id: 7,
      warehouse: 'Warehouse2',
      camera: 'Cam 2',
      image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=250&fit=crop',
    },
    {
      id: 8,
      warehouse: 'Warehouse2',
      camera: 'Cam 4',
      image: 'https://images.unsplash.com/photo-1590736969955-71cc94901144?w=400&h=250&fit=crop',
    },
  ];

  return (
    <div className="w-full bg-gray-100 rounded-lg p-4">
      {/* Alert and Notifications */}
      <div className="bg-red-100 p-3 rounded-md flex items-center justify-between">
        <h2 className="text-sm">
          <WarningOutlined style={{ fontSize: '20px', color: '#FF0000' }} />{' '}
          <span className="font-bold">Warning 1 -</span> (Fire alert) - Camera 1 has observed fire
          in the premises. <span className="text-red-600">Immediate attention required!</span>
        </h2>
        <button>
          <CloseOutlined className="text-xl text-gray-500" />
        </button>
      </div>

      {/* Dashboard Starts */}
      <div>
        <div className="flex items-center justify-between my-2">
          <h4 className="my-4">Dashboard</h4>
          <Formik initialValues={{ name: '' }} onSubmit={values => console.log(values)}>
            <Form>
              <SelectInput
                name="warehouse"
                label=""
                options={[
                  { label: '1', value: true },
                  { label: '2', value: false },
                  { label: '3', value: false },
                  { label: '4', value: false },
                ]}
              />
            </Form>
          </Formik>
        </div>

        {/* Container -1 with chart */}
        <div className="grid w-full grid-cols-1 md:grid-cols-2 gap-4 my-2">
          {/* Left container */}
          <div className="border bg-white border-gray-300 rounded-md p-4">
            <h5 className="bg-[#D0DD8C] text-gray-800 text-center rounded-md py-2 font-bold">
              No. of Warehouses: 5
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
              <div className="border border-gray-300 rounded-md p-4">
                <h5 className="font-bold">Planned Capacity</h5>
                <div className="grid grid-cols-2 gap-4 my-4">
                  <div className="aspect-square flex items-center justify-center border border-gray-300 rounded-md font-bold bg-[#D0DD8C] text-gray-800">
                    6L (MT)
                  </div>
                  <div className="aspect-square flex items-center justify-center border border-gray-300 rounded-md font-bold bg-[#8FCBB6] text-gray-800">
                    1,20L Bags
                  </div>
                </div>
                <h5 className="font-bold">As per State ERP</h5>
                <div className="grid grid-cols-2 gap-4 my-4">
                  <div className="aspect-square flex items-center justify-center border border-gray-300 rounded-md font-bold bg-[#D0DD8C] text-gray-800">
                    6L (MT)
                  </div>
                  <div className="aspect-square flex items-center justify-center border border-gray-300 rounded-md font-bold bg-[#8FCBB6] text-gray-800">
                    1,20L Bags
                  </div>
                </div>
              </div>
              <div className="border border-gray-300 rounded-md p-4">
                <h5 className="font-bold">Current Status</h5>
                <div className="grid grid-cols-2 gap-4 my-4">
                  <div className="aspect-square flex items-center justify-center border border-gray-300 rounded-md font-bold bg-red-200 text-gray-800">
                    4.5L (MT)
                  </div>
                  <div className="aspect-square flex items-center justify-center border border-gray-300 rounded-md font-bold bg-red-800 text-white">
                    90K Bags
                  </div>
                </div>
                <h5 className="font-bold">As per State ERP</h5>
                <div className="grid grid-cols-2 gap-4 my-4">
                  <div className="aspect-square flex items-center justify-center border border-gray-300 rounded-md font-bold bg-[#D0DD8C] text-gray-800">
                    5L (MT)
                  </div>
                  <div className="aspect-square flex items-center justify-center border border-gray-300 rounded-md font-bold bg-[#8FCBB6] text-gray-800">
                    1L Bags
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Container with Chart */}
          <div className="border bg-white border-gray-300 rounded-md p-4">
            <h4 className="my-4">ICT Devices</h4>
            <canvas ref={chartRef} className="w-full" style={{ height: '80%' }} />
          </div>
        </div>

        {/* Container with Entry Exit and Operational Efficiency */}
        <div className="border bg-white border-gray-300 rounded-md">
          <div className="border-b border-gray-300 p-4">
            <h5 className="py-2 font-bold">Vehicle Entry Exit and Operational Efficiency</h5>
            <div className="my-2">
              <Formik
                initialValues={{ deviceName: '', purchaseDate: null }}
                onSubmit={values => console.log('Submitted:', values)}
              >
                <Form className="space-y-4 w-full">
                  <div>
                    <DatePicker
                      onChange={(date, dateString) => console.log('purchaseDate', date)}
                      placeholder="Today"
                      className="w-full rounded-lg"
                    />
                  </div>
                  <div className="flex flex-col md:flex-row gap-3 my-4">
                    {/* Vehicles */}
                    <div className="bg-blue-100 rounded-md px-6 py-4 flex flex-col min-w-[160px]">
                      <h4 className="text-sm font-semibold text-gray-700 mb-1 text-center w-full">
                        Vehicles
                      </h4>
                      <div className="flex justify-between text-sm">
                        <div className="flex flex-col items-start md:items-center">
                          <div className="flex items-center">
                            <span className="text-xl mr-1">↓</span>
                            <span className="font-semibold">Entry</span>
                          </div>
                          <span className="text-lg font-bold ml-6 md:ml-0">2</span>
                        </div>
                        <div className="flex flex-col items-start md:items-center">
                          <div className="flex items-center">
                            <span className="text-xl mr-1">↑</span>
                            <span className="font-semibold">Exit</span>
                          </div>
                          <span className="text-lg font-bold ml-6 md:ml-0">1</span>
                        </div>
                      </div>
                    </div>

                    {/* Grains */}
                    <div className="bg-yellow-100 rounded-md px-6 py-4 flex flex-col min-w-[240px]">
                      <h5 className="text-sm font-semibold text-gray-700 mb-1 text-center w-full">
                        Grains
                      </h5>
                      <div className="flex justify-between gap-2">
                        <div className="bg-orange-200 rounded-md px-3 py-2 flex flex-col items-center min-w-[110px]">
                          <span className="text-xs font-semibold text-gray-700">Unloading</span>
                          <span className="font-bold text-base">50MT | 1000 Bora</span>
                        </div>
                        <div className="bg-green-200 rounded-md px-3 py-2 flex flex-col items-center min-w-[110px]">
                          <span className="text-xs font-semibold text-gray-700">Loading</span>
                          <span className="font-bold text-base">50 MT | 1000 Bora</span>
                        </div>
                      </div>
                    </div>

                    {/* Operational Efficiency */}
                    <div className="bg-gray-100 rounded-md px-6 py-4 flex flex-col min-w-[260px]">
                      <h5 className="text-sm font-semibold text-gray-700 mb-2 text-center w-full">
                        Operational Efficiency
                      </h5>
                      <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
                        {/* Average Entry/Exit */}
                        <div className="flex items-center justify-center min-h-[100px] bg-white border border-gray-200 rounded-md px-4 py-3 min-w-[130px]">
                          <div className="flex flex-col items-center justify-center">
                            <h6 className="text-xs font-semibold text-gray-700 text-center">
                              Average Entry/Exit
                            </h6>
                            <span className="font-bold text-lg">2.5 Hrs</span>
                          </div>
                        </div>

                        {/* Vehicles container */}
                        <div className="bg-white border border-gray-200 rounded-md px-4 py-3 flex flex-col min-w-[180px]">
                          <h6 className="text-xs font-semibold text-gray-700 text-center">
                            Vehicles
                          </h6>
                          <div className="flex justify-around">
                            <div className="flex flex-col items-center min-w-[80px]">
                              <span className="text-xs font-semibold text-gray-700 mb-1">
                                Loading
                              </span>
                              <span className="font-bold text-lg">1.5 Hrs</span>
                            </div>
                            <div className="flex flex-col items-center min-w-[80px]">
                              <span className="text-xs font-semibold text-gray-700 mb-1">
                                Unloading
                              </span>
                              <span className="font-bold text-lg">2 Hrs</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Form>
              </Formik>
            </div>
          </div>

          <div className="p-4">
            <div className="my-2">
              <Formik
                initialValues={{ deviceName: '', purchaseDate: null }}
                onSubmit={values => console.log('Submitted:', values)}
              >
                <Form className="space-y-4">
                  <div>
                    <DatePicker
                      onChange={(date, dateString) => console.log('purchaseDate', date)}
                      placeholder="Last one week"
                      className="rounded-lg"
                    />
                  </div>

                  <div className="flex flex-col md:flex-row gap-3 my-4">
                    {/* Vehicles */}
                    <div className="bg-blue-100 rounded-md px-6 py-4 flex flex-col min-w-[160px]">
                      <h4 className="text-sm font-semibold text-gray-700 mb-1 text-center w-full">
                        Vehicles
                      </h4>
                      <div className="flex justify-between text-sm">
                        <div className="flex flex-col items-start md:items-center">
                          <div className="flex items-center">
                            <span className="text-xl mr-1">↓</span>
                            <span className="font-semibold">Entry</span>
                          </div>
                          <span className="text-lg font-bold ml-6 md:ml-0">40</span>
                        </div>
                        <div className="flex flex-col items-start md:items-center">
                          <div className="flex items-center">
                            <span className="text-xl mr-1">↑</span>
                            <span className="font-semibold">Exit</span>
                          </div>
                          <span className="text-lg font-bold ml-6 md:ml-0">38</span>
                        </div>
                      </div>
                    </div>

                    {/* Grains */}
                    <div className="bg-yellow-100 rounded-md px-6 py-4 flex flex-col min-w-[240px]">
                      <h5 className="text-sm font-semibold text-gray-700 mb-1 text-center w-full">
                        Grains
                      </h5>
                      <div className="flex justify-between gap-2">
                        <div className="bg-orange-200 rounded-md px-3 py-2 flex flex-col items-center min-w-[110px]">
                          <span className="text-xs font-semibold text-gray-700">Unloading</span>
                          <span className="font-bold text-base">50MT | 1000 Bora</span>
                        </div>
                        <div className="bg-green-200 rounded-md px-3 py-2 flex flex-col items-center min-w-[110px]">
                          <span className="text-xs font-semibold text-gray-700">Loading</span>
                          <span className="font-bold text-base">50 MT | 1000 Bora</span>
                        </div>
                      </div>
                    </div>

                    {/* Operational Efficiency */}
                    <div className="bg-gray-100 rounded-md px-6 py-4 flex flex-col min-w-[260px]">
                      <h5 className="text-sm font-semibold text-gray-700 mb-2 text-center w-full">
                        Operational Efficiency
                      </h5>
                      <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
                        {/* Average Entry/Exit */}
                        <div className="flex items-center justify-center min-h-[100px] bg-white border border-gray-200 rounded-md px-4 py-3 min-w-[130px]">
                          <div className="flex flex-col items-center justify-center">
                            <h6 className="text-xs font-semibold text-gray-700 text-center">
                              Average Entry/Exit
                            </h6>
                            <span className="font-bold text-lg">2.5 Hrs</span>
                          </div>
                        </div>

                        {/* Vehicles container */}
                        <div className="bg-white border border-gray-200 rounded-md px-4 py-3 flex flex-col min-w-[180px]">
                          <h6 className="text-xs font-semibold text-gray-700 text-center">
                            Vehicles
                          </h6>
                          <div className="flex justify-around">
                            <div className="flex flex-col items-center min-w-[80px]">
                              <span className="text-xs font-semibold text-gray-700 mb-1">
                                Loading
                              </span>
                              <span className="font-bold text-lg">1.5 Hrs</span>
                            </div>
                            <div className="flex flex-col items-center min-w-[80px]">
                              <span className="text-xs font-semibold text-gray-700 mb-1">
                                Unloading
                              </span>
                              <span className="font-bold text-lg">2 Hrs</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Form>
              </Formik>
            </div>
          </div>

          <div className="px-4">
            <div className="my-2">
              <Formik
                initialValues={{ deviceName: '', purchaseDate: null }}
                onSubmit={values => console.log('Submitted:', values)}
              >
                <Form className="space-y-4">
                  <div>
                    <DatePicker
                      onChange={(date, dateString) => console.log('purchaseDate', date)}
                      placeholder="Last one month"
                      className="rounded-lg"
                    />
                  </div>

                  <div className="flex flex-col md:flex-row gap-3 my-4">
                    {/* Vehicles */}
                    <div className="bg-blue-100 rounded-md px-6 py-4 flex flex-col min-w-[160px]">
                      <h4 className="text-sm font-semibold text-gray-700 mb-1 text-center w-full">
                        Vehicles
                      </h4>
                      <div className="flex justify-between text-sm">
                        <div className="flex flex-col items-start md:items-center">
                          <div className="flex items-center">
                            <span className="text-xl mr-1">↓</span>
                            <span className="font-semibold">Entry</span>
                          </div>
                          <span className="text-lg font-bold ml-6 md:ml-0">400</span>
                        </div>
                        <div className="flex flex-col items-start md:items-center">
                          <div className="flex items-center">
                            <span className="text-xl mr-1">↑</span>
                            <span className="font-semibold">Exit</span>
                          </div>
                          <span className="text-lg font-bold ml-6 md:ml-0">79</span>
                        </div>
                      </div>
                    </div>

                    {/* Grains */}
                    <div className="bg-yellow-100 rounded-md px-6 py-4 flex flex-col min-w-[240px]">
                      <h5 className="text-sm font-semibold text-gray-700 mb-1 text-center w-full">
                        Grains
                      </h5>
                      <div className="flex justify-between gap-2">
                        <div className="bg-orange-200 rounded-md px-3 py-2 flex flex-col items-center min-w-[110px]">
                          <span className="text-xs font-semibold text-gray-700">Unloading</span>
                          <span className="font-bold text-base">50MT | 1000 Bora</span>
                        </div>
                        <div className="bg-green-200 rounded-md px-3 py-2 flex flex-col items-center min-w-[110px]">
                          <span className="text-xs font-semibold text-gray-700">Loading</span>
                          <span className="font-bold text-base">50 MT | 1000 Bora</span>
                        </div>
                      </div>
                    </div>

                    {/* Operational Efficiency */}
                    <div className="bg-gray-100 rounded-md px-6 py-4 flex flex-col min-w-[260px]">
                      <h5 className="text-sm font-semibold text-gray-700 mb-2 text-center w-full">
                        Operational Efficiency
                      </h5>
                      <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
                        {/* Average Entry/Exit */}
                        <div className="flex items-center justify-center min-h-[100px] bg-white border border-gray-200 rounded-md px-4 py-3 min-w-[130px]">
                          <div className="flex flex-col items-center justify-center">
                            <h6 className="text-xs font-semibold text-gray-700 text-center">
                              Average Entry/Exit
                            </h6>
                            <span className="font-bold text-lg">2.5 Hrs</span>
                          </div>
                        </div>

                        {/* Vehicles container */}
                        <div className="bg-white border border-gray-200 rounded-md px-4 py-3 flex flex-col min-w-[180px]">
                          <h6 className="text-xs font-semibold text-gray-700 text-center">
                            Vehicles
                          </h6>
                          <div className="flex justify-around">
                            <div className="flex flex-col items-center min-w-[80px]">
                              <span className="text-xs font-semibold text-gray-700 mb-1">
                                Loading
                              </span>
                              <span className="font-bold text-lg">1.5 Hrs</span>
                            </div>
                            <div className="flex flex-col items-center min-w-[80px]">
                              <span className="text-xs font-semibold text-gray-700 mb-1">
                                Unloading
                              </span>
                              <span className="font-bold text-lg">2 Hrs</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Form>
              </Formik>
            </div>
          </div>
        </div>

        {/* Alert Container */}
        <div className="w-full border bg-white border-gray-300 rounded-md p-4 my-2">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold text-gray-800">Recent Alerts (2)</h4>

            {/* Priority Legend */}
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-600">Priority</span>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-500 rounded"></div>
                <span className="text-xs text-gray-600">High</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-100 rounded"></div>
                <span className="text-xs text-gray-600">Medium</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-gray-100 rounded"></div>
                <span className="text-xs text-gray-600">Normal</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-yellow-100 rounded"></div>
                <span className="text-xs text-gray-100">Low</span>
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white">
            {/* Table Header */}
            <div className="bg-gray-200  my-2 border border-gray-300 rounded-md">
              <div className="grid grid-cols-7 gap-4 p-4">
                <div className="text-sm font-semibold text-gray-700">Location</div>
                <div className="text-sm font-semibold text-gray-700">Type</div>
                <div className="text-sm font-semibold text-gray-700">Message</div>
                <div className="text-sm font-semibold text-gray-700">Video/Pic Url</div>
                <div className="text-sm font-semibold text-gray-700">Date/Time</div>
                <div className="text-sm font-semibold text-gray-700">Accountable Person</div>
                <div className="text-sm font-semibold text-gray-700">Action</div>
              </div>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-gray-200">
              {alertsData.map((alert, index) => (
                <div
                  key={index}
                  className={`grid grid-cols-7 gap-4 p-4 my-2 border border-gray-300 rounded-md ${getPriorityBg(alert.priority)}`}
                >
                  <div className="text-sm text-gray-800 font-medium">{alert.location}</div>
                  <div className="text-sm text-gray-700">{alert.type}</div>
                  <div className="text-sm text-gray-700">{alert.message}</div>
                  <div className="flex justify-center">
                    <LinkOutlined className="text-lg text-gray-500 cursor-pointer hover:text-blue-500" />
                  </div>
                  <div className="text-sm text-gray-700">{alert.dateTime}</div>
                  <div className="text-sm text-gray-700">{alert.accountablePerson}</div>
                  <div className="text-sm text-gray-700">{alert.action}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Camera Feeds Container */}
        <div className="w-full border bg-white border-gray-300 rounded-md p-4 my-2">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
            <div>
              <h4 className="text-lg font-semibold text-gray-800">
                Live Camera Feeds from different warehouses with Recent Events
              </h4>
              <p className="text-sm text-gray-600">Last 15 Mins Records found</p>
            </div>

            {/* Duration Selector */}
            <div className="min-w-[200px]">
              <Formik initialValues={{ duration: '' }} onSubmit={values => console.log(values)}>
                <Form>
                  <SelectInput
                    name="duration"
                    label=""
                    options={[
                      { label: 'Last 15 minutes', value: '15min' },
                      { label: 'Last 30 minutes', value: '30min' },
                      { label: 'Last 1 hour', value: '1hour' },
                      { label: 'Last 2 hours', value: '2hour' },
                    ]}
                  />
                </Form>
              </Formik>
            </div>
          </div>

          {/* Camera Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {cameraData.map(camera => (
              <div
                key={camera.id}
                className="overflow-hidden bg-white hover:shadow-md transition-shadow duration-200"
              >
                {/* Camera Image */}
                <div className="relative">
                  <img
                    src={camera.image}
                    alt={`${camera.warehouse} ${camera.camera}`}
                    className="w-full h-48 object-cover"
                  />
                </div>

                {/* Camera Label */}
                <div className="p-3">
                  <h6 className="text-sm font-semibold text-gray-800">
                    {camera.warehouse} - {camera.camera}
                  </h6>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
