import React from 'react';

export type SidebarNavItem = {
  id: string;
  name: string;
  icon?: React.ReactNode;
  path?: string;
  subItems?: SidebarNavItem[];
  roles?: string[];
  permission?: string;
};

export type SidebarAccessCheck = (roles?: string[], permission?: string) => boolean;
export type SidebarIsActiveCheck = (path: string) => boolean;
