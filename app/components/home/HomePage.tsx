'use client';
import 'animate.css';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { useEffect } from 'react';
import Ticker from 'react-ticker';
import { useRouter } from 'next/navigation';
import Banner from '@/components/home/Banner';
import Footer from '@/components/home/Footer';
import CardGrid from '@/components/home/CardGrid';
import { useAuthUser } from '@/hooks/useAuthUser';
import UserDropdown from '@/components/header/UserDropdown';

const HomePage = () => {
  const router = useRouter();
  const { user, loading } = useAuthUser();
  useEffect(() => {
    AOS.init();
  }, []);
  return (
    <>
      <div className="min-h-screen font-sans text-[var(--color-app-text-primary)] bg-[var(--color-app-surface-canvas)]">
        {/* Navbar */}
        <header className="sticky top-0 z-50 w-full border-b-4 border-app-primary bg-app-surface shadow-sm transition-all duration-300">
          <div className="container mx-auto px-4 md:px-6 py-3 flex justify-between items-center">
            <div
              className="flex items-center space-x-3 cursor-pointer"
              onClick={() => router.push('/')}
              data-aos="fade-right"
            >
              <img
                src="/images/logo/wb-logo.png"
                alt="WB Govt Logo"
                className="h-12 w-auto drop-shadow-sm"
              />
              <div className="flex flex-col">
                <span className="text-lg font-bold leading-tight text-[var(--color-app-text-primary)] md:text-xl">
                  West Bengal State Warehousing Corporation
                </span>
                <span className="text-xs font-semibold tracking-wide uppercase text-app-primary">
                  Government of West Bengal Undertaking
                </span>
              </div>
            </div>
            {loading && (
              <div className="flex items-center gap-4">
                <div className="h-10 w-24 animate-pulse rounded bg-app-elevated" />
                <div className="h-10 w-10 animate-pulse rounded-full bg-app-elevated" />
              </div>
            )}
            {!user && !loading && (
              <div>
                <button
                  className="flex items-center gap-2 rounded bg-app-primary px-6 py-2 font-semibold text-white shadow-md transition-colors duration-300 hover:bg-[var(--color-app-secondary)]"
                  onClick={() => router.push('/admin')}
                >
                  <span>Login</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-4 h-4"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                    />
                  </svg>
                </button>
              </div>
            )}
            {user && !loading && (
              <div className="flex items-center gap-4">
                <UserDropdown />
              </div>
            )}
          </div>
        </header>

        <main>
          <Banner />

          {/* Ticker Section */}
          <div className="border-b border-[var(--color-app-secondary)] bg-[var(--color-app-secondary)] p-1 text-white shadow-inner">
            <Ticker speed={5} mode="chain" move direction="toLeft">
              {({ index }) => (
                <div className="py-2 px-4 text-sm md:text-base font-medium" key={index}>
                  📢 Notice inviting application/interest for renting godowns above 2000 MT
                </div>
              )}
            </Ticker>
          </div>

          {/* CM & Intro Section */}
          <section className="relative overflow-hidden bg-app-surface py-16">
            {/* Decorative pattern */}
            <div className="absolute top-0 right-0 h-64 w-64 -z-0 rounded-bl-full bg-app-elevated opacity-70"></div>

            <div className="container mx-auto px-4 relative z-10">
              <div className="flex flex-col md:flex-row items-center gap-12">
                {/* CM Card */}
                <div
                  className="w-full md:w-1/3 flex justify-center md:justify-end"
                  data-aos="fade-right"
                >
                  <div className="w-72 transform rounded-lg border border-app-default border-t-4 border-t-app-primary bg-app-surface p-4 text-center shadow-lg transition hover:-translate-y-1 hover:shadow-xl">
                    <div className="mb-4 overflow-hidden rounded border border-app-default">
                      <img
                        src="/images/cm.png"
                        alt="Mamata Banerjee"
                        className="w-full h-auto object-cover"
                      />
                    </div>
                    <h3 className="text-xl font-bold text-[var(--color-app-text-primary)]">
                      Mamata Banerjee
                    </h3>
                    <p className="text-sm font-medium text-app-primary">
                      Hon&apos;ble Chief Minister
                    </p>
                    <p className="mt-1 text-xs text-app-muted">Government of West Bengal</p>
                  </div>
                </div>

                {/* Text Content */}
                <div className="w-full md:w-2/3 md:pr-12" data-aos="fade-left">
                  <h4 className="mb-2 text-sm font-bold uppercase tracking-widest text-app-primary">
                    Modernizing Infrastructure
                  </h4>
                  <h1 className="mb-6 text-3xl font-bold leading-tight text-[var(--color-app-text-primary)] md:text-4xl">
                    Transforming Warehousing with{' '}
                    <span className="bg-gradient-to-r from-[var(--color-app-primary)] to-[var(--color-app-accent)] bg-clip-text text-transparent">
                      Smart Technology
                    </span>
                  </h1>
                  <p className="mb-6 border-l-4 border-app-default pl-4 text-lg leading-relaxed text-app-muted">
                    Our advanced warehouse management solution integrates AI, IoT, and real-time
                    analytics to revolutionize storage facilities across West Bengal. By automating
                    inventory tracking and optimizing logistics, we ensure seamless operations and
                    economic growth.
                  </p>

                  <div className="grid grid-cols-2 gap-4 mt-8">
                    <div className="rounded border border-app-default bg-app-elevated p-4">
                      <div className="mb-1 text-3xl font-bold text-app-primary">24/7</div>
                      <div className="text-sm text-app-muted">Real-time Monitoring</div>
                    </div>
                    <div className="rounded border border-app-default bg-app-elevated p-4">
                      <div className="mb-1 text-3xl font-bold text-app-primary">100%</div>
                      <div className="text-sm text-app-muted">Digital Tracking</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section className="bg-[var(--color-app-surface-canvas)] py-16">
            <div className="container mx-auto px-4 mb-10 text-center" data-aos="fade-up">
              <span className="rounded-full bg-app-elevated px-3 py-1 text-xs font-bold uppercase tracking-wide text-app-primary">
                Key Features
              </span>
              <h2 className="mt-3 text-3xl font-bold text-[var(--color-app-text-primary)]">
                Digital Inventory & Logistics
              </h2>
              <div className="mx-auto mt-4 h-1 w-20 rounded-full bg-app-primary"></div>
            </div>

            <CardGrid />
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default HomePage;
