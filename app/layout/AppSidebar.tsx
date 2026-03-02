'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';

import { useSidebar } from '@/context/SidebarContext';
import { useAuthStore } from '@/stores/auth.store';
import { UserRole } from '@/types/roles.enum';

import { mainNavItems, otherNavItems } from './sidebar/sidebar-nav.config';
import SidebarBrand from './sidebar/SidebarBrand';
import SidebarNavList from './sidebar/SidebarNavList';
import SidebarSection from './sidebar/SidebarSection';
import { filterAccessibleItems, getAllPaths } from './sidebar/sidebar.utils';

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered, toggleMobileSidebar } = useSidebar();
  const pathname = usePathname();
  const { user } = useAuthStore();

  const userRoles = useMemo(() => user?.roles ?? [], [user?.roles]);
  const userPermissions = useMemo(() => user?.permissions ?? [], [user?.permissions]);

  const [openSubmenus, setOpenSubmenus] = useState<Set<string>>(new Set());

  const canAccess = useCallback(
    (roles?: string[], permission?: string) => {
      if (userRoles.includes(UserRole.SuperAdmin)) return true;
      if (roles && !roles.some(role => userRoles.includes(role as UserRole))) return false;
      if (!permission) return true;
      return userPermissions.includes(permission);
    },
    [userPermissions, userRoles],
  );

  const accessibleMainItems = useMemo(
    () => filterAccessibleItems(mainNavItems, canAccess),
    [canAccess],
  );
  const accessibleOtherItems = useMemo(
    () => filterAccessibleItems(otherNavItems, canAccess),
    [canAccess],
  );

  const activePath = useMemo(() => {
    const allItems = [...accessibleMainItems, ...accessibleOtherItems];
    const paths = getAllPaths(allItems);
    // Find the longest path p such that pathname === p or pathname.startsWith(p + '/')
    return (
      paths
        .sort((a, b) => b.length - a.length)
        .find(p => pathname === p || pathname.startsWith(`${p}/`)) || null
    );
  }, [accessibleMainItems, accessibleOtherItems, pathname]);

  const isActive = useCallback((path: string) => path === activePath, [activePath]);

  const toggleSubmenu = useCallback((id: string) => {
    setOpenSubmenus(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  useEffect(() => {
    if (!isMobileOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        toggleMobileSidebar();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isMobileOpen, toggleMobileSidebar]);

  const isSidebarExpanded = isExpanded || isHovered || isMobileOpen;
  const showOthers = accessibleOtherItems.length > 0;

  return (
    <aside
      id="app-sidebar"
      role="navigation"
      aria-label="Admin Sidebar"
      className={`fixed top-0 left-0 dark:bg-gray-900 z-50 mt-16 flex h-screen flex-col border-r border-app-default dark:border-gray-800 bg-app-surface text-app-muted shadow-theme-sm transition-all duration-300 ease-out lg:mt-0 ${
        isSidebarExpanded ? 'w-[260px]' : 'w-[80px]'
      } ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      onMouseEnter={() => {
        if (!isExpanded && !isMobileOpen) setIsHovered(true);
      }}
      onMouseLeave={() => {
        if (!isExpanded) setIsHovered(false);
      }}
    >
      <SidebarBrand isSidebarExpanded={isSidebarExpanded} />

      <div className="flex-1 dark:bg-gray-900 overflow-y-auto px-3 py-4 custom-scrollbar">
        <SidebarSection title="Main Menu" isSidebarExpanded={isSidebarExpanded}>
          <SidebarNavList
            items={accessibleMainItems}
            isSidebarExpanded={isSidebarExpanded}
            openSubmenus={openSubmenus}
            onToggleSubmenu={toggleSubmenu}
            isActive={isActive}
          />
        </SidebarSection>

        {showOthers && (
          <SidebarSection title="Others" isSidebarExpanded={isSidebarExpanded} withTopBorder>
            <SidebarNavList
              items={accessibleOtherItems}
              isSidebarExpanded={isSidebarExpanded}
              openSubmenus={openSubmenus}
              onToggleSubmenu={toggleSubmenu}
              isActive={isActive}
            />
          </SidebarSection>
        )}
      </div>
    </aside>
  );
};

export default AppSidebar;
