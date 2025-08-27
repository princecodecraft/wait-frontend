"use client";
import Ticker from 'react-ticker';
import Banner from '@/components/home/Banner';
import CardGrid from '@/components/home/CardGrid';
import Footer from '@/components/home/Footer';
import "animate.css"
import AOS from 'aos';
import 'aos/dist/aos.css';
import { useEffect } from 'react';
export default function Home() {
  useEffect(() => {
    AOS.init();
    // AOS.init({ disable: 'phone' });
  }, []);
  return (
    <div className="min-h-screen bg-light-gray text-secondary">
      <header className="flex justify-between items-center p-4 bg-white shadow">
        <div className="flex items-center" data-aos="fade-right">
          <img src="/images/logo/logo-1.png" alt="West Bengal State Warehousing Corporation Logo" className="h-12" />
          <span className="ml-2 text-xl font-bold text-secondary">West Bengal State Warehousing Corporation</span>
        </div>
        <div className="flex items-center space-x-4">
          <button className="bg-secondary text-white px-4 py-2 rounded">Login</button>
          {/* <div className="relative">
            <button className="bg-white text-secondary px-4 py-2 rounded border border-secondary">Profile</button>
            <div className="absolute right-0 mt-2 w-48 bg-white border rounded shadow-lg hidden group-hover:block">
              <a href="#" className="block px-4 py-2 text-secondary hover:bg-light-gray">Logout</a>
            </div>
          </div> */}
        </div>
      </header>
      <main>
        <Banner />
        <Ticker speed={5} mode='chain' move direction="toLeft">
          {({ index }) => (
            <div className="text-white bg-primary p-2">
              Notice inviting application/interest for renting godowns above 2000 MT
            </div>
          )}
        </Ticker>

        <div className="block md:flex items-center justify-between px-4 py-18 bg-white shadow my-6 mx-auto lg:mx-0">
          <div className="w-full md:w-1/3 flex justify-center items-center">
            <div className=" flex flex-col items-center bg-[#DCECFF] p-2 rounded-lg" data-aos="fade-right">
              <img src="/images/cm.png" alt="Mamata Banerjee" className="rounded h-54 w-54" />
              <p className="text-center mt-2 text-secondary">Mamata Banerjee<br />Hon'ble CM, <br />Government of West Bengal</p>
            </div>
          </div>
          <div className="w-full md:w-1/2 text-center text-secondary px-16" data-aos="fade-up">
            <p>Our AI-powered warehouse solution transforms traditional storage facilities into intelligent, automated hubs. Using machine learning, robotics, and predictive analytics, we deliver real-time inventory tracking, smarter demand forecasting, and faster order fulfillment. From automated picking and packing to intelligent route optimization, our AI technology minimizes errors, reduces costs, and boosts efficiency - helping businesses achieve seamless, scalable operations.</p>
          </div>
          <div className="hidden md:block w-1/6">
            <img src="/images/robot.png" alt="AI Robot" className="h-48"
              data-aos="fade-down"
              data-aos-easing="linear"
              data-aos-duration="1500" />
          </div>
        </div>
        <h1 className="text-2xl font-bold my-2 text-center text-secondary animate__animated animate__slideInLeft">Key Features & Benefits</h1>
        <CardGrid />
      </main>
      <Footer />
    </div>
  );
}