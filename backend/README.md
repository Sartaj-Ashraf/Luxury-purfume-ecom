# Heaven's Aroma - Backend

Production-grade Node.js/Express API for Heaven's Aroma e-commerce platform.

## Features

- **RESTful API**: Clean, well-documented API endpoints
- **Authentication**: JWT tokens, Google OAuth, email verification
- **Security**: Helmet, rate limiting, CORS, input validation
- **Database**: MongoDB with Mongoose ODM
- **Payments**: Razorpay integration with webhook support
- **Email**: Nodemailer with SMTP for transactional emails
- **File Uploads**: Cloudinary for image storage
- **Analytics**: Event tracking and reporting
- **Caching**: Redis support for performance

## Tech Stack

- Node.js 18+
- Express.js
- TypeScript
- MongoDB + Mongoose
- JWT Authentication
- Razorpay
- Cloudinary
- Nodemailer
- Redis (optional)
- Winston Logger

## Getting Started

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your credentials

# Seed database
npm run seed

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/verify-email/:token` - Verify email
- `POST /api/auth/forgot-password` - Request password reset
- `PUT /api/auth/reset-password/:token` - Reset password
- `POST /api/auth/google` - Google OAuth
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - List products with filters
- `GET /api/products/:slug` - Get single product
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)
- `POST /api/products/:id/reviews` - Add review
- `GET /api/products/:id/reviews` - Get reviews

### Cart
- `GET /api/cart` - Get cart
- `POST /api/cart` - Add to cart
- `PUT /api/cart/:itemId` - Update quantity
- `DELETE /api/cart/:itemId` - Remove item
- `POST /api/cart/coupon` - Apply coupon

### Orders
- `POST /api/orders/create-payment` - Create Razorpay order
- `POST /api/orders/verify-payment` - Verify payment
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/cancel` - Cancel order
- `POST /api/orders/:id/return` - Request return

### Admin
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/users` - List users
- `GET /api/admin/products` - List all products
- `GET /api/admin/orders` - List all orders
- `GET /api/admin/reviews` - List all reviews
- `POST /api/admin/coupons` - Create coupon

## Database Schema

### Collections
- Users (with addresses, wishlist)
- Products (with variants, reviews, ratings)
- Carts (with items, coupons)
- Orders (with items, status history, returns)
- Coupons (with usage tracking)
- Wishlists
- Analytics (with TTL)
- Notifications
