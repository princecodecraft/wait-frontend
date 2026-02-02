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
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-gradient-to-br from-white via-emerald-50 to-white transition-opacity duration-1000 ease-in-out" style={{ opacity: loading ? 1 : 0, pointerEvents: loading ? 'auto' : 'none' }}>
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />

            <div className="relative mb-10 animate-breathe">
                <div className="bg-white rounded-full p-8 shadow-2xl border border-emerald-100 ring-4 ring-emerald-50/50">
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
                <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-3 tracking-wide drop-shadow-sm">
                    West Bengal State <br /> Warehousing Corporation
                </h1>
                <p className="text-emerald-700 font-semibold uppercase tracking-widest text-xs md:text-sm mb-10 border-b border-emerald-200 pb-2 inline-block">
                    Government of West Bengal Undertaking
                </p>

                <div className="relative w-72 h-2 bg-gray-200 rounded-full overflow-hidden mx-auto shadow-inner">
                    <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-emerald-400 to-teal-600 rounded-full animate-loader-progress w-full origin-left shadow-md"></div>
                </div>
                <p className="mt-4 text-xs font-medium text-gray-500 animate-pulse tracking-wider">INITIALIZING APPLICATION...</p>
            </div>

            <style jsx>{`
        .bg-grid-pattern {
             background-image: linear-gradient(#10b981 1px, transparent 1px), linear-gradient(90deg, #10b981 1px, transparent 1px);
             background-size: 24px 24px;
        }
        @keyframes loader-progress {
          0% { transform: scaleX(0); }
          50% { transform: scaleX(0.7); }
          100% { transform: scaleX(1); }
        }
        @keyframes breathe {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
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
