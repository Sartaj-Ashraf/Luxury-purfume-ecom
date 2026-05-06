'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Crown, Loader2 } from 'lucide-react';
import api from '@/lib/api';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Invalid verification link');
      return;
    }

    const verify = async () => {
      try {
        await api.get(`/auth/verify-email/${token}`);
        setStatus('success');
        setMessage('Your email has been verified successfully!');
        setTimeout(() => router.push('/login'), 3000);
      } catch (error: any) {
        setStatus('error');
        setMessage(error.response?.data?.error || 'Verification failed');
      }
    };

    verify();
  }, [token, router]);

  return (
    <main className="min-h-screen bg-black pt-32">
      <Navbar />
      <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 pb-24 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 bg-black-light rounded-lg border border-gold/10"
        >
          <Crown className="w-12 h-12 text-gold mx-auto mb-6" />

          {status === 'loading' && (
            <>
              <Loader2 className="w-12 h-12 text-gold mx-auto mb-4 animate-spin" />
              <h2 className="text-cream font-medium text-lg mb-2">Verifying Email</h2>
              <p className="text-cream/50 text-sm">Please wait while we verify your email address...</p>
            </>
          )}

          {status === 'success' && (
            <>
              <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
              <h2 className="text-cream font-medium text-lg mb-2">Email Verified!</h2>
              <p className="text-cream/50 text-sm mb-4">{message}</p>
              <p className="text-cream/40 text-xs">Redirecting to login...</p>
            </>
          )}

          {status === 'error' && (
            <>
              <XCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
              <h2 className="text-cream font-medium text-lg mb-2">Verification Failed</h2>
              <p className="text-cream/50 text-sm">{message}</p>
            </>
          )}
        </motion.div>
      </div>
      <Footer />
    </main>
  );
}
