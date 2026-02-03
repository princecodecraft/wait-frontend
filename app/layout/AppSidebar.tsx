'use client';
import React, { useEffect, useRef, useState, useCallback } from 'react';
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
} from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
// import SidebarWidget from "./SidebarWidget";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean; roles?: string[] }[];
  roles?: string[];
  permission?: string;
};

// const navItems: NavItem[] = [
//   {
//     icon: <GridIcon />,
//     name: 'Dashboard',
//     subItems: [{ name: 'Ecommerce', path: '/', pro: false }],
//   },

//   {
//     name: 'Forms',
//     icon: <ListIcon />,
//     subItems: [{ name: 'Form Elements', path: '/form-elements', pro: false }],
//   },
//   {
//     name: 'Tables',
//     icon: <TableIcon />,
//     subItems: [{ name: 'Basic Tables', path: '/basic-tables', pro: false }],
//   },
// ];
const navItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: 'Dashboard',
    path: '/admin',
    roles: [UserRole.SuperAdmin, UserRole.Admin],
  },
  {
    name: 'Alerts',
    icon: <BellIcon />,
    path: '/admin/alerts',
    roles: [UserRole.SuperAdmin, UserRole.Admin],
  },
  {
    name: 'Warehouse Config',
    icon: <Database />,
    path: '/admin/warehouse-config',
    roles: [UserRole.SuperAdmin, UserRole.Admin, UserRole.WhInCharge],
    permission: 'warehouse:list',
  },
  {
    name: 'Warehouse',
    icon: <Warehouse />,
    path: '/admin/warehouse',
    roles: [UserRole.SuperAdmin, UserRole.Admin, UserRole.WhInCharge],
    permission: 'warehouse:list',
  },
  {
    name: 'Device Location',
    icon: <MapPin />,
    path: '/admin/device-location',
    roles: [UserRole.SuperAdmin, UserRole.Admin, UserRole.WhInCharge],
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
    ],
  },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const pathname = usePathname();
  const { user } = useAuthStore();

  const userRoles = user?.roles ?? [];
  const userPermissions = user?.permissions ?? [];

  const canAccess = (roles?: string[], permission?: string) => {
    // SuperAdmin = full access
    if (userRoles.includes(UserRole.SuperAdmin)) return true;
    // role check
    if (roles && !roles.some(r => userRoles.includes(r as any))) {
      return false;
    }
    // permission MUST exist & match
    if (!permission) return false;
    return userPermissions.includes(permission);
  };
  const showOthers = othersItems.some(item => item.subItems?.some(sub => canAccess(sub.roles)));
  const renderMenuItems = (navItems: NavItem[], menuType: 'main' | 'others') => (
    <ul className="flex flex-col gap-4">
      {navItems
        .filter(nav => canAccess(nav.roles, nav.permission))
        .map((nav, index) => (
          <li key={nav.name}>
            {nav.subItems ? (
              <button
                onClick={() => handleSubmenuToggle(index, menuType)}
                className={`menu-item group  ${
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? 'menu-item-active'
                    : 'menu-item-inactive'
                } cursor-pointer ${
                  !isExpanded && !isHovered ? 'lg:justify-center' : 'lg:justify-start'
                }`}
              >
                <span
                  className={` ${
                    openSubmenu?.type === menuType && openSubmenu?.index === index
                      ? 'menu-item-icon-active'
                      : 'menu-item-icon-inactive'
                  }`}
                >
                  {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className={`menu-item-text`}>{nav.name}</span>
                )}
                {(isExpanded || isHovered || isMobileOpen) && (
                  <ChevronDownIcon
                    className={`ml-auto w-5 h-5 transition-transform duration-200  ${
                      openSubmenu?.type === menuType && openSubmenu?.index === index
                        ? 'rotate-180 text-brand-500'
                        : ''
                    }`}
                  />
                )}
              </button>
            ) : (
              nav.path && (
                <Link
                  href={nav.path}
                  className={`menu-item group ${
                    isActive(nav.path) ? 'menu-item-active' : 'menu-item-inactive'
                  }`}
                >
                  <span
                    className={`${
                      isActive(nav.path) ? 'menu-item-icon-active' : 'menu-item-icon-inactive'
                    }`}
                  >
                    {nav.icon}
                  </span>
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <span className={`menu-item-text`}>{nav.name}</span>
                  )}
                </Link>
              )
            )}
            {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
              <div
                ref={el => {
                  subMenuRefs.current[`${menuType}-${index}`] = el;
                }}
                className="overflow-hidden transition-all duration-300"
                style={{
                  height:
                    openSubmenu?.type === menuType && openSubmenu?.index === index
                      ? `${subMenuHeight[`${menuType}-${index}`]}px`
                      : '0px',
                }}
              >
                <ul className="mt-2 space-y-1 ml-9">
                  {nav.subItems.map(subItem => (
                    <li key={subItem.name}>
                      <Link
                        href={subItem.path}
                        className={`menu-dropdown-item ${
                          isActive(subItem.path)
                            ? 'menu-dropdown-item-active'
                            : 'menu-dropdown-item-inactive'
                        }`}
                      >
                        {subItem.name}
                        <span className="flex items-center gap-1 ml-auto">
                          {subItem.new && (
                            <span
                              className={`ml-auto ${
                                isActive(subItem.path)
                                  ? 'menu-dropdown-badge-active'
                                  : 'menu-dropdown-badge-inactive'
                              } menu-dropdown-badge `}
                            >
                              new
                            </span>
                          )}
                          {subItem.pro && (
                            <span
                              className={`ml-auto ${
                                isActive(subItem.path)
                                  ? 'menu-dropdown-badge-active'
                                  : 'menu-dropdown-badge-inactive'
                              } menu-dropdown-badge `}
                            >
                              pro
                            </span>
                          )}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </li>
        ))}
    </ul>
  );

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: 'main' | 'others';
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>({});
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // const isActive = (path: string) => path === pathname;
  const isActive = useCallback(
    (path: string) => {
      if (pathname === path) return true;

      // Prevent matching /admin in /adminx or /admin-roles
      return pathname.startsWith(path + '/') && pathname.split('/')[1] === path.split('/')[1];
    },
    [pathname],
  );

  useEffect(() => {
    // Check if the current path matches any submenu item
    let submenuMatched = false;
    ['main', 'others'].forEach(menuType => {
      const items = menuType === 'main' ? navItems : othersItems;
      items.forEach((nav, index) => {
        if (nav.subItems) {
          nav.subItems.forEach(subItem => {
            if (isActive(subItem.path)) {
              setOpenSubmenu({
                type: menuType as 'main' | 'others',
                index,
              });
              submenuMatched = true;
            }
          });
        }
      });
    });

    // If no submenu item matches, close the open submenu
    if (!submenuMatched) {
      // Defer to avoid synchronous setState inside effect
      setTimeout(() => setOpenSubmenu(null), 0);
    }
  }, [pathname, isActive]);

  useEffect(() => {
    // Set the height of the submenu items when the submenu is opened
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight(prevHeights => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (index: number, menuType: 'main' | 'others') => {
    setOpenSubmenu(prevOpenSubmenu => {
      if (prevOpenSubmenu && prevOpenSubmenu.type === menuType && prevOpenSubmenu.index === index) {
        return null;
      }
      return { type: menuType, index };
    });
  };

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-3 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
        ${isExpanded || isMobileOpen ? 'w-[260px]' : isHovered ? 'w-[260px]' : 'w-[90px]'}
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-8 flex  ${
          !isExpanded && !isHovered ? 'lg:justify-center' : 'justify-start'
        }`}
      >
        <Link href="/">
          {isExpanded || isHovered || isMobileOpen ? (
            <>
              <div className=" dark:text-gray-300 flex items-center gap-2">
                <img src="/images/logo/wb-logo.png" alt="Logo" className="h-5 w-auto" />
                <div>
                  <p className="text-sm font-medium">West Bengal</p>
                  <p className="text-xs">State Warehousing Corporation</p>
                </div>
              </div>
              <img src="/images/logo/logo-dark.png" alt="Logo" className="hidden  h-8 w-auto" />
            </>
          ) : (
            <Image src="/images/logo/wb-logo.png" alt="Logo" width={32} height={32} />
          )}
        </Link>
      </div>
      <div className="flex flex-col flex-1 overflow-y-auto duration-300 ease-linear">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
                  !isExpanded && !isHovered ? 'lg:justify-center' : 'justify-start'
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? 'Menu' : <HorizontaLDots />}
              </h2>
              {renderMenuItems(navItems, 'main')}
            </div>

            {showOthers && (
              <div>
                <h2
                  className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
                    !isExpanded && !isHovered ? 'lg:justify-center' : 'justify-start'
                  }`}
                >
                  {isExpanded || isHovered || isMobileOpen ? 'Others' : <HorizontaLDots />}
                </h2>

                {renderMenuItems(othersItems, 'others')}
              </div>
            )}
          </div>
        </nav>
        {/* {isExpanded || isHovered || isMobileOpen ? <SidebarWidget /> : null} */}
      </div>
    </aside>
  );
};

export default AppSidebar;
