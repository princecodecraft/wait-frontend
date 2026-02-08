import React from 'react';

import { hasActiveDescendant } from './sidebar.utils';
import type { SidebarIsActiveCheck, SidebarNavItem } from './sidebar.types';
import SidebarNavItemComponent from './SidebarNavItem';

type SidebarNavListProps = {
  items: SidebarNavItem[];
  level?: number;
  isSidebarExpanded: boolean;
  openSubmenus: Set<string>;
  onToggleSubmenu: (id: string) => void;
  isActive: SidebarIsActiveCheck;
};

const SidebarNavList: React.FC<SidebarNavListProps> = ({
  items,
  level = 0,
  isSidebarExpanded,
  openSubmenus,
  onToggleSubmenu,
  isActive,
}) => {
  return (
    <ul
      className={`flex flex-col ${level > 0 ? 'mt-1 ml-5 gap-1 pl-1.5' : 'gap-1.5'}`}
    >
      {items.map(item => {
        const itemIsActive = item.path ? isActive(item.path) : false;
        const itemIsOpen = openSubmenus.has(item.id) || hasActiveDescendant(item, isActive);

        return (
          <li key={item.id}>
            <SidebarNavItemComponent
              item={item}
              level={level}
              isSidebarExpanded={isSidebarExpanded}
              isOpen={itemIsOpen}
              isActive={itemIsActive || (!!item.subItems?.length && itemIsOpen)}
              onToggleSubmenu={onToggleSubmenu}
            >
              {item.subItems?.length ? (
                <SidebarNavList
                  items={item.subItems}
                  level={level + 1}
                  isSidebarExpanded={isSidebarExpanded}
                  openSubmenus={openSubmenus}
                  onToggleSubmenu={onToggleSubmenu}
                  isActive={isActive}
                />
              ) : null}
            </SidebarNavItemComponent>
          </li>
        );
      })}
    </ul>
  );
};

export default SidebarNavList;
