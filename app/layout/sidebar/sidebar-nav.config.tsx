import { GridIcon, PieChartIcon } from '@/icons/index';
import { UserRole } from '@/types/roles.enum';
import {
  Cctv,
  Database,
  Download,
  KeyRound,
  LogIn,
  LogOut,
  Logs,
  MapPin,
  Scale,
  Settings,
  Shield,
  Tags,
  Truck,
  Upload,
  User,
  Users,
  Warehouse,
} from 'lucide-react';

import type { SidebarNavItem } from './sidebar.types';

export const mainNavItems: SidebarNavItem[] = [
  {
    id: 'dashboard',
    icon: <GridIcon />,
    name: 'Dashboard',
    path: '/admin',
    roles: [UserRole.SuperAdmin, UserRole.Admin],
  },
  {
    id: 'vehicle-management',
    name: 'Vehicle Management',
    icon: <Truck />,
    roles: [UserRole.SuperAdmin, UserRole.Admin],
    subItems: [
      {
        id: 'vehicle-entry',
        name: 'Vehicle Entry',
        icon: <LogIn className="w-4 h-4" />,
        path: '/admin/vehicle-entry',
      },
      {
        id: 'weighbridge',
        name: 'Weighbridge',
        icon: <Scale className="w-4 h-4" />,
        path: '/admin/vehicle-weightbridge',
      },
      {
        id: 'loading',
        name: 'Loading',
        icon: <Upload className="w-4 h-4" />,
        path: '/admin/vehicle-loading',
      },
      {
        id: 'unloading',
        name: 'Unloading',
        icon: <Download className="w-4 h-4" />,
        path: '/admin/vehicle-unloading',
      },
      {
        id: 'vehicle-exit',
        name: 'Vehicle Exit',
        icon: <LogOut className="w-4 h-4" />,
        path: '/admin/vehicle-exit',
      },
    ],
  },
  // {
  //   id: 'alerts',
  //   name: 'Alerts',
  //   icon: <BellIcon />,
  //   path: '/admin/alerts',
  //   roles: [UserRole.SuperAdmin, UserRole.Admin],
  // },
  {
    id: 'warehouseDetails',
    name: 'Warehouse Management',
    icon: <Warehouse />,
    roles: [UserRole.SuperAdmin, UserRole.Admin, UserRole.WhInCharge],
    subItems: [
      {
        id: 'warehouses',
        name: 'Warehouses',
        path: '/admin/warehouse',
        icon: <Warehouse />,
        permission: 'warehouse:list',
      },
      {
        id: 'wh-sheds',
        name: 'WH Sheds',
        path: '/admin/warehouse/sheds',
        icon: <Warehouse />,
      },
      {
        id: 'wh-chambers',
        name: 'WH Chambers',
        path: '/admin/warehouse/chambers',
        icon: <Warehouse />,
      },
      {
        id: 'wh-sections',
        name: 'WH Sections',
        path: '/admin/warehouse/sections',
        icon: <Warehouse />,
      },
      {
        id: 'wh-gates',
        name: 'WH Gates',
        path: '/admin/warehouse/gates',
        icon: <Warehouse />,
      },
    ],
  },
  {
    id: 'wh-live-streaming',
    name: 'Live Streaming',
    path: '/admin/live-streaming',
    icon: <Cctv />,
    roles: [UserRole.SuperAdmin, UserRole.Admin],
  },
  {
    id: 'vehicles',
    name: 'Vehicles',
    icon: <Truck />,
    path: '/admin/vehicles',
    roles: [UserRole.SuperAdmin, UserRole.Admin],
  },
  {
    id: 'cameras-iot-devices',
    name: 'Cameras/IOT Devices',
    icon: <Cctv />,
    path: '/admin/cameras',
    roles: [UserRole.SuperAdmin, UserRole.Admin],
  },
  {
    id: 'settings',
    icon: <Settings />,
    path: '/admin/settings',
    name: 'Settings',
    roles: [UserRole.SuperAdmin],
  },
];

export const otherNavItems: SidebarNavItem[] = [
  {
    id: 'system-settings',
    icon: <PieChartIcon />,
    name: 'System Settings',
    subItems: [
      {
        id: 'system-roles',
        name: 'Roles',
        icon: <Shield />,
        path: '/admin/roles',
        roles: [UserRole.SuperAdmin],
      },
      {
        id: 'system-permissions',
        name: 'Permissions',
        icon: <KeyRound />,
        path: '/admin/permissions',
        roles: [UserRole.SuperAdmin],
      },
      {
        id: 'system-users',
        name: 'Users',
        icon: <Users />,
        path: '/admin/users',
        roles: [UserRole.SuperAdmin],
      },
      {
        id: 'system-device-location',
        name: 'Device Location',
        icon: <MapPin />,
        path: '/admin/device-location',
        roles: [UserRole.SuperAdmin],
      },
      {
        id: 'system-make-model-name',
        name: 'Make/Model Name',
        icon: <Tags />,
        path: '/admin/make-model',
        roles: [UserRole.SuperAdmin],
      },
      {
        id: 'system-warehouse-config',
        name: 'Warehouse Config',
        icon: <Database />,
        path: '/admin/warehouse-config',
        roles: [UserRole.SuperAdmin],
      },
    ],
  },
];
