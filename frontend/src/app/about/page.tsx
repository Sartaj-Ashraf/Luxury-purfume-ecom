import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Image from 'next/image';
import { Award, Users, Globe, Heart } from 'lucide-react';

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-black pt-32">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <h1 className="font-[family-name:var(--font-playfair)] text-4xl lg:text-5xl text-cream text-center mb-8">
          Our <span className="gold-text italic">Story</span>
        </h1>

        <div className="relative aspect-video rounded-lg overflow-hidden mb-12">
          <Image
            src="https://images.unsplash.com/photo-1594035910387-fea47794261f?w=1200"
            alt="Luxury Perfume Craftsmanship"
            fill
            className="object-cover"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
        </div>

        <div className="space-y-8 text-cream/70 leading-relaxed">
          <p className="text-lg">
            Founded in 2010, Luxury Perfume began as a small atelier in the heart of Mumbai, 
            driven by a singular vision: to bring the world&apos;s most exquisite fragrances to 
            discerning connoisseurs across India.
          </p>
          <p>
            Each fragrance in our collection is carefully curated from master perfumers in Grasse, 
            Dubai, and Mumbai. We source rare ingredients—from Bulgarian rose oil to aged oud wood—
            ensuring every bottle tells a story of heritage and artistry.
          </p>
          <p>
            Our commitment to authenticity means every product is sourced directly from brands 
            or their authorized distributors, complete with certificates of authenticity.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-16">
          {[
            { icon: Award, label: '14+ Years', desc: 'Of Excellence' },
            { icon: Users, label: '50,000+', desc: 'Happy Customers' },
            { icon: Globe, label: '20+', desc: 'Countries Sourced' },
            { icon: Heart, label: '100%', desc: 'Authentic Products' },
          ].map((stat) => (
            <div key={stat.label} className="text-center p-6 bg-black-light rounded-lg border border-gold/10">
              <stat.icon className="w-8 h-8 text-gold mx-auto mb-3" />
              <p className="text-cream font-bold text-xl">{stat.label}</p>
              <p className="text-cream/50 text-sm">{stat.desc}</p>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </main>
  );
}
