'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Play } from 'lucide-react';

const slides = [
  {
    image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=1920&q=90',
    title: 'The Art of',
    subtitle: 'Luxury Fragrance',
    description: 'Discover our exclusive collection of handcrafted perfumes, each telling a unique story of passion and artistry.',
    cta: 'Explore Collection',
    link: '/shop'
  },
  {
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=1920&q=90',
    title: 'Royal Oud',
    subtitle: 'Collection',
    description: 'Experience the depth and richness of our premium oud fragrances, sourced from the finest regions.',
    cta: 'Shop Oud',
    link: '/shop?fragranceType=oud'
  },
  {
    image: 'https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=1920&q=90',
    title: 'Floral',
    subtitle: 'Essence',
    description: 'Immerse yourself in the delicate beauty of our floral perfumes, crafted with rare botanical extracts.',
    cta: 'Discover Florals',
    link: '/shop?fragranceType=floral'
  }
];

export default function HeroSection() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative h-screen min-h-[700px] max-h-[1000px] overflow-hidden">
      {/* Background Images */}
      {slides.map((slide, index) => (
        <motion.div
          key={index}
          initial={false}
          animate={{
            opacity: currentSlide === index ? 1 : 0,
            scale: currentSlide === index ? 1 : 1.1
          }}
          transition={{ duration: 1.2, ease: 'easeInOut' }}
          className="absolute inset-0"
        >
          <Image
            src={slide.image}
            alt={slide.title}
            fill
            priority={index === 0}
            className="object-cover"
            sizes="100vw"
            quality={90}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/30" />
        </motion.div>
      ))}

      {/* Content */}
      <div className="relative z-10 h-full flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            {slides.map((slide, index) => (
              <motion.div
                key={index}
                initial={false}
                animate={{
                  opacity: currentSlide === index ? 1 : 0,
                  y: currentSlide === index ? 0 : 30
                }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className={currentSlide === index ? 'block' : 'hidden'}
              >
                <motion.p
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-gold tracking-[0.3em] uppercase text-sm mb-4"
                >
                  Heaven's Aroma Collection
                </motion.p>

                <h1 className="font-[family-name:var(--font-playfair)] text-5xl sm:text-6xl lg:text-7xl font-bold mb-2">
                  <span className="text-cream">{slide.title}</span>
                </h1>
                <h2 className="font-[family-name:var(--font-cormorant)] text-4xl sm:text-5xl lg:text-6xl gold-text italic mb-6">
                  {slide.subtitle}
                </h2>

                <p className="text-cream/70 text-lg leading-relaxed mb-8 max-w-lg">
                  {slide.description}
                </p>

                <div className="flex items-center gap-4 flex-wrap">
                  <Link
                    href={slide.link}
                    className="group flex items-center gap-3 px-8 py-4 bg-gold text-black font-medium tracking-wider uppercase hover:bg-gold-light transition-all duration-300"
                  >
                    {slide.cta}
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>

                  <button
                    onClick={() => setIsVideoPlaying(true)}
                    className="flex items-center gap-3 px-6 py-4 border border-gold/30 text-gold hover:bg-gold/10 transition-all duration-300"
                  >
                    <Play className="w-5 h-5" />
                    <span className="tracking-wider uppercase text-sm">Watch Story</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Slide Indicators */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`relative h-1 transition-all duration-500 ${
              currentSlide === index ? 'w-12 bg-gold' : 'w-6 bg-cream/30 hover:bg-cream/50'
            }`}
          >
            {currentSlide === index && (
              <motion.div
                layoutId="slide-progress"
                className="absolute inset-0 bg-gold"
                transition={{ duration: 6, ease: 'linear' }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Scroll Indicator */}
      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-8 right-8 z-20 hidden lg:block"
      >
        <ChevronDown className="w-6 h-6 text-cream/50" />
      </motion.div>
    </section>
  );
}
