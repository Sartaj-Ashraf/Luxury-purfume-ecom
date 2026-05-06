'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { logout } from '@/store/authSlice';
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  ChevronDown,
  LogOut,
  Settings,
  Package,
  Crown,
} from 'lucide-react';
import SearchBar from '@/components/SearchBar';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const pathname = usePathname();
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { itemCount } = useSelector((state: RootState) => state.cart);
  const { items: wishlistItems } = useSelector((state: RootState) => state.wishlist);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/shop', label: 'Shop' },
    { href: '/collections', label: 'Collections' },
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
  ];

  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled
            ? 'bg-black/95 backdrop-blur-md border-b border-gold/20 shadow-lg'
            : 'bg-transparent'
        }`}
      >
        {/* Top Bar */}
        <div className="bg-gold/10 border-b border-gold/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5">
            <div className="flex justify-between items-center text-xs text-gold-muted tracking-wider">
              <span className="hidden sm:inline">Free shipping on orders above ₹3,000</span>
              <span className="hidden md:inline">Authentic Luxury Fragrances</span>
              <div className="flex gap-4">
                <span>+91 98765 43210</span>
                <span className="hidden sm:inline">support@luxuryperfume.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Navbar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <Crown className="w-7 h-7 text-gold group-hover:scale-110 transition-transform" />
              <div className="flex flex-col">
                <span className="font-[family-name:var(--font-playfair)] text-xl lg:text-2xl font-bold gold-text tracking-wider">
                  LUXURY
                </span>
                <span className="text-[10px] tracking-[0.3em] text-gold-muted -mt-1 uppercase">
                  Perfume
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative text-sm tracking-widest uppercase transition-colors duration-300 ${
                    pathname === link.href
                      ? 'text-gold'
                      : 'text-cream/70 hover:text-gold'
                  }`}
                >
                  {link.label}
                  {pathname === link.href && (
                    <motion.div
                      layoutId="navbar-indicator"
                      className="absolute -bottom-1 left-0 right-0 h-px bg-gold"
                    />
                  )}
                </Link>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 lg:gap-5">
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="p-2 text-cream/70 hover:text-gold transition-colors"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              <Link href="/wishlist" className="relative p-2 text-cream/70 hover:text-gold transition-colors">
                <Heart className="w-5 h-5" />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-gold text-black text-[10px] font-bold rounded-full flex items-center justify-center">
                    {wishlistItems.length}
                  </span>
                )}
              </Link>

              <Link href="/cart" className="relative p-2 text-cream/70 hover:text-gold transition-colors">
                <ShoppingBag className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-gold text-black text-[10px] font-bold rounded-full flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </Link>

              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2 p-2 text-cream/70 hover:text-gold transition-colors"
                  >
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full border border-gold/30" />
                    ) : (
                      <User className="w-5 h-5" />
                    )}
                    <ChevronDown className={`w-4 h-4 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {isProfileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-2 w-56 glass rounded-lg overflow-hidden shadow-xl"
                      >
                        <div className="p-4 border-b border-gold/20">
                          <p className="font-medium text-cream">{user?.name}</p>
                          <p className="text-xs text-gold-muted">{user?.email}</p>
                        </div>
                        <div className="py-2">
                          <Link href="/dashboard" className="flex items-center gap-3 px-4 py-2 text-sm text-cream/80 hover:text-gold hover:bg-gold/5 transition-colors">
                            <Package className="w-4 h-4" /> Dashboard
                          </Link>
                          <Link href="/dashboard/orders" className="flex items-center gap-3 px-4 py-2 text-sm text-cream/80 hover:text-gold hover:bg-gold/5 transition-colors">
                            <ShoppingBag className="w-4 h-4" /> Orders
                          </Link>
                          <Link href="/dashboard/settings" className="flex items-center gap-3 px-4 py-2 text-sm text-cream/80 hover:text-gold hover:bg-gold/5 transition-colors">
                            <Settings className="w-4 h-4" /> Settings
                          </Link>
                          {isAdmin && (
                            <Link href="/admin" className="flex items-center gap-3 px-4 py-2 text-sm text-gold hover:bg-gold/5 transition-colors">
                              <Crown className="w-4 h-4" /> Admin Panel
                            </Link>
                          )}
                          <button
                            onClick={() => {
                              dispatch(logout());
                              setIsProfileOpen(false);
                            }}
                            className="flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-colors w-full"
                          >
                            <LogOut className="w-4 h-4" /> Sign Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm tracking-wider uppercase border border-gold/30 text-gold hover:bg-gold hover:text-black transition-all duration-300"
                >
                  <User className="w-4 h-4" />
                  Sign In
                </Link>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 text-cream/70 hover:text-gold transition-colors"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <AnimatePresence>
          {isSearchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
                <SearchBar onClose={() => setIsSearchOpen(false)} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed inset-0 z-40 bg-black/98 lg:hidden"
          >
            <div className="flex flex-col items-center justify-center h-full gap-8">
              {navLinks.map((link, index) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`text-2xl tracking-widest uppercase font-[family-name:var(--font-playfair)] ${
                      pathname === link.href ? 'text-gold' : 'text-cream/70 hover:text-gold'
                    }`}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              {!isAuthenticated && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <Link
                    href="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="px-8 py-3 border border-gold text-gold hover:bg-gold hover:text-black transition-all duration-300 tracking-widest uppercase"
                  >
                    Sign In
                  </Link>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
