'use client';

import { motion } from 'framer-motion';
import { Shield, Truck, RotateCcw, Headphones, Award, Lock } from 'lucide-react';

const badges = [
  {
    icon: Shield,
    title: 'Authentic Guarantee',
    description: '100% genuine products sourced directly from brands'
  },
  {
    icon: Truck,
    title: 'Free Shipping',
    description: 'Complimentary delivery on orders above ₹3,000'
  },
  {
    icon: RotateCcw,
    title: 'Easy Returns',
    description: '30-day hassle-free return policy'
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    description: 'Dedicated customer service team'
  },
  {
    icon: Award,
    title: 'Premium Quality',
    description: 'Curated selection of finest fragrances'
  },
  {
    icon: Lock,
    title: 'Secure Payment',
    description: 'Encrypted transactions with Razorpay'
  }
];

export default function TrustBadges() {
  return (
    <section className="py-20 bg-black-light border-y border-gold/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          {badges.map((badge, index) => (
            <motion.div
              key={badge.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="text-center group"
            >
              <div className="inline-flex p-4 rounded-full bg-gold/10 group-hover:bg-gold/20 transition-colors mb-4">
                <badge.icon className="w-6 h-6 text-gold" />
              </div>
              <h3 className="text-cream font-medium text-sm mb-1">{badge.title}</h3>
              <p className="text-cream/40 text-xs leading-relaxed">{badge.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
