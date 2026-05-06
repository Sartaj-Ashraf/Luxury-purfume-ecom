import mongoose from 'mongoose';
import { User, Product, Coupon } from '../models';
import connectDB from '../config/database';
import { logger } from '../config/logger';
import dotenv from 'dotenv';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Coupon.deleteMany({});

    // Create admin user
    const admin = await User.create({
      name: 'Admin',
      email: process.env.ADMIN_EMAIL || 'admin@luxuryperfume.com',
      password: process.env.ADMIN_PASSWORD || 'admin123',
      role: 'superadmin',
      isEmailVerified: true
    });

    logger.info('Admin created:', admin.email);

    // Create sample products
    const products = [
      {
        name: 'Royal Oud Imperial',
        slug: 'royal-oud-imperial',
        description: 'A majestic blend of rare oud wood, saffron, and amber. This exquisite fragrance captures the essence of Middle Eastern royalty with deep woody notes and a warm, lingering finish. Perfect for evening wear and special occasions.',
        price: 12999,
        discountPrice: 10999,
        images: [
          'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=800',
          'https://images.unsplash.com/photo-1541643600914-78b084683601?w=800'
        ],
        category: 'perfumes',
        subcategory: 'oud',
        fragranceType: 'oud',
        tags: ['oud', 'luxury', 'evening', 'unisex', 'premium'],
        stock: 50,
        variants: [
          { size: '50ml', price: 12999, discountPrice: 10999, stock: 20, sku: 'ROI-50' },
          { size: '100ml', price: 18999, discountPrice: 15999, stock: 15, sku: 'ROI-100' }
        ],
        sku: 'ROI-50',
        brand: 'Imperial Collection',
        volume: '50ml',
        gender: 'unisex',
        concentration: 'edp',
        notes: {
          top: ['Saffron', 'Nutmeg', 'Lime'],
          middle: ['Oud Wood', 'Cedar', 'Patchouli'],
          base: ['Amber', 'Musk', 'Vanilla']
        },
        ingredients: ['Alcohol Denat.', 'Parfum', 'Aqua', 'Oud Extract', 'Saffron Oil'],
        countryOfOrigin: 'UAE',
        yearReleased: 2023,
        isFeatured: true,
        isBestSeller: true
      },
      {
        name: 'Midnight Rose Noir',
        slug: 'midnight-rose-noir',
        description: 'An enchanting floral masterpiece combining Bulgarian rose, blackcurrant, and dark chocolate. A sophisticated feminine fragrance that evolves from bright floral to deep, sensual warmth.',
        price: 8999,
        discountPrice: 7499,
        images: [
          'https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=800',
          'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=800'
        ],
        category: 'perfumes',
        subcategory: 'floral',
        fragranceType: 'floral',
        tags: ['rose', 'floral', 'feminine', 'romantic', 'evening'],
        stock: 75,
        variants: [
          { size: '50ml', price: 8999, discountPrice: 7499, stock: 30, sku: 'MRN-50' },
          { size: '100ml', price: 12999, discountPrice: 10999, stock: 25, sku: 'MRN-100' }
        ],
        sku: 'MRN-50',
        brand: 'Noir Essence',
        volume: '50ml',
        gender: 'women',
        concentration: 'edp',
        notes: {
          top: ['Bulgarian Rose', 'Blackcurrant', 'Pink Pepper'],
          middle: ['Dark Chocolate', 'Jasmine', 'Peony'],
          base: ['Sandalwood', 'Amber', 'White Musk']
        },
        ingredients: ['Alcohol Denat.', 'Parfum', 'Aqua', 'Rose Extract', 'Blackcurrant Oil'],
        countryOfOrigin: 'France',
        yearReleased: 2024,
        isFeatured: true
      },
      {
        name: 'Citrus Vert Supreme',
        slug: 'citrus-vert-supreme',
        description: 'A vibrant burst of Mediterranean citrus with bergamot, grapefruit, and green tea. Fresh, invigorating, and perfect for daytime wear. A modern classic that energizes and uplifts.',
        price: 6499,
        discountPrice: null,
        images: [
          'https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?w=800',
          'https://images.unsplash.com/photo-1616949755610-8c9bbc08f138?w=800'
        ],
        category: 'perfumes',
        subcategory: 'citrus',
        fragranceType: 'citrus',
        tags: ['citrus', 'fresh', 'daytime', 'summer', 'unisex'],
        stock: 100,
        variants: [
          { size: '50ml', price: 6499, stock: 40, sku: 'CVS-50' },
          { size: '100ml', price: 9499, stock: 35, sku: 'CVS-100' }
        ],
        sku: 'CVS-50',
        brand: 'Vert Collection',
        volume: '50ml',
        gender: 'unisex',
        concentration: 'edt',
        notes: {
          top: ['Bergamot', 'Grapefruit', 'Lemon'],
          middle: ['Green Tea', 'Neroli', 'Mint'],
          base: ['Cedar', 'White Musk', 'Vetiver']
        },
        ingredients: ['Alcohol Denat.', 'Parfum', 'Aqua', 'Bergamot Oil', 'Grapefruit Extract'],
        countryOfOrigin: 'Italy',
        yearReleased: 2024
      },
      {
        name: 'Sultan Musk Elixir',
        slug: 'sultan-musk-elixir',
        description: 'Pure white musk blended with precious woods and oriental spices. A timeless masculine fragrance that commands attention with its clean yet powerful presence.',
        price: 15999,
        discountPrice: 13999,
        images: [
          'https://images.unsplash.com/photo-1523293188086-b15e4af93641?w=800',
          'https://images.unsplash.com/photo-1592914610354-fd354ea45e48?w=800'
        ],
        category: 'perfumes',
        subcategory: 'musk',
        fragranceType: 'musk',
        tags: ['musk', 'woody', 'masculine', 'oriental', 'premium'],
        stock: 30,
        variants: [
          { size: '50ml', price: 15999, discountPrice: 13999, stock: 15, sku: 'SME-50' },
          { size: '100ml', price: 22999, discountPrice: 19999, stock: 10, sku: 'SME-100' }
        ],
        sku: 'SME-50',
        brand: 'Sultan Fragrances',
        volume: '50ml',
        gender: 'men',
        concentration: 'parfum',
        notes: {
          top: ['Cardamom', 'Saffron', 'Bergamot'],
          middle: ['White Musk', 'Sandalwood', 'Leather'],
          base: ['Amber', 'Oud', 'Tonka Bean']
        },
        ingredients: ['Alcohol Denat.', 'Parfum', 'Aqua', 'Musk Extract', 'Sandalwood Oil'],
        countryOfOrigin: 'Saudi Arabia',
        yearReleased: 2023,
        isBestSeller: true
      },
      {
        name: 'Amber Wood Reserve',
        slug: 'amber-wood-reserve',
        description: 'Rich amber combined with aged oak and warm spices. A sophisticated woody fragrance that evokes the feeling of an ancient library filled with leather-bound books and exotic treasures.',
        price: 11499,
        discountPrice: 9999,
        images: [
          'https://images.unsplash.com/photo-1615634260167-c8cdede054de?w=800',
          'https://images.unsplash.com/photo-1590736969955-71cc94901144?w=800'
        ],
        category: 'perfumes',
        subcategory: 'woody',
        fragranceType: 'woody',
        tags: ['woody', 'amber', 'spicy', 'unisex', 'sophisticated'],
        stock: 45,
        variants: [
          { size: '50ml', price: 11499, discountPrice: 9999, stock: 20, sku: 'AWR-50' },
          { size: '100ml', price: 16499, discountPrice: 14499, stock: 15, sku: 'AWR-100' }
        ],
        sku: 'AWR-50',
        brand: 'Reserve Collection',
        volume: '50ml',
        gender: 'unisex',
        concentration: 'edp',
        notes: {
          top: ['Pink Pepper', 'Cinnamon', 'Bergamot'],
          middle: ['Amber', 'Oak', 'Cedar'],
          base: ['Sandalwood', 'Vanilla', 'Leather']
        },
        ingredients: ['Alcohol Denat.', 'Parfum', 'Aqua', 'Amber Extract', 'Oak Wood Oil'],
        countryOfOrigin: 'France',
        yearReleased: 2024
      },
      {
        name: 'Oriental Spice Journey',
        slug: 'oriental-spice-journey',
        description: 'An exotic voyage through the spice routes with cinnamon, clove, and exotic resins. Warm, spicy, and utterly captivating. Perfect for those who dare to stand out.',
        price: 7999,
        discountPrice: 6999,
        images: [
          'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=800',
          'https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=800'
        ],
        category: 'perfumes',
        subcategory: 'spicy',
        fragranceType: 'spicy',
        tags: ['spicy', 'oriental', 'warm', 'winter', 'unisex'],
        stock: 60,
        variants: [
          { size: '50ml', price: 7999, discountPrice: 6999, stock: 25, sku: 'OSJ-50' },
          { size: '100ml', price: 11499, discountPrice: 9999, stock: 20, sku: 'OSJ-100' }
        ],
        sku: 'OSJ-50',
        brand: 'Journey Collection',
        volume: '50ml',
        gender: 'unisex',
        concentration: 'edp',
        notes: {
          top: ['Cinnamon', 'Clove', 'Star Anise'],
          middle: ['Myrrh', 'Incense', 'Rose'],
          base: ['Amber', 'Vanilla', 'Sandalwood']
        },
        ingredients: ['Alcohol Denat.', 'Parfum', 'Aqua', 'Cinnamon Oil', 'Myrrh Extract'],
        countryOfOrigin: 'India',
        yearReleased: 2024
      }
    ];

    await Product.insertMany(products);
    logger.info(`${products.length} products seeded`);

    // Create sample coupons
    const coupons = [
      {
        code: 'WELCOME20',
        type: 'percentage',
        value: 20,
        minOrderAmount: 2000,
        maxDiscount: 2000,
        usageLimit: 100,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        isActive: true
      },
      {
        code: 'LUXURY500',
        type: 'fixed',
        value: 500,
        minOrderAmount: 3000,
        usageLimit: 200,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        isActive: true
      }
    ];

    await Coupon.insertMany(coupons);
    logger.info(`${coupons.length} coupons seeded`);

    logger.info('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    logger.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
