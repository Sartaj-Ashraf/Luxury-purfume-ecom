# Heaven's Aroma E-Commerce Platform

A complete, production-grade Heaven's Aroma e-commerce platform with full-stack architecture.

## Project Structure

```
perfume-ecommerce/
├── backend/          # Node.js/Express API
│   ├── src/
│   │   ├── config/     # Database, email, cloudinary, razorpay
│   │   ├── models/     # Mongoose schemas
│   │   ├── controllers/# Business logic
│   │   ├── routes/     # API routes
│   │   ├── middleware/ # Auth, validation, error handling
│   │   ├── types/      # TypeScript types
│   │   └── utils/      # Seed data, helpers
│   └── package.json
│
└── frontend/         # Next.js 15 React App
    ├── src/
    │   ├── app/        # App Router pages
    │   ├── components/ # React components
    │   ├── store/      # Redux store
    │   ├── lib/        # API client, utilities
    │   └── types/      # TypeScript types
    └── package.json
```

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB
- Redis (optional)

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Configure your environment variables
npm run seed
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
# Create .env.local with API URL
npm run dev
```

## Features

### Customer Features
- Browse products with advanced filtering
- Product detail with image zoom, reviews, recommendations
- Shopping cart with coupon support
- Secure checkout with Razorpay
- Order tracking and history
- Wishlist management
- User dashboard with analytics
- Email notifications

### Admin Features
- Dashboard with sales analytics
- Product management (CRUD)
- Order management with status updates
- User management with role assignment
- Review moderation
- Coupon management
- Analytics and reporting

## Tech Stack

**Backend:** Node.js, Express, TypeScript, MongoDB, Mongoose, JWT, Razorpay, Cloudinary
**Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS v4, Redux Toolkit, TanStack Query

## License

MIT License
