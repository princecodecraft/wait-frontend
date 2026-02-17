'use client';

import React from 'react';

import { useSidebar } from '@/context/SidebarContext';
import { useAuthUser } from '@/hooks/useAuthUser';
import AppHeader from '@/layout/AppHeader';
import AppSidebar from '@/layout/AppSidebar';
import Backdrop from '@/layout/Backdrop';
export default function AdminLayoutShell({ children }: { children: React.ReactNode }) {
  useAuthUser();
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();

  // Dynamic class for main content margin based on sidebar state
  const mainContentMargin = isMobileOpen
    ? 'ml-0'
    : isExpanded || isHovered
      ? 'lg:ml-[260px]'
      : 'lg:ml-[90px]';

  return (
    <div className="min-h-screen" suppressHydrationWarning>
      {/* Sidebar and Backdrop */}
      <AppSidebar />
      <Backdrop />

      {/* Main Content Area */}
      <div
        className={`flex-1 min-h-screen bg-app-surface dark:bg-gray-900 transition-all duration-300 ease-in-out ${mainContentMargin}`}
      >
        {/* Header */}
        <AppHeader />
        {/* Page Content */}
        <div className="p-4 ">{children}</div>
        {/* <div className="p-4 mx-auto max-w-(--breakpoint-2xl) md:p-6">{children}</div> */}
      </div>
    </div>
  );
}
