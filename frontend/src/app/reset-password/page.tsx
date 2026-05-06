'use client';

import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, Crown, CheckCircle, ArrowRight } from 'lucide-react';
import api from '@/lib/api';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import toast from 'react-hot-toast';

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    try {
      await api.put(`/auth/reset-password/${token}`, { password });
      setIsSubmitted(true);
      toast.success('Password reset successful');
      setTimeout(() => router.push('/login'), 2000);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to reset password');
    }
    setIsLoading(false);
  };

  if (!token) {
    return (
      <main className="min-h-screen bg-black pt-32">
        <Navbar />
        <div className="max-w-md mx-auto px-4 text-center py-24">
          <Crown className="w-12 h-12 text-gold mx-auto mb-4" />
          <h2 className="text-cream font-medium text-lg mb-2">Invalid Reset Link</h2>
          <p className="text-cream/50">The password reset link is invalid or has expired.</p>
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black pt-32">
      <Navbar />
      <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <Crown className="w-12 h-12 text-gold mx-auto mb-4" />
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl text-cream mb-2">
            New <span className="gold-text italic">Password</span>
          </h1>
          <p className="text-cream/50">Create a new password for your account</p>
        </motion.div>

        {isSubmitted ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center p-8 bg-black-light rounded-lg border border-gold/10"
          >
            <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <h2 className="text-cream font-medium text-lg mb-2">Password Reset Successful</h2>
            <p className="text-cream/50 text-sm">Your password has been updated. Redirecting to login...</p>
          </motion.div>
        ) : (
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            <div>
              <label className="block text-cream/60 text-sm mb-2">New Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-cream/30" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full pl-12 pr-12 py-3 bg-black-light border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold transition-colors"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-cream/30 hover:text-cream"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-cream/60 text-sm mb-2">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-cream/30" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  className="w-full pl-12 pr-4 py-3 bg-black-light border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold transition-colors"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 py-4 bg-gold text-black font-medium tracking-wider uppercase hover:bg-gold-light transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Resetting...' : 'Reset Password'}
              <ArrowRight className="w-5 h-5" />
            </button>
          </motion.form>
        )}
      </div>
      <Footer />
    </main>
  );
}
