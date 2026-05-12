import Link from 'next/link';
import { Crown, Mail, Phone, MapPin, Instagram, Facebook, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-black-light border-t border-gold/20">
      {/* Newsletter */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
          <div>
            <h3 className="font-[family-name:var(--font-playfair)] text-3xl lg:text-4xl gold-text mb-4">
              Join the Inner Circle
            </h3>
            <p className="text-cream/60 max-w-md">
              Subscribe to receive exclusive offers, early access to new collections, and fragrance tips from our experts.
            </p>
          </div>
          <div className="flex gap-3">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-6 py-4 bg-black border border-gold/30 text-cream placeholder:text-cream/40 focus:outline-none focus:border-gold transition-colors"
            />
            <button className="px-8 py-4 bg-gold text-black font-medium tracking-wider uppercase hover:bg-gold-light transition-colors">
              Subscribe
            </button>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Crown className="w-6 h-6 text-gold" />
              <span className="font-[family-name:var(--font-playfair)] text-xl font-bold gold-text">
                LUXURY
              </span>
            </div>
            <p className="text-cream/50 text-sm leading-relaxed mb-6">
              Crafting extraordinary fragrances since 2010. Each scent tells a story of passion, artistry, and the finest ingredients from around the world.
            </p>
            <div className="flex gap-4">
              <a href="#" className="p-2 text-cream/50 hover:text-gold transition-colors"><Instagram className="w-5 h-5" /></a>
              <a href="#" className="p-2 text-cream/50 hover:text-gold transition-colors"><Facebook className="w-5 h-5" /></a>
              <a href="#" className="p-2 text-cream/50 hover:text-gold transition-colors"><Twitter className="w-5 h-5" /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-gold font-medium tracking-wider uppercase text-sm mb-6">Explore</h4>
            <ul className="space-y-3">
              {['All Perfumes', 'Oud Collection', 'Gift Sets', 'New Arrivals', 'Best Sellers'].map((item) => (
                <li key={item}>
                  <Link href="/shop" className="text-cream/50 hover:text-gold transition-colors text-sm">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-gold font-medium tracking-wider uppercase text-sm mb-6">Support</h4>
            <ul className="space-y-3">
              {['Contact Us', 'FAQs', 'Shipping Info', 'Returns Policy', 'Track Order'].map((item) => (
                <li key={item}>
                  <Link href={`/${item.toLowerCase().replace(/\s+/g, '-')}`} className="text-cream/50 hover:text-gold transition-colors text-sm">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-gold font-medium tracking-wider uppercase text-sm mb-6">Contact</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-cream/50 text-sm">
                <MapPin className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <span>123 Fragrance Lane, Luxury District<br />Mumbai, Maharashtra 400001</span>
              </li>
              <li className="flex items-center gap-3 text-cream/50 text-sm">
                <Phone className="w-5 h-5 text-gold shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-3 text-cream/50 text-sm">
                <Mail className="w-5 h-5 text-gold shrink-0" />
                <span>support@luxuryperfume.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gold/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-cream/40 text-sm">
            © 2024 Heaven's Aroma. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy" className="text-cream/40 hover:text-gold text-sm transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="text-cream/40 hover:text-gold text-sm transition-colors">Terms of Service</Link>
            <Link href="/shipping" className="text-cream/40 hover:text-gold text-sm transition-colors">Shipping Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
