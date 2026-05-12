# Heaven's Aroma - Frontend

A production-grade Heaven's Aroma e-commerce platform built with Next.js 15, React 19, TypeScript, and Tailwind CSS v4.

## Features

- **Modern Architecture**: Next.js 15 App Router with React Server Components
- **Luxury Design**: Dark theme with gold accents, inspired by high-end fragrance brands
- **Responsive**: Fully responsive across all devices
- **Performance**: Image optimization, lazy loading, and code splitting
- **State Management**: Redux Toolkit for global state, React Query for server state
- **Authentication**: JWT-based auth with Google OAuth support
- **Payment**: Razorpay integration for secure payments
- **Animations**: Framer Motion for smooth transitions

## Tech Stack

- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4 (CSS-first configuration)
- Redux Toolkit
- TanStack Query (React Query)
- Framer Motion
- Lucide React
- Recharts

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start
```

## Environment Variables

Create a `.env.local` file:

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id
```

## Project Structure

```
src/
  app/           # Next.js App Router pages
  components/    # React components
    layout/      # Navbar, Footer
    home/        # Homepage sections
    shop/        # Shop page components
    product/     # Product detail components
    auth/        # Auth components
    cart/        # Cart components
    dashboard/   # Dashboard components
    admin/       # Admin panel components
  store/         # Redux store and slices
  lib/           # Utilities and API client
  types/         # TypeScript types
  hooks/         # Custom React hooks
```
