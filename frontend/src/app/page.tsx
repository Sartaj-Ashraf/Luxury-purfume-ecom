import { Suspense } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/home/HeroSection';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import CategorySection from '@/components/home/CategorySection';
import BestSellers from '@/components/home/BestSellers';
import TrustBadges from '@/components/home/TrustBadges';
import StorySection from '@/components/home/StorySection';
import NewsletterSection from '@/components/home/NewsletterSection';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-black">
      <Navbar />
      <HeroSection />
      <Suspense fallback={<div className="h-96 shimmer-bg" />}>
        <FeaturedProducts />
      </Suspense>
      <CategorySection />
      <Suspense fallback={<div className="h-96 shimmer-bg" />}>
        <BestSellers />
      </Suspense>
      <StorySection />
      <TrustBadges />
      <NewsletterSection />
      <Footer />
    </main>
  );
}
