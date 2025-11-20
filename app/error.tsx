'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    console.error('Global Error Boundary Caught:', error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <main className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6 text-center">
          <div className="max-w-xl bg-white p-8 rounded-2xl shadow-xl border border-gray-200">
            <h1 className="text-5xl font-bold text-red-600 mb-4">Application Error</h1>
            <p className="text-lg mb-6 text-gray-700">
              We&apos;re sorry, but something went wrong. Our team has been notified.
            </p>

            {/* For developers: show error details during development */}
            {process.env.NODE_ENV === 'development' && (
              <div className="bg-red-50 text-red-800 p-4 rounded-lg text-left mb-6 border border-red-200">
                <h2 className="font-bold mb-2">Error Details:</h2>
                <pre className="text-sm whitespace-pre-wrap break-words font-mono">
                  <code>{error.message}</code>
                </pre>
                {error.digest && (
                  <p className="text-xs mt-2 text-gray-500">Digest: {error.digest}</p>
                )}
              </div>
            )}

            <div className="flex justify-center gap-4">
              <button
                onClick={() => reset()}
                className="px-6 py-2 text-white bg-blue-600 rounded-md font-semibold hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
              >
                Try Again
              </button>
              <button
                onClick={() => router.push('/')}
                className="px-6 py-2 text-gray-800 bg-gray-200 rounded-md font-semibold hover:bg-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-50"
              >
                Go to Homepage
              </button>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
