import { ChevronDownIcon } from '@/icons/index';
import Link from 'next/link';
import React from 'react';

import type { SidebarNavItem } from './sidebar.types';

type SidebarNavItemProps = {
  item: SidebarNavItem;
  level: number;
  isSidebarExpanded: boolean;
  isOpen: boolean;
  isActive: boolean;
  onToggleSubmenu: (id: string) => void;
  children?: React.ReactNode;
};

const SidebarNavItemRow: React.FC<{
  isHighlighted: boolean;
  isSidebarExpanded: boolean;
  title: string;
  icon?: React.ReactNode;
  trailing?: React.ReactNode;
  children?: React.ReactNode;
}> = ({ isHighlighted, isSidebarExpanded, title, icon, trailing, children }) => {
  return (
    <>
      <span
        className={`shrink-0 transition-colors [&>svg]:h-[18px] [&>svg]:w-[18px] ${isHighlighted ? 'text-app-primary dark:text-app-primary' : 'text-app-muted dark:text-gray-400'}`}
      >
        {icon}
      </span>
      {isSidebarExpanded && (
        <span
          className={`truncate ${isHighlighted ? 'dark:text-app-primary' : 'dark:text-gray-300'}`}
        >
          {children ?? title}
        </span>
      )}
      {isSidebarExpanded && trailing}
      {!isSidebarExpanded && <span className="sr-only">{title}</span>}
    </>
  );
};

const SidebarNavItemComponent: React.FC<SidebarNavItemProps> = ({
  item,
  level,
  isSidebarExpanded,
  isOpen,
  isActive,
  onToggleSubmenu,
  children,
}) => {
  const rowClass = `relative flex h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-theme-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-app-primary)]/20 ${
    isActive
      ? 'bg-app-elevated text-app-primary shadow-theme-xs dark:bg-white/5 dark:text-app-primary'
      : 'text-app-muted hover:bg-app-elevated dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-200'
  }`;

  const label = item.name;
  const submenuId = `sidebar-submenu-${item.id}`;

  if (item.subItems?.length) {
    return (
      <div className="group relative">
        <button
          type="button"
          onClick={() => onToggleSubmenu(item.id)}
          onKeyDown={event => {
            if (event.key === 'ArrowRight' && !isOpen) {
              event.preventDefault();
              onToggleSubmenu(item.id);
            }
            if (event.key === 'ArrowLeft' && isOpen) {
              event.preventDefault();
              onToggleSubmenu(item.id);
            }
          }}
          className={rowClass}
          title={!isSidebarExpanded ? label : undefined}
          aria-label={!isSidebarExpanded ? label : undefined}
          aria-expanded={isOpen}
          aria-controls={submenuId}
          aria-haspopup="true"
        >
          <SidebarNavItemRow
            isHighlighted={isOpen || isActive}
            isSidebarExpanded={isSidebarExpanded}
            title={label}
            icon={item.icon}
            trailing={
              <ChevronDownIcon
                className={`ml-auto h-4 w-4 dark:text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-app-primary' : 'text-app-muted'}`}
              />
            }
          />
        </button>
        <div
          id={submenuId}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
            isSidebarExpanded && isOpen
              ? 'grid-rows-[1fr] opacity-100'
              : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="min-h-0 overflow-hidden">{children}</div>
        </div>
        {!isSidebarExpanded && level === 0 && (
          <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg border border-app-default bg-app-surface px-2 py-1 text-theme-xs text-[var(--color-app-text-primary)] opacity-0 shadow-theme-md transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
            {label}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="group relative">
      <Link
        href={item.path ?? '#'}
        className={rowClass}
        title={!isSidebarExpanded ? label : undefined}
        aria-label={!isSidebarExpanded ? label : undefined}
        aria-current={isActive ? 'page' : undefined}
      >
        <SidebarNavItemRow
          isHighlighted={isActive}
          isSidebarExpanded={isSidebarExpanded}
          title={label}
          icon={item.icon}
        />
      </Link>
      {!isSidebarExpanded && level === 0 && (
        <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg border border-app-default bg-app-surface px-2 py-1 text-theme-xs text-[var(--color-app-text-primary)] opacity-0 shadow-theme-md transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
          {label}
        </span>
      )}
    </div>
  );
};

export default SidebarNavItemComponent;
