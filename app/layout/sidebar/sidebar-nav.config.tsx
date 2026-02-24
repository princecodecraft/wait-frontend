import { GridIcon, PieChartIcon } from '@/icons/index';
import { UserRole } from '@/types/roles.enum';
import {
  ArrowLeftRight,
  BaggageClaim,
  BellIcon,
  Cctv,
  Database,
  KeyRound,
  Logs,
  MapPin,
  Settings,
  Shield,
  Tags,
  Truck,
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
    id: 'inventory-logs',
    name: 'Inventory Logs',
    icon: <Logs />,
    roles: [UserRole.SuperAdmin, UserRole.Admin],
    subItems: [
      {
        id: 'inventory-dashboard',
        name: 'Inventory Dashboard',
        icon: <GridIcon />,
        path: '/admin/inventory-logs',
      },
      {
        id: 'inventory-entry-exit',
        name: 'Entry / Exit',
        icon: <ArrowLeftRight />,
        subItems: [
          {
            id: 'inventory-entry-exit-vehicle',
            name: 'Vehicle',
            icon: <Truck />,
            path: '/admin/inventory-logs/entry-exit/vehicle',
          },
          {
            id: 'inventory-entry-exit-human',
            name: 'Human',
            icon: <User />,
            path: '/admin/inventory-logs/entry-exit/human',
          },
        ],
      },
      {
        id: 'inventory-loading-unloading',
        name: 'Loading / Unloading',
        icon: <BaggageClaim />,
        path: '/admin/inventory-logs/loading-unloading',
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
    name: 'Warehouse Details',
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
        id: 'wh-gates',
        name: 'WH Gates',
        path: '/admin/warehouse/gates',
        icon: <Warehouse />,
      },
      {
        id: 'wh-sections',
        name: 'WH Sections',
        path: '/admin/warehouse/sections',
        icon: <Warehouse />,
      },
    ],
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
