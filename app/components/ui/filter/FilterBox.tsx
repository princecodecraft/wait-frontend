'use client';
import React, { useId } from 'react';
import { ChevronDown, SearchIcon } from 'lucide-react';

interface FilterBoxProps {
  isFilterOpen: boolean;
  toggleFilter: () => void;
  children: React.ReactNode;
  title?: string;
  hint?: string;
}

const FilterBox = ({
  isFilterOpen,
  toggleFilter,
  children,
  title = 'FILTER BY',
  hint = 'Click to search',
}: FilterBoxProps) => {
  const panelId = useId();

  return (
    <section className="overflow-hidden rounded-2xl border border-app-default bg-app-surface shadow-theme-xs">
      <button
        type="button"
        onClick={toggleFilter}
        aria-expanded={isFilterOpen}
        aria-controls={panelId}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-app-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-app-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-app-surface)] sm:px-5"
      >
        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-app-default bg-app-elevated text-app-muted">
            <SearchIcon size={16} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold tracking-tight text-[var(--color-app-text-primary)]">
              {title}
            </p>
            <p className="text-theme-xs text-app-muted">{hint}</p>
          </div>
        </div>
        <span
          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border border-app-default bg-app-elevated text-app-muted transition-transform duration-300 ${
            isFilterOpen ? 'rotate-180' : 'rotate-0'
          }`}
        >
          <ChevronDown size={16} aria-hidden="true" />
        </span>
      </button>

      <div
        id={panelId}
        role="region"
        className={`grid border-t border-app-default transition-all duration-300 ease-out ${
          isFilterOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="max-h-[70vh] overflow-y-auto p-4 sm:p-5">{children}</div>
        </div>
      </div>
    </section>
  );
};

export default FilterBox;
