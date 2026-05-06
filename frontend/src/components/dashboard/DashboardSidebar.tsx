'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import {
  LayoutDashboard, ShoppingBag, Heart, MapPin, Settings,
  Star, Clock, ChevronRight
} from 'lucide-react';

const menuItems = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/orders', label: 'My Orders', icon: ShoppingBag },
  { href: '/dashboard/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/dashboard/addresses', label: 'Addresses', icon: MapPin },
  { href: '/dashboard/reviews', label: 'My Reviews', icon: Star },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <div className="lg:sticky lg:top-32 space-y-6">
      {/* User Card */}
      <div className="p-6 bg-black-light rounded-lg border border-gold/10">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-gold/20 flex items-center justify-center text-gold text-xl font-bold">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div>
            <p className="text-cream font-medium">{user?.name || 'User'}</p>
            <p className="text-cream/50 text-sm">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Menu */}
      <nav className="space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-gold/10 text-gold border border-gold/20'
                  : 'text-cream/60 hover:text-cream hover:bg-gold/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className="w-5 h-5" />
                <span className="text-sm">{item.label}</span>
              </div>
              <ChevronRight className={`w-4 h-4 ${isActive ? 'text-gold' : 'text-cream/20'}`} />
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
