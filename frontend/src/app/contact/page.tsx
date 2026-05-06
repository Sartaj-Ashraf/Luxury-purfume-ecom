'use client';

import { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Mail, Phone, MapPin, Send, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Message sent! We will get back to you soon.');
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <main className="min-h-screen bg-black pt-32">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <h1 className="font-[family-name:var(--font-playfair)] text-4xl lg:text-5xl text-cream text-center mb-4">
          Get in <span className="gold-text italic">Touch</span>
        </h1>
        <p className="text-cream/50 text-center max-w-2xl mx-auto mb-16">
          Have questions about our fragrances? We&apos;re here to help you find your perfect scent.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div className="space-y-8">
            <div className="p-6 bg-black-light rounded-lg border border-gold/10">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-gold/10 rounded-lg"><Mail className="w-5 h-5 text-gold" /></div>
                <div>
                  <h3 className="text-cream font-medium mb-1">Email Us</h3>
                  <p className="text-cream/50 text-sm">support@luxuryperfume.com</p>
                  <p className="text-cream/50 text-sm">orders@luxuryperfume.com</p>
                </div>
              </div>
            </div>
            <div className="p-6 bg-black-light rounded-lg border border-gold/10">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-gold/10 rounded-lg"><Phone className="w-5 h-5 text-gold" /></div>
                <div>
                  <h3 className="text-cream font-medium mb-1">Call Us</h3>
                  <p className="text-cream/50 text-sm">+91 98765 43210</p>
                  <p className="text-cream/50 text-sm">+91 98765 43211</p>
                </div>
              </div>
            </div>
            <div className="p-6 bg-black-light rounded-lg border border-gold/10">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-gold/10 rounded-lg"><MapPin className="w-5 h-5 text-gold" /></div>
                <div>
                  <h3 className="text-cream font-medium mb-1">Visit Us</h3>
                  <p className="text-cream/50 text-sm">123 Fragrance Lane, Luxury District</p>
                  <p className="text-cream/50 text-sm">Mumbai, Maharashtra 400001</p>
                </div>
              </div>
            </div>
            <div className="p-6 bg-black-light rounded-lg border border-gold/10">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-gold/10 rounded-lg"><Clock className="w-5 h-5 text-gold" /></div>
                <div>
                  <h3 className="text-cream font-medium mb-1">Business Hours</h3>
                  <p className="text-cream/50 text-sm">Mon - Sat: 10:00 AM - 8:00 PM</p>
                  <p className="text-cream/50 text-sm">Sunday: 11:00 AM - 6:00 PM</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <form onSubmit={handleSubmit} className="p-8 bg-black-light rounded-lg border border-gold/10 space-y-6">
            <h3 className="font-[family-name:var(--font-playfair)] text-xl text-cream">Send a Message</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Your Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                required
              />
              <input
                type="email"
                placeholder="Your Email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                required
              />
            </div>
            <input
              type="text"
              placeholder="Subject"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
              required
            />
            <textarea
              placeholder="Your Message"
              rows={5}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold resize-none"
              required
            />
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-3 py-4 bg-gold text-black font-medium tracking-wider uppercase hover:bg-gold-light transition-colors"
            >
              <Send className="w-5 h-5" /> Send Message
            </button>
          </form>
        </div>
      </div>
      <Footer />
    </main>
  );
}
