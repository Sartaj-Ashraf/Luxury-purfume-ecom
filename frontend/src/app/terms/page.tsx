import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-black pt-32">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <h1 className="font-[family-name:var(--font-playfair)] text-4xl text-cream mb-8">
          Terms of <span className="gold-text italic">Service</span>
        </h1>
        <div className="space-y-6 text-cream/70 leading-relaxed">
          <section>
            <h2 className="text-cream font-medium text-lg mb-3">Acceptance of Terms</h2>
            <p>By accessing and using Heaven's Aroma, you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, please do not use our services.</p>
          </section>
          <section>
            <h2 className="text-cream font-medium text-lg mb-3">Product Authenticity</h2>
            <p>All products sold on Heaven's Aroma are 100% authentic and sourced directly from brands or authorized distributors. We provide certificates of authenticity with every purchase.</p>
          </section>
          <section>
            <h2 className="text-cream font-medium text-lg mb-3">Orders and Payment</h2>
            <p>All orders are subject to product availability. Prices are listed in Indian Rupees (INR) and include applicable taxes. Payment is processed securely through Razorpay.</p>
          </section>
          <section>
            <h2 className="text-cream font-medium text-lg mb-3">Returns and Refunds</h2>
            <p>We offer a 30-day return policy for unopened products in original packaging. Refunds are processed within 7-10 business days after we receive the returned item.</p>
          </section>
          <section>
            <h2 className="text-cream font-medium text-lg mb-3">Intellectual Property</h2>
            <p>All content on this website, including images, text, and logos, is the property of Heaven's Aroma and protected by copyright laws.</p>
          </section>
        </div>
      </div>
      <Footer />
    </main>
  );
}
