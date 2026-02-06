'use client';
import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useSidebar } from '@/context/SidebarContext';
import { ChevronDownIcon, GridIcon, HorizontaLDots, PieChartIcon } from '@/icons/index';
import { UserRole } from '@/types/roles.enum';
import {
  BaggageClaim,
  BellIcon,
  Cctv,
  MapPin,
  Settings,
  Truck,
  Warehouse,
  Database,
  Logs,
  ArrowLeftRight,
  User,
} from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';

type NavItem = {
  name: string;
  icon?: React.ReactNode;
  path?: string;
  subItems?: NavItem[];
  roles?: string[];
  permission?: string;
  pro?: boolean;
  new?: boolean;
};

const navItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: 'Dashboard',
    path: '/admin',
    roles: [UserRole.SuperAdmin, UserRole.Admin],
  },
  {
    name: 'Inventory Logs',
    icon: <Logs />,
    roles: [UserRole.SuperAdmin, UserRole.Admin],
    subItems: [
      {
        name: 'Inventory dashboard',
        icon: <GridIcon className="w-4 h-4" />,
        path: '/admin/inventory-logs',
      },
      {
        name: 'Entry / Exit',
        icon: <ArrowLeftRight />,
        subItems: [
          {
            name: 'Vehicle',
            icon: <Truck className="w-4 h-4" />,
            path: '/admin/inventory-logs/entry-exit/vehicle',
          },
          {
            name: 'Human',
            icon: <User className="w-4 h-4" />,
            path: '/admin/inventory-logs/entry-exit/human',
          },
        ],
      },
      {
        name: 'Loading / Unloading',
        icon: <BaggageClaim />,
        path: '/admin/inventory-logs/loading-unloading',
      },
    ],
  },
  {
    name: 'Alerts',
    icon: <BellIcon />,
    path: '/admin/alerts',
    roles: [UserRole.SuperAdmin, UserRole.Admin],
  },
  {
    name: 'Warehouse',
    icon: <Warehouse />,
    path: '/admin/warehouse',
    roles: [UserRole.SuperAdmin, UserRole.Admin, UserRole.WhInCharge],
    permission: 'warehouse:list',
  },
  {
    name: 'Vehicles',
    icon: <Truck />,
    path: '/admin/vehicles',
    roles: [UserRole.SuperAdmin, UserRole.Admin],
  },
  {
    name: 'Cameras/IOT Devices',
    icon: <Cctv />,
    path: '/admin/cameras',
    roles: [UserRole.SuperAdmin, UserRole.Admin],
  },
  {
    icon: <Settings />,
    path: '/admin/settings',
    name: 'Settings',
    roles: [UserRole.SuperAdmin],
  },
];

const othersItems: NavItem[] = [
  {
    icon: <PieChartIcon />,
    name: 'System Settings',
    subItems: [
      { name: 'Roles', path: '/admin/roles', roles: [UserRole.SuperAdmin] },
      { name: 'Permissions', path: '/admin/permissions', roles: [UserRole.SuperAdmin] },
      { name: 'Users', path: '/admin/users', roles: [UserRole.SuperAdmin] },
      {
        name: 'Device Location',
        path: '/admin/device-location',
        roles: [UserRole.SuperAdmin],
      },
      {
        name: 'Make/Model Name',
        path: '/admin/make-model',
        roles: [UserRole.SuperAdmin],
      },
      {
        name: 'Warehouse Config',
        path: '/admin/warehouse-config',
        roles: [UserRole.SuperAdmin],
      },
    ],
  },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const pathname = usePathname();
  const { user } = useAuthStore();

  const userRoles = user?.roles ?? [];
  const userPermissions = user?.permissions ?? [];

  const [openSubmenus, setOpenSubmenus] = useState<Set<string>>(new Set());
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const canAccess = useCallback(
    (roles?: string[], permission?: string) => {
      if (userRoles.includes(UserRole.SuperAdmin)) return true;
      if (roles && !roles.some(r => userRoles.includes(r as any))) return false;
      if (!permission) return true; // If no specific permission required, just role check
      return userPermissions.includes(permission);
    },
    [userRoles, userPermissions],
  );

  const isActive = useCallback(
    (path: string) => {
      if (pathname === path) return true;
      return pathname.startsWith(path + '/') && pathname.split('/')[1] === path.split('/')[1];
    },
    [pathname],
  );

  const toggleSubmenu = (name: string) => {
    setOpenSubmenus(prev => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  // Auto-expand parents if child is active
  useEffect(() => {
    const expandParents = (items: NavItem[]): boolean => {
      let childIsActive = false;
      items.forEach(item => {
        if (item.subItems) {
          if (expandParents(item.subItems)) {
            setOpenSubmenus(prev => new Set(prev).add(item.name));
            childIsActive = true;
          }
        } else if (item.path && isActive(item.path)) {
          childIsActive = true;
        }
      });
      return childIsActive;
    };
    expandParents([...navItems, ...othersItems]);
  }, [pathname, isActive]);

  const renderMenuItems = (items: NavItem[], level = 0) => (
    <ul
      className={`flex flex-col gap-1 ${level > 0 ? 'mt-1 ml-4 border-l border-gray-100 dark:border-gray-800' : 'gap-4'}`}
    >
      {items
        .filter(nav => canAccess(nav.roles, nav.permission))
        .map(nav => {
          const isOpen = openSubmenus.has(nav.name);
          const active = nav.path ? isActive(nav.path) : false;

          return (
            <li key={nav.name}>
              {nav.subItems ? (
                <div>
                  <button
                    onClick={() => toggleSubmenu(nav.name)}
                    className={`menu-item group w-full flex items-center gap-3 px-3 py-2 font-medium rounded-lg text-theme-sm transition-colors ${
                      isOpen ? 'text-brand-500' : 'text-gray-700 dark:text-gray-300'
                    } hover:bg-gray-100 dark:hover:bg-white/5`}
                  >
                    {nav.icon && (
                      <span className={`${isOpen || active ? 'text-brand-500' : 'text-gray-500'}`}>
                        {nav.icon}
                      </span>
                    )}
                    {(isExpanded || isHovered || isMobileOpen) && (
                      <span className="truncate">{nav.name}</span>
                    )}
                    {(isExpanded || isHovered || isMobileOpen) && (
                      <ChevronDownIcon
                        className={`ml-auto w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                      />
                    )}
                  </button>
                  <div
                    className="overflow-hidden transition-all duration-300"
                    style={{ height: isOpen ? 'auto' : '0px' }}
                  >
                    {renderMenuItems(nav.subItems, level + 1)}
                  </div>
                </div>
              ) : (
                nav.path && (
                  <Link
                    href={nav.path}
                    className={`menu-item group flex items-center gap-3 px-3 py-2 font-medium rounded-lg text-theme-sm transition-colors ${
                      active
                        ? 'bg-brand-50 text-brand-500 dark:bg-brand-500/10 dark:text-brand-400'
                        : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5'
                    }`}
                  >
                    {nav.icon && (
                      <span
                        className={`${active ? 'text-brand-500 dark:text-brand-400' : 'text-gray-500'}`}
                      >
                        {nav.icon}
                      </span>
                    )}
                    {(isExpanded || isHovered || isMobileOpen) && (
                      <span className="truncate">{nav.name}</span>
                    )}
                  </Link>
                )
              )}
            </li>
          );
        })}
    </ul>
  );

  const showOthers = othersItems.some(
    item =>
      item.subItems?.some(sub => canAccess(sub.roles)) || canAccess(item.roles, item.permission),
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 left-0 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 
        ${isExpanded || isMobileOpen ? 'w-[260px]' : isHovered ? 'w-[260px]' : 'w-[80px]'}
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-8 flex px-6 ${!isExpanded && !isHovered ? 'lg:justify-center px-0' : 'justify-start'}`}
      >
        <Link href="/">
          {isExpanded || isHovered || isMobileOpen ? (
            <div className="dark:text-gray-300 flex items-center gap-2">
              <img src="/images/logo/wb-logo.png" alt="Logo" className="h-6 w-auto" />
              <div>
                <p className="text-sm font-bold leading-tight uppercase tracking-tight text-gray-800 dark:text-gray-100">
                  West Bengal
                </p>
                <p className="text-[10px] opacity-70 leading-none text-gray-500 dark:text-gray-400">
                  State Warehousing Corp.
                </p>
              </div>
            </div>
          ) : (
            <Image src="/images/logo/wb-logo.png" alt="Logo" width={32} height={32} />
          )}
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar px-3">
        <div className="mb-4">
          <p
            className={`px-4 mb-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest transition-all duration-300 ${!isExpanded && !isHovered ? 'text-center px-0 opacity-0 h-0 overflow-hidden' : 'opacity-100'}`}
          >
            Main Menu
          </p>
          {renderMenuItems(navItems)}
        </div>

        {showOthers && (
          <div className="mt-6 border-t border-gray-100 dark:border-gray-800 pt-6">
            <p
              className={`px-4 mb-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest transition-all duration-300 ${!isExpanded && !isHovered ? 'text-center px-0 opacity-0 h-0 overflow-hidden' : 'opacity-100'}`}
            >
              Others
            </p>
            {renderMenuItems(othersItems)}
          </div>
        )}
      </div>
    </aside>
  );
};

export default AppSidebar;
