import { Suspense } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ShopContent from '@/components/shop/ShopContent';

export default function ShopPage() {
  return (
    <main className="min-h-screen bg-black pt-32">
      <Navbar />
      <Suspense fallback={<div className="h-screen shimmer-bg" />}>
        <ShopContent />
      </Suspense>
      <Footer />
    </main>
  );
}
