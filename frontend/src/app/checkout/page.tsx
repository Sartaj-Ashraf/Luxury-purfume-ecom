'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  CreditCard, Truck, MapPin, ChevronRight, Check, AlertCircle,
  Shield, Clock, Package
} from 'lucide-react';
import api from '@/lib/api';
import { RootState } from '@/store';
import { fetchCart } from '@/store/cartSlice';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import toast from 'react-hot-toast';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { cart, isLoading: cartLoading } = useSelector((state: RootState) => state.cart);
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [shippingAddress, setShippingAddress] = useState({
    fullName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });
  const razorpayScriptRef = useRef<HTMLScriptElement | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart() as any);
    }
  }, [dispatch, isAuthenticated]);

  // Load Razorpay script
  useEffect(() => {
    if (!window.Razorpay) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
      razorpayScriptRef.current = script;
    }
    return () => {
      if (razorpayScriptRef.current) {
        document.body.removeChild(razorpayScriptRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (user?.addresses && user.addresses.length > 0 && !selectedAddress) {
      const defaultAddr = user.addresses.find((a: any) => a.isDefault) || user.addresses[0];
      setSelectedAddress(defaultAddr._id);
      setShippingAddress({
        fullName: defaultAddr.fullName,
        phone: defaultAddr.phone,
        addressLine1: defaultAddr.addressLine1,
        addressLine2: defaultAddr.addressLine2 || '',
        city: defaultAddr.city,
        state: defaultAddr.state,
        postalCode: defaultAddr.postalCode,
        country: defaultAddr.country,
      });
    }
  }, [user, selectedAddress]);

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-black pt-32">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 text-center py-24">
          <AlertCircle className="w-16 h-16 text-cream/20 mx-auto mb-4" />
          <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream mb-2">Please Sign In</h2>
          <p className="text-cream/50 mb-6">Sign in to proceed with checkout</p>
          <button onClick={() => router.push('/login')} className="px-8 py-3 bg-gold text-black font-medium tracking-wider uppercase hover:bg-gold-light transition-colors">
            Sign In
          </button>
        </div>
        <Footer />
      </main>
    );
  }

  if (cartLoading) {
    return (
      <main className="min-h-screen bg-black pt-32">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4">
          <div className="h-screen shimmer-bg rounded-lg" />
        </div>
        <Footer />
      </main>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <main className="min-h-screen bg-black pt-32">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 text-center py-24">
          <Package className="w-16 h-16 text-cream/20 mx-auto mb-4" />
          <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream mb-2">Your Cart is Empty</h2>
          <p className="text-cream/50 mb-6">Add some products to proceed with checkout</p>
          <button onClick={() => router.push('/shop')} className="px-8 py-3 bg-gold text-black font-medium tracking-wider uppercase hover:bg-gold-light transition-colors">
            Continue Shopping
          </button>
        </div>
        <Footer />
      </main>
    );
  }

  const handleCreateOrder = async () => {
    if (!shippingAddress.fullName || !shippingAddress.phone || !shippingAddress.addressLine1 || !shippingAddress.city || !shippingAddress.state || !shippingAddress.postalCode) {
      toast.error('Please fill in all required address fields');
      return;
    }

    setIsProcessing(true);
    try {
      // Create payment order
      const response = await api.post('/orders/create-payment', {
        shippingAddress,
        billingAddress: shippingAddress,
        couponCode: cart.coupon,
      });

      const { razorpayOrderId, amount, key, orderDetails } = response.data.data;

      // Initialize Razorpay
      const options = {
        key,
        amount: amount * 100,
        currency: 'INR',
        name: 'Luxury Perfume',
        description: `Order for ${cart.items.length} items`,
        order_id: razorpayOrderId,
        handler: async function (response: any) {
          try {
            const verifyResponse = await api.post('/orders/verify-payment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderDetails,
            });

            if (verifyResponse.data.success) {
              toast.success('Payment successful!');
              router.push(`/dashboard/orders/${verifyResponse.data.data._id}`);
            }
          } catch (error: any) {
            toast.error(error.response?.data?.error || 'Payment verification failed');
          }
        },
        prefill: {
          name: user?.name || shippingAddress.fullName,
          email: user?.email || '',
          contact: shippingAddress.phone,
        },
        theme: {
          color: '#d4af37',
        },
        modal: {
          ondismiss: function() {
            setIsProcessing(false);
            toast.error('Payment cancelled');
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', function (response: any) {
        toast.error(response.error.description || 'Payment failed');
        setIsProcessing(false);
      });
      razorpay.open();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create order');
      setIsProcessing(false);
    }
  };

  const steps = [
    { id: 1, label: 'Shipping', icon: MapPin },
    { id: 2, label: 'Review', icon: Check },
    { id: 3, label: 'Payment', icon: CreditCard },
  ];

  return (
    <main className="min-h-screen bg-black pt-32">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl lg:text-4xl text-cream mb-8">
          Secure <span className="gold-text italic">Checkout</span>
        </h1>

        {/* Stepper */}
        <div className="flex items-center justify-center mb-12">
          {steps.map((s, index) => (
            <div key={s.id} className="flex items-center">
              <div className={`flex items-center gap-2 px-4 py-2 ${
                step >= s.id ? 'text-gold' : 'text-cream/30'
              }`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${
                  step >= s.id ? 'border-gold bg-gold/10' : 'border-cream/20'
                }`}>
                  {step > s.id ? <Check className="w-4 h-4" /> : <s.icon className="w-4 h-4" />}
                </div>
                <span className="text-sm tracking-wider uppercase hidden sm:inline">{s.label}</span>
              </div>
              {index < steps.length - 1 && (
                <ChevronRight className={`w-5 h-5 mx-2 ${step > s.id ? 'text-gold' : 'text-cream/20'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {step === 1 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                {/* Saved Addresses */}
                {user?.addresses && user.addresses.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-cream font-medium">Select Saved Address</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {user.addresses.map((addr: any) => (
                        <button
                          key={addr._id}
                          onClick={() => {
                            setSelectedAddress(addr._id);
                            setShippingAddress({
                              fullName: addr.fullName,
                              phone: addr.phone,
                              addressLine1: addr.addressLine1,
                              addressLine2: addr.addressLine2 || '',
                              city: addr.city,
                              state: addr.state,
                              postalCode: addr.postalCode,
                              country: addr.country,
                            });
                          }}
                          className={`p-4 border rounded-lg text-left transition-all ${
                            selectedAddress === addr._id
                              ? 'border-gold bg-gold/5'
                              : 'border-gold/10 hover:border-gold/30'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-cream font-medium text-sm">{addr.label}</span>
                            {addr.isDefault && <span className="text-gold text-xs">Default</span>}
                          </div>
                          <p className="text-cream/50 text-sm">{addr.fullName}</p>
                          <p className="text-cream/50 text-sm">{addr.addressLine1}</p>
                          <p className="text-cream/50 text-sm">{addr.city}, {addr.state} {addr.postalCode}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* New Address Form */}
                <div className="p-6 bg-black-light rounded-lg border border-gold/10 space-y-4">
                  <h3 className="text-cream font-medium">Shipping Address</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Full Name *"
                      value={shippingAddress.fullName}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
                      className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                    />
                    <input
                      type="tel"
                      placeholder="Phone Number *"
                      value={shippingAddress.phone}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                      className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Address Line 1 *"
                    value={shippingAddress.addressLine1}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, addressLine1: e.target.value })}
                    className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                  />
                  <input
                    type="text"
                    placeholder="Address Line 2 (Optional)"
                    value={shippingAddress.addressLine2}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, addressLine2: e.target.value })}
                    className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <input
                      type="text"
                      placeholder="City *"
                      value={shippingAddress.city}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                      className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                    />
                    <input
                      type="text"
                      placeholder="State *"
                      value={shippingAddress.state}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                      className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                    />
                    <input
                      type="text"
                      placeholder="PIN Code *"
                      value={shippingAddress.postalCode}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                      className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                    />
                    <input
                      type="text"
                      placeholder="Country"
                      value={shippingAddress.country}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })}
                      className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>

                <button
                  onClick={() => setStep(2)}
                  className="w-full py-4 bg-gold text-black font-medium tracking-wider uppercase hover:bg-gold-light transition-colors"
                >
                  Continue to Review
                </button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="p-6 bg-black-light rounded-lg border border-gold/10">
                  <h3 className="text-cream font-medium mb-4">Order Items</h3>
                  <div className="space-y-4">
                    {cart.items.map((item: any) => (
                      <div key={item._id} className="flex gap-4">
                        <div className="relative w-20 h-20 rounded-lg overflow-hidden shrink-0">
                          <Image src={item.product.images[0]} alt={item.product.name} fill className="object-cover" sizes="80px" />
                        </div>
                        <div className="flex-1">
                          <p className="text-cream font-medium">{item.product.name}</p>
                          <p className="text-cream/50 text-sm">{item.product.brand}</p>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-cream/60 text-sm">Qty: {item.quantity}</span>
                            <span className="text-gold">₹{(item.price * item.quantity).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-6 bg-black-light rounded-lg border border-gold/10">
                  <h3 className="text-cream font-medium mb-4">Shipping Address</h3>
                  <div className="text-cream/60 text-sm">
                    <p className="font-medium text-cream">{shippingAddress.fullName}</p>
                    <p>{shippingAddress.phone}</p>
                    <p>{shippingAddress.addressLine1}</p>
                    {shippingAddress.addressLine2 && <p>{shippingAddress.addressLine2}</p>}
                    <p>{shippingAddress.city}, {shippingAddress.state} {shippingAddress.postalCode}</p>
                    <p>{shippingAddress.country}</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setStep(1)}
                    className="flex-1 py-4 border border-gold/20 text-cream hover:border-gold transition-colors tracking-wider uppercase"
                  >
                    Back
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    className="flex-1 py-4 bg-gold text-black font-medium tracking-wider uppercase hover:bg-gold-light transition-colors"
                  >
                    Continue to Payment
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="p-6 bg-black-light rounded-lg border border-gold/10 text-center">
                  <CreditCard className="w-12 h-12 text-gold mx-auto mb-4" />
                  <h3 className="text-cream font-medium text-lg mb-2">Secure Payment</h3>
                  <p className="text-cream/50 text-sm mb-6">
                    Your payment is secured by Razorpay. We support UPI, Cards, Net Banking, and Wallets.
                  </p>
                  <div className="flex items-center justify-center gap-4 mb-6">
                    <div className="flex items-center gap-2 text-cream/40 text-sm">
                      <Shield className="w-4 h-4" /> SSL Encrypted
                    </div>
                    <div className="flex items-center gap-2 text-cream/40 text-sm">
                      <Clock className="w-4 h-4" /> Instant Processing
                    </div>
                  </div>
                  <button
                    onClick={handleCreateOrder}
                    disabled={isProcessing}
                    className="w-full py-4 bg-gold text-black font-medium tracking-wider uppercase hover:bg-gold-light transition-colors disabled:opacity-50"
                  >
                    {isProcessing ? 'Processing...' : `Pay ₹${cart.total.toLocaleString()}`}
                  </button>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setStep(2)}
                    className="flex-1 py-4 border border-gold/20 text-cream hover:border-gold transition-colors tracking-wider uppercase"
                  >
                    Back
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:sticky lg:top-32 h-fit">
            <div className="p-6 bg-black-light rounded-lg border border-gold/10 space-y-4">
              <h3 className="font-[family-name:var(--font-playfair)] text-lg text-cream">Order Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-cream/60">
                  <span>Subtotal ({cart.items.length} items)</span>
                  <span>₹{cart.subtotal.toLocaleString()}</span>
                </div>
                {cart.couponDiscount > 0 && (
                  <div className="flex justify-between text-green-400">
                    <span>Discount</span>
                    <span>-₹{cart.couponDiscount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-cream/60">
                  <span>Tax (18% GST)</span>
                  <span>₹{cart.tax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-cream/60">
                  <span>Shipping</span>
                  <span>{cart.shipping === 0 ? 'Free' : `₹${cart.shipping}`}</span>
                </div>
                <div className="pt-3 border-t border-gold/10 flex justify-between text-lg font-bold">
                  <span className="text-cream">Total</span>
                  <span className="text-gold">₹{cart.total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
