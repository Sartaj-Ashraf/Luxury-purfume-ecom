'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function StorySection() {
  return (
    <section className="py-24 bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="relative aspect-[4/5] rounded-lg overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1616949755610-8c9bbc08f138?w=800"
                alt="Perfume craftsmanship"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </div>
            <div className="absolute -bottom-6 -right-6 w-48 h-48 border border-gold/30 rounded-lg hidden lg:block" />
            <div className="absolute -top-6 -left-6 w-32 h-32 border border-gold/20 rounded-lg hidden lg:block" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-gold tracking-[0.3em] uppercase text-sm">Our Story</span>
            <h2 className="font-[family-name:var(--font-playfair)] text-4xl lg:text-5xl text-cream mt-4 mb-6">
              Crafted with <span className="gold-text italic">Passion</span>
            </h2>
            <div className="space-y-4 text-cream/60 leading-relaxed">
              <p>
                Founded in 2010, Heaven's Aroma began as a small atelier in the heart of Mumbai, 
                driven by a singular vision: to bring the world's most exquisite fragrances to discerning 
                connoisseurs across India.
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
            <Link
              href="/about"
              className="inline-flex items-center gap-2 mt-8 text-gold hover:text-gold-light transition-colors tracking-wider uppercase text-sm group"
            >
              Read Our Full Story
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
