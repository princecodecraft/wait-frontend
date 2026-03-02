import type { SidebarAccessCheck, SidebarIsActiveCheck, SidebarNavItem } from './sidebar.types';

export const filterAccessibleItems = (
  items: SidebarNavItem[],
  canAccess: SidebarAccessCheck,
): SidebarNavItem[] =>
  items.reduce<SidebarNavItem[]>((acc, item) => {
    if (!canAccess(item.roles, item.permission)) return acc;

    if (!item.subItems?.length) {
      acc.push(item);
      return acc;
    }

    const accessibleSubItems = filterAccessibleItems(item.subItems, canAccess);
    if (!accessibleSubItems.length) return acc;

    acc.push({ ...item, subItems: accessibleSubItems });
    return acc;
  }, []);

export const hasActiveDescendant = (
  item: SidebarNavItem,
  isActive: SidebarIsActiveCheck,
): boolean => {
  if (item.path && isActive(item.path)) return true;
  if (!item.subItems?.length) return false;
  return item.subItems.some(subItem => hasActiveDescendant(subItem, isActive));
};

export const getAllPaths = (items: SidebarNavItem[]): string[] => {
  let paths: string[] = [];
  items.forEach(item => {
    if (item.path && item.path !== '#') paths.push(item.path);
    if (item.subItems?.length) {
      paths = [...paths, ...getAllPaths(item.subItems)];
    }
  });
  return paths;
};
