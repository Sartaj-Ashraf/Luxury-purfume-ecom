import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-black pt-32">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <h1 className="font-[family-name:var(--font-playfair)] text-4xl text-cream mb-8">
          Privacy <span className="gold-text italic">Policy</span>
        </h1>
        <div className="space-y-6 text-cream/70 leading-relaxed">
          <section>
            <h2 className="text-cream font-medium text-lg mb-3">Information We Collect</h2>
            <p>We collect information you provide directly to us, including name, email address, phone number, shipping address, and payment information. We also collect browsing data and purchase history to improve your shopping experience.</p>
          </section>
          <section>
            <h2 className="text-cream font-medium text-lg mb-3">How We Use Your Information</h2>
            <p>We use your information to process orders, provide customer support, send promotional communications (with your consent), and improve our services. We do not sell your personal information to third parties.</p>
          </section>
          <section>
            <h2 className="text-cream font-medium text-lg mb-3">Data Security</h2>
            <p>We implement industry-standard security measures including SSL encryption, secure payment processing through Razorpay, and regular security audits to protect your data.</p>
          </section>
          <section>
            <h2 className="text-cream font-medium text-lg mb-3">Your Rights</h2>
            <p>You have the right to access, update, or delete your personal information. Contact us at privacy@luxuryperfume.com for any data-related requests.</p>
          </section>
        </div>
      </div>
      <Footer />
    </main>
  );
}
