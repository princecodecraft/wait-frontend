'use client';
import dynamic from 'next/dynamic';

const DynamicHomePage = dynamic(() => import('@/components/home/HomePage'), {
  ssr: false,
});

export default function Home() {
  return <DynamicHomePage />;
}
