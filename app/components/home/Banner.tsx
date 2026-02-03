'use client';
import 'swiper/css';
import 'swiper/css/autoplay';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import { useMediaQuery } from 'react-responsive';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Banner = () => {
  const isMobile = useMediaQuery({ maxWidth: 767 });

  return (
    <div className="relative">
      <Swiper
        modules={[Autoplay, Navigation, Pagination]}
        spaceBetween={0}
        slidesPerView={isMobile ? 1 : 1.2}
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        navigation={{
          nextEl: '.swiper-button-next-custom',
          prevEl: '.swiper-button-prev-custom',
        }}
        pagination={{
          clickable: true,
          renderBullet: (index, className) => {
            return '<span class="' + className + ' custom-dot"></span>';
          },
        }}
        loop
        className="h-120"
        // start index 1
        initialSlide={2}
      >
        <SwiperSlide>
          <div
            className="relative w-full h-full bg-cover bg-center"
            style={{ backgroundImage: "url('/images/banners/home-banner.png')" }}
          >
            <div className="absolute inset-y-0 left-0 w-full md:w-1/2 flex items-center p-4 md:p-6">
              <h1
                className="text-gray-900 text-2xl md:text-3xl font-bold bg-white/95 backdrop-blur-sm p-6 rounded-r-xl border-l-8 border-emerald-500 shadow-lg max-w-2xl"
                style={{ textAlign: 'left' }}
              >
                Advanced Warehouse and Inventory Monitoring <br className="hidden md:block" />{' '}
                <span className="text-emerald-600">Powered by CCTV, IoT, and AI</span>
              </h1>
            </div>
          </div>
        </SwiperSlide>
        <SwiperSlide>
          <div
            className="relative w-full h-full bg-cover bg-center"
            style={{ backgroundImage: "url('/images/banners/home-banner.png')" }}
          >
            <div className="absolute inset-y-0 left-0 w-full md:w-1/2 flex items-center p-4 md:p-6">
              <h1
                className="text-gray-900 text-2xl md:text-3xl font-bold bg-white/95 backdrop-blur-sm p-6 rounded-r-xl border-l-8 border-emerald-500 shadow-lg max-w-2xl"
                style={{ textAlign: 'left' }}
              >
                Advanced Warehouse and Inventory Monitoring <br className="hidden md:block" />{' '}
                <span className="text-emerald-600">Powered by CCTV, IoT, and AI</span>
              </h1>
            </div>
          </div>
        </SwiperSlide>
        <SwiperSlide>
          <div
            className="relative w-full h-full bg-cover bg-center"
            style={{ backgroundImage: "url('/images/banners/monitoring.png')" }}
          >
            <div className="absolute inset-y-0 left-0 w-full md:w-1/2 flex items-center p-4 md:p-6">
              <h1
                className="text-gray-900 text-2xl md:text-3xl font-bold bg-white/95 backdrop-blur-sm p-6 rounded-r-xl border-l-8 border-emerald-500 shadow-lg max-w-2xl"
                style={{ textAlign: 'left' }}
              >
                Advanced Warehouse and Inventory Monitoring <br className="hidden md:block" />{' '}
                <span className="text-emerald-600">Powered by CCTV, IoT, and AI</span>
              </h1>
            </div>
          </div>
        </SwiperSlide>
      </Swiper>
      <button
        className="swiper-button-prev-custom absolute top-1/2 left-4 z-10 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-white/90 backdrop-blur-sm border border-emerald-100 text-emerald-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 shadow-xl transition-all duration-300 group"
        aria-label="Previous Slide"
      >
        <ChevronLeft className="w-6 h-6 md:w-8 md:h-8 group-hover:scale-110 transition-transform" />
      </button>
      <button
        className="swiper-button-next-custom absolute top-1/2 right-4 z-10 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-white/90 backdrop-blur-sm border border-emerald-100 text-emerald-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 shadow-xl transition-all duration-300 group"
        aria-label="Next Slide"
      >
        <ChevronRight className="w-6 h-6 md:w-8 md:h-8 group-hover:scale-110 transition-transform" />
      </button>
      {/* .swiper-pagination-bullet {
          width: 10px;
          height: 10px;
          background: #fff;
          opacity: 0.5;
          border-radius: 50%;
          transition: all 0.3s ease;
        }
        .swiper-pagination-bullet-active {
          width: 12px;
          height: 12px;
          background: #fff;
          opacity: 1;
          transform: scale(1.2);
        } */}
      <style>
        {`
            .swiper-pagination-bullet { width: 6px !important; height: 6px !important; border-radius: .2rem !important; background: var(--bg-color) !important; opacity: 1 !important; }
.swiper-pagination-bullet-active { width: 1.5rem !important; background: var(--color-secondary) !important; }
          .custom-dot {
            display: inline-block;
            width: 8px;
            height: 8px;
            background: rgba(255, 255, 255, 0.5);
            border-radius: 50%;
            margin: 0 4px;
            transition: all 0.3s ease;
          }
          .custom-dot-active {
            width: 10px;
            height: 10px;
            background: #fff;
            transform: scale(1.2);
          }
          @media (max-width: 767px) {
            .swiper {
              width: 100%;
            }
            .swiper-slide {
              width: 100%;
            }
          }
        `}
      </style>
    </div>
  );
};

export default Banner;
