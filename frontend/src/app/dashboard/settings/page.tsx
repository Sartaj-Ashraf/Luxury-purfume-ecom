'use client';

import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Camera, Save, Trash2, Plus, MapPin } from 'lucide-react';
import api from '@/lib/api';
import { RootState } from '@/store';
import { fetchUser } from '@/store/authSlice';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const [activeTab, setActiveTab] = useState<'profile' | 'addresses'>('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [profile, setProfile] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });
  const [newAddress, setNewAddress] = useState({
    label: '',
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
  const [showAddAddress, setShowAddAddress] = useState(false);

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      await api.put('/auth/profile', profile);
      dispatch(fetchUser() as any);
      toast.success('Profile updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update profile');
    }
    setIsSaving(false);
  };

  const handleAddAddress = async () => {
    try {
      await api.post('/users/addresses', newAddress);
      dispatch(fetchUser() as any);
      setShowAddAddress(false);
      setNewAddress({
        label: '', fullName: '', phone: '', addressLine1: '',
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

  return (
    <div className="space-y-8">
      <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream">Account Settings</h2>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-gold/10">
        {(['profile', 'addresses'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-3 text-sm tracking-wider uppercase transition-colors ${
              activeTab === tab ? 'text-gold border-b-2 border-gold' : 'text-cream/50 hover:text-cream'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'profile' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="flex items-center gap-6 mb-8">
            <div className="relative w-20 h-20 rounded-full bg-gold/20 flex items-center justify-center text-gold text-2xl font-bold">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div>
              <p className="text-cream font-medium">{user?.name}</p>
              <p className="text-cream/50 text-sm">{user?.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-cream/60 text-sm mb-2">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-cream/30" />
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-black-light border border-gold/20 text-cream focus:outline-none focus:border-gold"
                />
              </div>
            </div>
            <div>
              <label className="block text-cream/60 text-sm mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-cream/30" />
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full pl-10 pr-4 py-3 bg-black-light border border-gold/10 text-cream/40 cursor-not-allowed"
                />
              </div>
            </div>
            <div>
              <label className="block text-cream/60 text-sm mb-2">Phone</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-cream/30" />
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-black-light border border-gold/20 text-cream focus:outline-none focus:border-gold"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleSaveProfile}
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-3 bg-gold text-black font-medium tracking-wider uppercase hover:bg-gold-light transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </motion.div>
      )}

      {activeTab === 'addresses' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-cream font-medium">Saved Addresses</h3>
            <button
              onClick={() => setShowAddAddress(!showAddAddress)}
              className="flex items-center gap-2 px-4 py-2 border border-gold/30 text-gold hover:bg-gold/5 transition-colors text-sm"
            >
              <Plus className="w-4 h-4" /> Add Address
            </button>
          </div>

          {showAddAddress && (
            <div className="p-6 bg-black-light rounded-lg border border-gold/10 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Label (e.g., Home, Office)"
                  value={newAddress.label}
                  onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                  className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                />
                <input
                  type="text"
                  placeholder="Full Name"
                  value={newAddress.fullName}
                  onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                  className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                />
                <input
                  type="tel"
                  placeholder="Phone"
                  value={newAddress.phone}
                  onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                  className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                />
                <input
                  type="text"
                  placeholder="Address Line 1"
                  value={newAddress.addressLine1}
                  onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })}
                  className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                />
                <input
                  type="text"
                  placeholder="Address Line 2 (Optional)"
                  value={newAddress.addressLine2}
                  onChange={(e) => setNewAddress({ ...newAddress, addressLine2: e.target.value })}
                  className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                />
                <input
                  type="text"
                  placeholder="City"
                  value={newAddress.city}
                  onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                  className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                />
                <input
                  type="text"
                  placeholder="State"
                  value={newAddress.state}
                  onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                  className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                />
                <input
                  type="text"
                  placeholder="PIN Code"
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
                  onClick={() => setShowAddAddress(false)}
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
            </div>
          )}

          <div className="space-y-3">
            {user?.addresses?.map((address: any) => (
              <div key={address._id} className="flex items-start justify-between p-4 bg-black-light rounded-lg border border-gold/10">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-gold mt-0.5" />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-cream font-medium text-sm">{address.label}</span>
                      {address.isDefault && (
                        <span className="px-2 py-0.5 bg-gold/10 text-gold text-xs rounded">Default</span>
                      )}
                    </div>
                    <p className="text-cream/60 text-sm">{address.fullName}</p>
                    <p className="text-cream/60 text-sm">{address.addressLine1}</p>
                    {address.addressLine2 && <p className="text-cream/60 text-sm">{address.addressLine2}</p>}
                    <p className="text-cream/60 text-sm">{address.city}, {address.state} {address.postalCode}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteAddress(address._id)}
                  className="p-2 text-cream/30 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {(!user?.addresses || user.addresses.length === 0) && !showAddAddress && (
              <p className="text-cream/40 text-center py-8">No saved addresses</p>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
