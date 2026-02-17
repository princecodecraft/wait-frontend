import Image from 'next/image';
import Link from 'next/link';
import React from 'react';

type SidebarBrandProps = {
  isSidebarExpanded: boolean;
};

const SidebarBrand: React.FC<SidebarBrandProps> = ({ isSidebarExpanded }) => {
  return (
    <div
      className={`flex min-h-[76px] items-center border-b border-app-default dark:border-gray-800 ${isSidebarExpanded ? 'px-5' : 'justify-center px-0'}`}
    >
      <Link href="/" className="focus-visible:outline-none" aria-label="Go to homepage">
        {isSidebarExpanded ? (
          <div className="flex items-center gap-2">
            <Image src="/images/logo/wb-logo.png" alt="West Bengal logo" width={28} height={28} />
            <div>
              <p className="text-sm dark:text-white font-bold uppercase tracking-tight text-[var(--color-app-text-primary)]">
                West Bengal
              </p>
              <p className="text-[10px] leading-none text-app-muted dark:text-gray-400">
                State Warehousing Corp.
              </p>
            </div>
          </div>
        ) : (
          <Image src="/images/logo/wb-logo.png" alt="West Bengal logo" width={32} height={32} />
        )}
      </Link>
    </div>
  );
};

export default SidebarBrand;
