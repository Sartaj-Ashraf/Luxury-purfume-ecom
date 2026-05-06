import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';

const collections = [
  {
    name: 'Oud Collection',
    slug: 'oud',
    image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=800',
    description: 'Rich, woody, and deeply aromatic fragrances crafted from the finest oud wood.',
    count: 24
  },
  {
    name: 'Floral Essence',
    slug: 'floral',
    image: 'https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=800',
    description: 'Delicate and enchanting blooms captured in exquisite bottles.',
    count: 36
  },
  {
    name: 'Citrus Fresh',
    slug: 'citrus',
    image: 'https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?w=800',
    description: 'Vibrant, energizing fragrances with notes of bergamot and grapefruit.',
    count: 18
  },
  {
    name: 'Musk & Woods',
    slug: 'musk',
    image: 'https://images.unsplash.com/photo-1523293188086-b15e4af93641?w=800',
    description: 'Sensual and alluring warmth with deep woody undertones.',
    count: 22
  },
  {
    name: 'Gift Sets',
    slug: 'gift-sets',
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=800',
    description: 'Curated gift sets perfect for every occasion.',
    count: 12
  },
  {
    name: 'Limited Edition',
    slug: 'limited',
    image: 'https://images.unsplash.com/photo-1616949755610-8c9bbc08f138?w=800',
    description: 'Exclusive limited edition fragrances for collectors.',
    count: 8
  }
];

export default function CollectionsPage() {
  return (
    <main className="min-h-screen bg-black pt-32">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="font-[family-name:var(--font-playfair)] text-4xl lg:text-5xl text-cream mb-4">
            Our <span className="gold-text italic">Collections</span>
          </h1>
          <p className="text-cream/50 max-w-2xl mx-auto">
            Explore our curated collections, each telling a unique story through the art of perfumery.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {collections.map((collection, index) => (
            <motion.div
              key={collection.slug}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link href={`/shop?fragranceType=${collection.slug}`}>
                <div className="group relative aspect-[4/5] overflow-hidden rounded-lg">
                  <Image
                    src={collection.image}
                    alt={collection.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-8">
                    <h3 className="font-[family-name:var(--font-playfair)] text-2xl text-cream group-hover:text-gold transition-colors mb-2">
                      {collection.name}
                    </h3>
                    <p className="text-cream/60 text-sm mb-4 line-clamp-2">{collection.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-gold text-sm">{collection.count} Products</span>
                      <span className="px-4 py-2 bg-gold text-black text-xs font-medium tracking-wider uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                        Explore
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
      <Footer />
    </main>
  );
}
