'use client';
import React from 'react';
import { ArrowBigDown, SearchIcon } from 'lucide-react';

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
  return (
    <div
      className="rounded-xl border border-app-default bg-app-surface shadow-theme-xs"
      style={{
        transition: 'all 0.3s ease-in-out',
      }}
    >
      <div className="flex justify-between items-center cursor-pointer" onClick={toggleFilter}>
        <button
          className={`rounded-br-[50px] border border-app-primary bg-app-primary px-[30px] py-[10px] font-medium text-white transition-all duration-300 ease-in-out ${
            isFilterOpen ? 'py-[20px]' : ''
          }`}
        >
          <div className="flex items-center">
            {!isFilterOpen && <SearchIcon className="text-white" />}
            <span
              className={`${
                isFilterOpen ? 'font-bold' : 'font-normal ml-2'
              } transition-all duration-300`}
            >
              {isFilterOpen ? title : 'Filter'}
            </span>
          </div>
        </button>

        <p className="hidden text-app-muted md:block">{isFilterOpen ? '' : hint}</p>

        <ArrowBigDown
          className={`mr-4 text-app-primary transition-transform duration-300 ease-in-out ${
            isFilterOpen ? 'rotate-180' : 'rotate-0'
          }`}
        />
      </div>

      <div
        className="transition-all duration-500 ease-in-out"
        style={{
          maxHeight: isFilterOpen ? '500px' : '0px',
          opacity: isFilterOpen ? 1 : 0,
          overflowY: isFilterOpen ? 'auto' : 'hidden',
          transform: isFilterOpen ? 'translateY(0)' : 'translateY(-10px)',
          visibility: isFilterOpen ? 'visible' : 'hidden',
          padding: isFilterOpen ? '8px' : '0 8px',
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default FilterBox;
