'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, ArrowRight, Check } from 'lucide-react';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubmitted(true);
      setTimeout(() => {
        setIsSubmitted(false);
        setEmail('');
      }, 3000);
    }
  };

  return (
    <section className="py-24 bg-black-light relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-gold rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-gold rounded-full blur-3xl" />
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Mail className="w-12 h-12 text-gold mx-auto mb-6" />
          <h2 className="font-[family-name:var(--font-playfair)] text-3xl lg:text-4xl text-cream mb-4">
            Join the <span className="gold-text italic">Inner Circle</span>
          </h2>
          <p className="text-cream/50 mb-8 max-w-lg mx-auto">
            Subscribe to receive exclusive offers, early access to new collections, 
            and fragrance tips from our experts.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 px-6 py-4 bg-black border border-gold/30 text-cream placeholder:text-cream/40 focus:outline-none focus:border-gold transition-colors"
              required
            />
            <button
              type="submit"
              disabled={isSubmitted}
              className={`px-8 py-4 font-medium tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-2 ${
                isSubmitted
                  ? 'bg-green-600 text-white'
                  : 'bg-gold text-black hover:bg-gold-light'
              }`}
            >
              {isSubmitted ? (
                <>
                  <Check className="w-5 h-5" /> Subscribed
                </>
              ) : (
                <>
                  Subscribe <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
