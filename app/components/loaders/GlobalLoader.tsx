'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';

const GlobalLoader = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate initial loading or wait for hydration
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2000); // 2 seconds minimum display time or until fully mounted

    // In a real scenario, you might listen to router events or window load
    const handleLoad = () => setLoading(false);

    if (document.readyState === 'complete') {
      // If already loaded (e.g. hydration done before this effect), ensure minimum time then hide
      // The timeout above handles the "minimum time" aspect
    } else {
      window.addEventListener('load', handleLoad);
    }

    return () => {
      window.removeEventListener('load', handleLoad);
      clearTimeout(timer);
    };
  }, []);

  if (!loading) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-gradient-to-br from-app-surface-default via-app-surface-elevated to-app-surface-default transition-opacity duration-1000 ease-in-out"
      style={{ opacity: loading ? 1 : 0, pointerEvents: loading ? 'auto' : 'none' }}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />

      <div className="relative mb-10 animate-breathe">
        <div className="rounded-full border border-app-default bg-app-surface p-8 shadow-theme-lg ring-4 ring-app-surface-elevated">
          <Image
            src="/images/logo/wb-logo.png"
            alt="West Bengal Government Logo"
            width={100}
            height={100}
            className="object-contain drop-shadow-sm"
            priority
          />
        </div>
      </div>

      <div className="text-center relative z-10">
        <h1 className="mb-3 text-3xl font-bold tracking-wide text-[var(--color-app-text-primary)] drop-shadow-sm md:text-4xl">
          West Bengal State <br /> Warehousing Corporation
        </h1>
        <p className="mb-10 inline-block border-b border-app-default pb-2 text-xs font-semibold uppercase tracking-widest text-app-primary md:text-sm">
          Government of West Bengal Undertaking
        </p>

        <div className="relative mx-auto h-2 w-72 overflow-hidden rounded-full bg-app-elevated shadow-inner">
          <div
            className="absolute top-0 left-0 h-full w-full origin-left animate-loader-progress rounded-full shadow-theme-sm"
            style={{
              background:
                'linear-gradient(90deg, var(--color-app-primary) 0%, var(--color-app-secondary) 100%)',
            }}
          />
        </div>
        <p className="mt-4 animate-pulse text-xs font-medium tracking-wider text-app-muted">
          LOADING APPLICATION...
        </p>
      </div>

      <style jsx>{`
        .bg-grid-pattern {
          background-image:
            linear-gradient(var(--color-app-primary) 1px, transparent 1px),
            linear-gradient(90deg, var(--color-app-primary) 1px, transparent 1px);
          background-size: 24px 24px;
        }
        @keyframes loader-progress {
          0% {
            transform: scaleX(0);
          }
          50% {
            transform: scaleX(0.7);
          }
          100% {
            transform: scaleX(1);
          }
        }
        @keyframes breathe {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }
        .animate-loader-progress {
          animation: loader-progress 2.5s cubic-bezier(0.2, 0.8, 0.2, 1) infinite;
        }
        .animate-breathe {
          animation: breathe 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default GlobalLoader;
