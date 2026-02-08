import React from 'react';

type SidebarSectionProps = {
  title: string;
  isSidebarExpanded: boolean;
  withTopBorder?: boolean;
  children: React.ReactNode;
};

const SidebarSection: React.FC<SidebarSectionProps> = ({
  title,
  isSidebarExpanded,
  withTopBorder = false,
  children,
}) => {
  return (
    <section className={withTopBorder ? 'mt-6 border-t border-app-default pt-5' : ''}>
      <p
        className={`mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-app-text-subtle)] transition-all duration-200 ${isSidebarExpanded ? 'opacity-100' : 'h-0 overflow-hidden px-0 opacity-0'}`}
      >
        {title}
      </p>
      {children}
    </section>
  );
};

export default SidebarSection;
