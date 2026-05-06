import { Suspense } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductDetail from '@/components/product/ProductDetail';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  return (
    <main className="min-h-screen bg-black pt-32">
      <Navbar />
      <Suspense fallback={<div className="h-screen shimmer-bg" />}>
        <ProductDetail slug={slug} />
      </Suspense>
      <Footer />
    </main>
  );
}
