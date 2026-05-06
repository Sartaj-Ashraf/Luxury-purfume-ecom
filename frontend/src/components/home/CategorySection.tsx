'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';

const categories = [
  {
    name: 'Oud',
    slug: 'oud',
    image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600',
    count: 24,
    description: 'Rich, woody, and deeply aromatic'
  },
  {
    name: 'Floral',
    slug: 'floral',
    image: 'https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=600',
    count: 36,
    description: 'Delicate and enchanting blooms'
  },
  {
    name: 'Citrus',
    slug: 'citrus',
    image: 'https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?w=600',
    count: 18,
    description: 'Fresh, vibrant, and energizing'
  },
  {
    name: 'Musk',
    slug: 'musk',
    image: 'https://images.unsplash.com/photo-1523293188086-b15e4af93641?w=600',
    count: 15,
    description: 'Sensual and alluring warmth'
  },
  {
    name: 'Woody',
    slug: 'woody',
    image: 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?w=600',
    count: 22,
    description: 'Earthy and sophisticated'
  },
  {
    name: 'Gift Sets',
    slug: 'gift-sets',
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=600',
    count: 12,
    description: 'Perfect presents for loved ones'
  }
];

export default function CategorySection() {
  return (
    <section className="py-24 bg-black-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-gold tracking-[0.3em] uppercase text-sm">Browse by</span>
          <h2 className="font-[family-name:var(--font-playfair)] text-4xl lg:text-5xl text-cream mt-2">
            Fragrance <span className="gold-text italic">Categories</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category, index) => (
            <motion.div
              key={category.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Link href={`/shop?fragranceType=${category.slug}`}>
                <div className="group relative aspect-[4/3] overflow-hidden rounded-lg">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-[family-name:var(--font-playfair)] text-2xl text-cream group-hover:text-gold transition-colors">
                          {category.name}
                        </h3>
                        <p className="text-cream/60 text-sm mt-1">{category.description}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-gold font-bold text-lg">{category.count}</span>
                        <p className="text-cream/40 text-xs">Products</p>
                      </div>
                    </div>
                  </div>

                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="px-3 py-1 bg-gold text-black text-xs font-medium tracking-wider uppercase rounded">
                      Explore
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
