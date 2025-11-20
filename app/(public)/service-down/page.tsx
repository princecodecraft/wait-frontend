'use client';

import Link from 'next/link';

export default function ServiceDownPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[var(--color-light-gray)] text-[var(--color-secondary)] p-6 text-center sd-fadein">
      <div className="max-w-md sd-float">
        <h1 className="text-6xl font-bold text-primary mb-4">Service Unavailable</h1>
        <p className="text-lg mb-8 text-gray-700">
          We&apos;re currently performing maintenance or facing temporary issues. Please check back
          soon.
        </p>

        <Link
          href="/"
          className="inline-block bg-[var(--color-primary)] text-[var(--color-white)] px-6 py-3 rounded-2xl font-semibold shadow-md hover:bg-[var(--color-secondary)] hover:shadow-lg transition-all duration-300"
        >
          Go to Homepage
        </Link>
      </div>
    </main>
  );
}
