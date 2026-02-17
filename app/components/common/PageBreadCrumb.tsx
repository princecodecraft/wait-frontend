import Link from 'next/link';
import React from 'react';

interface BreadcrumbProps {
  pageTitle: string;
  pageDescription?: string;
  breadcrumbs?: { label: string; href: string }[];
}

const PageBreadCrumb: React.FC<BreadcrumbProps> = ({
  pageTitle,
  pageDescription,
  breadcrumbs = [],
}) => {
  const baseCrumbClass =
    'inline-flex items-center text-sm text-app-muted transition-colors hover:text-[var(--color-app-text-primary)] dark:text-gray-400 dark:hover:text-white';

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--color-app-text-primary)] dark:text-white">
          {pageTitle}
        </h2>
        {pageDescription && (
          <p className="mt-1 text-sm text-app-muted dark:text-gray-400">{pageDescription}</p>
        )}
      </div>
      <nav
        aria-label={`${pageTitle} breadcrumbs`}
        className="rounded-xl border border-app-default bg-app-surface px-3 py-2 shadow-theme-xs dark:bg-gray-800 dark:border-gray-700"
      >
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link className={baseCrumbClass} href="/">
              Home
            </Link>
          </li>
          {breadcrumbs.map((crumb, index) => (
            <li key={index} className="flex items-center gap-1.5">
              <svg
                className="text-app-muted"
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M6 4L10 8L6 12"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <Link className={baseCrumbClass} href={crumb.href}>
                {crumb.label}
              </Link>
            </li>
          ))}
          <li className="flex items-center gap-1.5">
            <svg
              className="text-app-muted"
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6 4L10 8L6 12"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-sm font-medium text-[var(--color-app-text-primary)] dark:text-white">
              {pageTitle}
            </span>
          </li>
        </ol>
      </nav>
    </div>
  );
};

export default PageBreadCrumb;
