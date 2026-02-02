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

const HomePage = () => {
  const router = useRouter();
  useEffect(() => {
    AOS.init();
  }, []);
  return (
    <>
      <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
        {/* Navbar */}
        <header className="sticky top-0 w-full z-50 bg-white border-b-4 border-emerald-600 shadow-sm transition-all duration-300">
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
                <span className="text-lg md:text-xl font-bold text-gray-800 leading-tight">
                  West Bengal State Warehousing Corporation
                </span>
                <span className="text-xs text-emerald-700 font-semibold tracking-wide uppercase">
                  Government of West Bengal Undertaking
                </span>
              </div>
            </div>
            <div>
              <button
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-2 rounded shadow-md transition-colors duration-300 flex items-center gap-2"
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
          </div>
        </header>

        <main>
          <Banner />

          {/* Ticker Section */}
          <div className="bg-emerald-800 text-white border-b border-emerald-900 shadow-inner p-1">
            <Ticker speed={5} mode="chain" move direction="toLeft">
              {({ index }) => (
                <div className="py-2 px-4 text-sm md:text-base font-medium mr-20" key={index}>
                  📢 Notice inviting application/interest for renting godowns above 2000 MT
                </div>
              )}
            </Ticker>
          </div>

          {/* CM & Intro Section */}
          <section className="py-16 bg-white relative overflow-hidden">
            {/* Decorative pattern */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-bl-full opacity-50 -z-0"></div>

            <div className="container mx-auto px-4 relative z-10">
              <div className="flex flex-col md:flex-row items-center gap-12">
                {/* CM Card */}
                <div
                  className="w-full md:w-1/3 flex justify-center md:justify-end"
                  data-aos="fade-right"
                >
                  <div className="bg-white border-t-4 border-emerald-500 rounded-lg shadow-lg p-4 w-72 text-center transform transition hover:-translate-y-1 hover:shadow-xl">
                    <div className="rounded overflow-hidden mb-4 border border-gray-100">
                      <img
                        src="/images/cm.png"
                        alt="Mamata Banerjee"
                        className="w-full h-auto object-cover"
                      />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Mamata Banerjee</h3>
                    <p className="text-emerald-700 font-medium text-sm">
                      Hon&apos;ble Chief Minister
                    </p>
                    <p className="text-gray-500 text-xs mt-1">Government of West Bengal</p>
                  </div>
                </div>

                {/* Text Content */}
                <div className="w-full md:w-2/3 md:pr-12" data-aos="fade-left">
                  <h4 className="text-emerald-600 font-bold uppercase tracking-widest text-sm mb-2">
                    Modernizing Infrastructure
                  </h4>
                  <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-6 leading-tight">
                    Transforming Warehousing with{' '}
                    <span className="text-emerald-600 text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">
                      Smart Technology
                    </span>
                  </h1>
                  <p className="text-gray-600 text-lg leading-relaxed mb-6 border-l-4 border-emerald-200 pl-4">
                    Our advanced warehouse management solution integrates AI, IoT, and real-time
                    analytics to revolutionize storage facilities across West Bengal. By automating
                    inventory tracking and optimizing logistics, we ensure seamless operations and
                    economic growth.
                  </p>

                  <div className="grid grid-cols-2 gap-4 mt-8">
                    <div className="bg-emerald-50 p-4 rounded border border-emerald-100">
                      <div className="text-3xl font-bold text-emerald-700 mb-1">24/7</div>
                      <div className="text-sm text-gray-600">Real-time Monitoring</div>
                    </div>
                    <div className="bg-emerald-50 p-4 rounded border border-emerald-100">
                      <div className="text-3xl font-bold text-emerald-700 mb-1">100%</div>
                      <div className="text-sm text-gray-600">Digital Tracking</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section className="py-16 bg-gray-50">
            <div className="container mx-auto px-4 mb-10 text-center" data-aos="fade-up">
              <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                Key Features
              </span>
              <h2 className="text-3xl font-bold text-gray-900 mt-3">
                Digital Inventory & Logistics
              </h2>
              <div className="h-1 w-20 bg-emerald-500 mx-auto mt-4 rounded-full"></div>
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
