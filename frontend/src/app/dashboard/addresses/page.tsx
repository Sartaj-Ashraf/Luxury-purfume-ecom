'use client';

import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { MapPin, Plus, Trash2, Star, Home, Briefcase } from 'lucide-react';
import api from '@/lib/api';
import { RootState } from '@/store';
import { fetchUser } from '@/store/authSlice';
import toast from 'react-hot-toast';

export default function AddressesPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    isDefault: false,
  });

  const handleAddAddress = async () => {
    try {
      await api.post('/users/addresses', newAddress);
      dispatch(fetchUser() as any);
      setShowAddForm(false);
      setNewAddress({
        label: 'Home', fullName: '', phone: '', addressLine1: '',
        addressLine2: '', city: '', state: '', postalCode: '',
        country: 'India', isDefault: false,
      });
      toast.success('Address added successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to add address');
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    try {
      await api.delete(`/users/addresses/${addressId}`);
      dispatch(fetchUser() as any);
      toast.success('Address removed');
    } catch (error: any) {
      toast.error('Failed to remove address');
    }
  };

  const labelIcons: Record<string, any> = {
    Home: Home,
    Office: Briefcase,
    default: MapPin,
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream">My Addresses</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2 bg-gold text-black font-medium text-sm tracking-wider uppercase hover:bg-gold-light transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Address
        </button>
      </div>

      {showAddForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 bg-black-light rounded-lg border border-gold/10 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select
              value={newAddress.label}
              onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
              className="w-full px-4 py-3 bg-black border border-gold/20 text-cream focus:outline-none focus:border-gold"
            >
              <option value="Home">Home</option>
              <option value="Office">Office</option>
              <option value="Other">Other</option>
            </select>
            <input
              type="text"
              placeholder="Full Name *"
              value={newAddress.fullName}
              onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
              className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
            />
            <input
              type="tel"
              placeholder="Phone *"
              value={newAddress.phone}
              onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
              className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
            />
            <input
              type="text"
              placeholder="Address Line 1 *"
              value={newAddress.addressLine1}
              onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })}
              className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
            />
            <input
              type="text"
              placeholder="Address Line 2"
              value={newAddress.addressLine2}
              onChange={(e) => setNewAddress({ ...newAddress, addressLine2: e.target.value })}
              className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
            />
            <input
              type="text"
              placeholder="City *"
              value={newAddress.city}
              onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
              className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
            />
            <input
              type="text"
              placeholder="State *"
              value={newAddress.state}
              onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
              className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
            />
            <input
              type="text"
              placeholder="PIN Code *"
              value={newAddress.postalCode}
              onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
              className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
            />
          </div>
          <label className="flex items-center gap-2 text-cream/60 text-sm">
            <input
              type="checkbox"
              checked={newAddress.isDefault}
              onChange={(e) => setNewAddress({ ...newAddress, isDefault: e.target.checked })}
              className="accent-gold"
            />
            Set as default address
          </label>
          <div className="flex gap-3">
            <button
              onClick={() => setShowAddForm(false)}
              className="px-6 py-2 border border-gold/20 text-cream hover:border-gold transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAddAddress}
              className="px-6 py-2 bg-gold text-black font-medium hover:bg-gold-light transition-colors"
            >
              Save Address
            </button>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {user?.addresses?.map((address: any) => {
          const IconComponent = labelIcons[address.label] || labelIcons.default;
          return (
            <motion.div
              key={address._id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-6 bg-black-light rounded-lg border border-gold/10 relative"
            >
              {address.isDefault && (
                <span className="absolute top-4 right-4 flex items-center gap-1 text-gold text-xs">
                  <Star className="w-3 h-3 fill-gold" /> Default
                </span>
              )}
              <div className="flex items-start gap-3 mb-4">
                <div className="p-2 bg-gold/10 rounded-lg">
                  <IconComponent className="w-5 h-5 text-gold" />
                </div>
                <div>
                  <p className="text-cream font-medium">{address.label}</p>
                  <p className="text-cream/60 text-sm">{address.fullName}</p>
                </div>
              </div>
              <div className="space-y-1 text-cream/50 text-sm mb-4">
                <p>{address.addressLine1}</p>
                {address.addressLine2 && <p>{address.addressLine2}</p>}
                <p>{address.city}, {address.state} {address.postalCode}</p>
                <p>{address.country}</p>
                <p className="text-cream/40">{address.phone}</p>
              </div>
              <button
                onClick={() => handleDeleteAddress(address._id)}
                className="flex items-center gap-2 text-cream/30 hover:text-red-400 text-sm transition-colors"
              >
                <Trash2 className="w-4 h-4" /> Remove
              </button>
            </motion.div>
          );
        })}
        {(!user?.addresses || user.addresses.length === 0) && !showAddForm && (
          <div className="col-span-full text-center py-16">
            <MapPin className="w-12 h-12 text-cream/20 mx-auto mb-3" />
            <p className="text-cream/50">No saved addresses</p>
          </div>
        )}
      </div>
    </div>
  );
}
