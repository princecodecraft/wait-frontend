'use client';
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

type SidebarContextType = {
  isExpanded: boolean;
  isMobileOpen: boolean;
  isHovered: boolean;
  activeItem: string | null;
  openSubmenu: string | null;
  toggleSidebar: () => void;
  toggleMobileSidebar: () => void;
  setIsHovered: (isHovered: boolean) => void;
  setActiveItem: (item: string | null) => void;
  toggleSubmenu: (item: string) => void;
};

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);
const SIDEBAR_EXPANDED_STORAGE_KEY = 'wait.sidebar.expanded';
const MOBILE_BREAKPOINT_PX = 1024;

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider');
  }
  return context;
};

export const SidebarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Keep server and first client render identical to avoid hydration mismatch.
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const hasLoadedSidebarPref = useRef(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [activeItem, setActiveItem] = useState<string | null>(null);
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem(SIDEBAR_EXPANDED_STORAGE_KEY);
    if (saved !== null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsExpanded(saved === '1');
    }
    hasLoadedSidebarPref.current = true;
  }, []);

  useEffect(() => {
    if (!hasLoadedSidebarPref.current) return;
    window.localStorage.setItem(SIDEBAR_EXPANDED_STORAGE_KEY, isExpanded ? '1' : '0');
  }, [isExpanded]);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < MOBILE_BREAKPOINT_PX;
      setIsMobile(mobile);
      if (!mobile) {
        setIsMobileOpen(false);
      } else {
        setIsHovered(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const toggleSidebar = () => {
    setIsExpanded(prev => !prev);
  };

  const toggleMobileSidebar = () => {
    setIsMobileOpen(prev => !prev);
  };

  const toggleSubmenu = (item: string) => {
    setOpenSubmenu(prev => (prev === item ? null : item));
  };

  return (
    <SidebarContext.Provider
      value={{
        isExpanded: isMobile ? false : isExpanded,
        isMobileOpen,
        isHovered,
        activeItem,
        openSubmenu,
        toggleSidebar,
        toggleMobileSidebar,
        setIsHovered,
        setActiveItem,
        toggleSubmenu,
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
};
