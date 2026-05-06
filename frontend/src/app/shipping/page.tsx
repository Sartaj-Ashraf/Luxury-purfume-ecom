import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Truck, Clock, Package, MapPin } from 'lucide-react';

export default function ShippingPage() {
  return (
    <main className="min-h-screen bg-black pt-32">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <h1 className="font-[family-name:var(--font-playfair)] text-4xl text-cream mb-8">
          Shipping <span className="gold-text italic">Policy</span>
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-12">
          {[
            { icon: Truck, title: 'Free Shipping', desc: 'On orders above ₹3,000' },
            { icon: Clock, title: 'Fast Delivery', desc: '2-5 business days' },
            { icon: Package, title: 'Secure Packaging', desc: 'Fragile item protection' },
            { icon: MapPin, title: 'All India', desc: 'Delivery to all pin codes' },
          ].map((item) => (
            <div key={item.title} className="p-6 bg-black-light rounded-lg border border-gold/10 text-center">
              <item.icon className="w-8 h-8 text-gold mx-auto mb-3" />
              <h3 className="text-cream font-medium mb-1">{item.title}</h3>
              <p className="text-cream/50 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="space-y-6 text-cream/70 leading-relaxed">
          <section>
            <h2 className="text-cream font-medium text-lg mb-3">Shipping Rates</h2>
            <p>Standard shipping fee is ₹150 for orders below ₹3,000. Orders above ₹3,000 qualify for free shipping. Express shipping is available for an additional ₹250.</p>
          </section>
          <section>
            <h2 className="text-cream font-medium text-lg mb-3">Delivery Time</h2>
            <p>Metro cities: 2-3 business days. Tier 2 cities: 3-5 business days. Remote areas: 5-7 business days. You will receive tracking information via email once your order ships.</p>
          </section>
          <section>
            <h2 className="text-cream font-medium text-lg mb-3">Order Tracking</h2>
            <p>Track your order in real-time through your dashboard or using the tracking number provided in your shipping confirmation email.</p>
          </section>
          <section>
            <h2 className="text-cream font-medium text-lg mb-3">Damaged Packages</h2>
            <p>If your package arrives damaged, please contact us within 24 hours with photos. We will arrange a replacement or refund immediately.</p>
          </section>
        </div>
      </div>
      <Footer />
    </main>
  );
}
