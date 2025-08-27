"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/autoplay";
import "swiper/css/navigation";
import { Autoplay, Navigation } from "swiper/modules";

const Banner = () => {
  return (
    <div className="relative">
      <Swiper
        modules={[Autoplay, Navigation]}
        spaceBetween={0}
        slidesPerView={1}
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        navigation
        loop
      >
        <SwiperSlide>
          <div
            className="relative w-full h-120 bg-cover bg-center"
            style={{ backgroundImage: "url('/images/banners/home-banner.png')" }}
          >
            <div className="absolute inset-y-0 left-0 w-full md:w-1/2 flex items-center p-4 md:p-6">
              <h1
                className="text-white text-2xl md:text-3xl font-bold bg-white/30 backdrop-blur-md p-4 rounded-lg"
                style={{ textAlign: "left" }}
              >
                Advanced Warehouse and Inventory Monitoring <br className="hidden md:block" /> Powered by CCTV, IoT, and AI
              </h1>
            </div>
          </div>
        </SwiperSlide>
        {/* Add more slides as needed */}
      </Swiper>
    </div>
  );
};

export default Banner;