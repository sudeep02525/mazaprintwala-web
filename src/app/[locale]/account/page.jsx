'use client';

import React, { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore.js';
import { useTheme } from '@/hooks/useTheme.js';
import { useRouter, Link } from '@/i18n/routing.js';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  User,
  MapPin,
  Lock,
  Package,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Building,
  Phone,
  Mail,
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowRight,
  LogOut,
  Settings,
} from 'lucide-react';

const VALID_TABS = new Set(['profile', 'addresses', 'security', 'settings']);

export default function AccountPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const t = useTranslations();
  const { theme, isDark, setTheme } = useTheme();

  const tabParam = searchParams.get('tab');
  const activeTab = VALID_TABS.has(tabParam) ? tabParam : 'profile';
  const selectTab = (nextTab) => {
    router.replace(nextTab === 'profile' ? '/account' : `/account?tab=${nextTab}`, { scroll: false });
  };

  const {
    user,
    isAuthenticated,
    isLoading: authLoading,
    updateProfile,
    changePassword,
    addresses,
    addressesLoading,
    addressesError,
    fetchAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    logout,
  } = useAuthStore();

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login?next=/account');
    }
  }, [authLoading, isAuthenticated, router]);

  // Fetch addresses on mount if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchAddresses();
    }
  }, [isAuthenticated, fetchAddresses]);

  // Profile Form State
  const [profileData, setProfileData] = useState({
    name: '',
    phone: '',
    companyName: '',
    gstin: '',
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        phone: user.phone || '',
        companyName: user.companyName || '',
        gstin: user.gstin || '',
      });
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileSuccess('');
    setProfileError('');
    try {
      await updateProfile(profileData);
      setProfileSuccess('Profile details updated successfully!');
      setTimeout(() => setProfileSuccess(''), 4000);
    } catch (err) {
      setProfileError(err.message || 'Failed to update profile');
    } finally {
      setProfileSaving(false);
    }
  };

  // Password Form State
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordSaving(true);
    setPasswordSuccess('');
    setPasswordError('');

    if (passwordData.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.');
      setPasswordSaving(false);
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('New passwords do not match. Please verify.');
      setPasswordSaving(false);
      return;
    }

    try {
      await changePassword(passwordData.currentPassword, passwordData.newPassword);
      setPasswordSuccess('Password changed successfully!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setPasswordSuccess(''), 4000);
    } catch (err) {
      setPasswordError(err.message || 'Failed to update password');
    } finally {
      setPasswordSaving(false);
    }
  };

  // Address Form / Modal State
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState({
    fullName: '',
    phone: '',
    streetAddress: '',
    locality: '',
    addressLine2: '',
    landmark: '',
    city: '',
    state: '',
    pinCode: '',
    gstin: '',
    isDefault: false,
  });
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressError, setAddressError] = useState('');

  const openAddAddress = () => {
    setEditingAddressId(null);
    setAddressForm({
      fullName: user?.name || '',
      phone: user?.phone || '',
      streetAddress: '',
      locality: '',
      addressLine2: '',
      landmark: '',
      city: '',
      state: '',
      pinCode: '',
      gstin: user?.gstin || '',
      isDefault: addresses.length === 0,
    });
    setAddressError('');
    setAddressModalOpen(true);
  };

  const openEditAddress = (addr) => {
    setEditingAddressId(addr._id);
    setAddressForm({
      fullName: addr.fullName || '',
      phone: addr.phone || '',
      streetAddress: addr.streetAddress || '',
      locality: addr.locality || '',
      addressLine2: addr.addressLine2 || '',
      landmark: addr.landmark || '',
      city: addr.city || '',
      state: addr.state || '',
      pinCode: addr.pinCode || '',
      gstin: addr.gstin || '',
      isDefault: Boolean(addr.isDefault),
    });
    setAddressError('');
    setAddressModalOpen(true);
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    setAddressSaving(true);
    setAddressError('');

    if (!/^[1-9][0-9]{5}$/.test(addressForm.pinCode.trim())) {
      setAddressError('Please enter a valid 6-digit Indian PIN code');
      setAddressSaving(false);
      return;
    }

    try {
      if (editingAddressId) {
        await updateAddress(editingAddressId, addressForm);
      } else {
        await addAddress(addressForm);
      }
      setAddressModalOpen(false);
    } catch (err) {
      setAddressError(err.message || 'Failed to save address');
    } finally {
      setAddressSaving(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    if (confirm('Are you sure you want to remove this address?')) {
      try {
        await deleteAddress(id);
      } catch (err) {
        alert(err.message || 'Failed to delete address');
      }
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await setDefaultAddress(id);
    } catch (err) {
      alert(err.message || 'Failed to set default address');
    }
  };

  if (authLoading || (!isAuthenticated && authLoading)) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#0082CA]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-subtle)] py-6 sm:py-10 font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="bg-[var(--bg-card)] rounded-2xl p-5 sm:p-8 border border-[var(--border)] shadow-xs mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-[#0082CA] to-sky-400 text-white font-extrabold text-xl sm:text-2xl flex items-center justify-center shadow-md shrink-0">
              {user?.name ? user.name[0].toUpperCase() : 'U'}
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-black text-[var(--text-main)] truncate">{user?.name || 'My Account'}</h1>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5 truncate">{user?.email}</p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 inline-flex items-center gap-1 whitespace-nowrap">
                  <ShieldCheck className="w-3 h-3" /> Verified Member
                </span>
                {user?.companyName && (
                  <span className="text-[11px] font-semibold text-[var(--text-muted)] truncate">
                    &bull; {user.companyName}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <Link
              href="/orders"
              className="py-2.5 px-4 rounded-xl bg-sky-500/10 text-[#0082CA] hover:bg-sky-500/15 font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Package className="w-4 h-4" />
              <span>My Orders</span>
            </Link>
            <button
              type="button"
              onClick={logout}
              className="py-2.5 px-4 rounded-xl border border-[var(--border)] text-[var(--text-muted)] hover:text-red-600 hover:bg-red-500/10 font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Account Tabs & Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 lg:gap-8">
          
          {/* Navigation Sidebar (horizontal scroll strip on mobile, vertical stack on desktop) */}
          <div className="lg:col-span-1 flex lg:flex-col gap-2 overflow-x-auto pb-1 lg:pb-0">
            <button
              type="button"
              onClick={() => selectTab('profile')}
              className={`shrink-0 lg:w-full flex items-center gap-2.5 lg:gap-3 px-3.5 py-2.5 lg:px-4 lg:py-3 rounded-xl font-bold text-xs sm:text-sm text-left transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'profile'
                  ? 'bg-[#0082CA] text-white shadow-sm'
                  : 'bg-[var(--bg-card)] text-[var(--text-main)] hover:bg-[var(--hover)] border border-[var(--border)]'
              }`}
            >
              <User className="w-4 h-4 shrink-0" />
              <span>Personal Details</span>
            </button>

            <button
              type="button"
              onClick={() => selectTab('addresses')}
              className={`shrink-0 lg:w-full flex items-center gap-2.5 lg:gap-3 px-3.5 py-2.5 lg:px-4 lg:py-3 rounded-xl font-bold text-xs sm:text-sm text-left transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'addresses'
                  ? 'bg-[#0082CA] text-white shadow-sm'
                  : 'bg-[var(--bg-card)] text-[var(--text-main)] hover:bg-[var(--hover)] border border-[var(--border)]'
              }`}
            >
              <MapPin className="w-4 h-4 shrink-0" />
              <div className="flex-1 flex items-center justify-between gap-2">
                <span>Address Book</span>
                <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                  activeTab === 'addresses' ? 'bg-white/20 text-white' : 'bg-[var(--hover)] text-[var(--text-muted)]'
                }`}>
                  {addresses.length}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => selectTab('security')}
              className={`shrink-0 lg:w-full flex items-center gap-2.5 lg:gap-3 px-3.5 py-2.5 lg:px-4 lg:py-3 rounded-xl font-bold text-xs sm:text-sm text-left transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'security'
                  ? 'bg-[#0082CA] text-white shadow-sm'
                  : 'bg-[var(--bg-card)] text-[var(--text-main)] hover:bg-[var(--hover)] border border-[var(--border)]'
              }`}
            >
              <Lock className="w-4 h-4 shrink-0" />
              <span>Security & Password</span>
            </button>

            <button
              type="button"
              onClick={() => selectTab('settings')}
              className={`shrink-0 lg:w-full flex items-center gap-2.5 lg:gap-3 px-3.5 py-2.5 lg:px-4 lg:py-3 rounded-xl font-bold text-xs sm:text-sm text-left transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'settings'
                  ? 'bg-[#0082CA] text-white shadow-sm'
                  : 'bg-[var(--bg-card)] text-[var(--text-main)] hover:bg-[var(--hover)] border border-[var(--border)]'
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>Settings</span>
            </button>

            <Link
              href="/orders"
              className="shrink-0 lg:w-full flex items-center gap-2.5 lg:gap-3 px-3.5 py-2.5 lg:px-4 lg:py-3 rounded-xl font-bold text-xs sm:text-sm text-[var(--text-main)] bg-[var(--bg-card)] hover:bg-[var(--hover)] border border-[var(--border)] transition-colors whitespace-nowrap"
            >
              <Package className="w-4 h-4 shrink-0" />
              <span>Order History</span>
              <ArrowRight className="w-3.5 h-3.5 hidden lg:block ml-auto text-[var(--text-faint)]" />
            </Link>
          </div>

          {/* Main Tab Panel */}
          <div className="lg:col-span-3">

            {/* TAB 1: Profile Details */}
            {activeTab === 'profile' && (
              <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] p-6 sm:p-8 shadow-xs">
                <div className="border-b border-[var(--border)] pb-4 mb-6">
                  <h2 className="text-lg font-bold text-[var(--text-main)]">Personal Information</h2>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Update your account details and business GSTIN for tax invoices
                  </p>
                </div>

                {profileSuccess && (
                  <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2.5 text-emerald-800 text-sm font-semibold">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>{profileSuccess}</span>
                  </div>
                )}

                {profileError && (
                  <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2.5 text-rose-800 text-sm font-semibold">
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    <span>{profileError}</span>
                  </div>
                )}

                <form onSubmit={handleProfileSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-[var(--text-main)] uppercase tracking-wider mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={profileData.name}
                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                        required
                        className="w-full px-4 py-2.5 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#0082CA] focus:bg-[var(--bg-card)] text-sm text-[var(--text-main)]"
                        placeholder="Your full name"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[var(--text-main)] uppercase tracking-wider mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={user?.email || ''}
                        disabled
                        className="w-full px-4 py-2.5 bg-[var(--hover)] border border-[var(--border)] rounded-xl text-sm text-[var(--text-muted)] cursor-not-allowed"
                      />
                      <span className="text-[11px] text-[var(--text-faint)] mt-1 block">Account email cannot be modified</span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[var(--text-main)] uppercase tracking-wider mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                        className="w-full px-4 py-2.5 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#0082CA] focus:bg-[var(--bg-card)] text-sm text-[var(--text-main)]"
                        placeholder="10-digit mobile number"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[var(--text-main)] uppercase tracking-wider mb-2">
                        Company / Business Name (Optional)
                      </label>
                      <input
                        type="text"
                        value={profileData.companyName}
                        onChange={(e) => setProfileData({ ...profileData, companyName: e.target.value })}
                        className="w-full px-4 py-2.5 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#0082CA] focus:bg-[var(--bg-card)] text-sm text-[var(--text-main)]"
                        placeholder="e.g. Acme Prints LLP"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-[var(--text-main)] uppercase tracking-wider mb-2">
                        GSTIN for B2B Invoices (Optional)
                      </label>
                      <input
                        type="text"
                        value={profileData.gstin}
                        onChange={(e) => setProfileData({ ...profileData, gstin: e.target.value.toUpperCase() })}
                        maxLength={15}
                        className="w-full px-4 py-2.5 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#0082CA] focus:bg-[var(--bg-card)] text-sm text-[var(--text-main)] font-mono"
                        placeholder="22AAAAA0000A1Z5"
                      />
                      <span className="text-[11px] text-[var(--text-faint)] mt-1 block">
                        Will be automatically attached to your invoices for GST input tax credit
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[var(--border)] flex justify-end">
                    <button
                      type="submit"
                      disabled={profileSaving}
                      className="px-6 py-2.5 bg-[#0082CA] hover:bg-[#0068A2] text-white font-bold rounded-xl text-sm transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-xs hover:shadow"
                    >
                      {profileSaving ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Saving Changes...</span>
                        </>
                      ) : (
                        'Save Changes'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 2: Address Book */}
            {activeTab === 'addresses' && (
              <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] p-6 sm:p-8 shadow-xs">
                <div className="border-b border-[var(--border)] pb-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-[var(--text-main)]">Saved Delivery Addresses</h2>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Manage multiple shipping locations for personal and office print dispatches
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddAddress}
                    className="px-4 py-2 bg-[#0082CA] hover:bg-[#0068A2] text-white text-xs sm:text-sm font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Address</span>
                  </button>
                </div>

                {addressesLoading ? (
                  <div className="py-12 flex justify-center">
                    <Loader2 className="w-6 h-6 animate-spin text-[#0082CA]" />
                  </div>
                ) : addressesError && addresses.length === 0 ? (
                  <div className="text-center py-12 px-4 bg-[var(--bg-subtle)] rounded-2xl border border-dashed border-[var(--border)]">
                    <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
                    <h3 className="text-sm font-bold text-[var(--text-main)]">Could not load your addresses</h3>
                    <p className="text-xs text-[var(--text-faint)] mt-1 max-w-sm mx-auto">{addressesError}</p>
                    <button
                      type="button"
                      onClick={() => fetchAddresses()}
                      className="mt-4 px-5 py-2.5 rounded-lg bg-[#0082CA] text-white text-xs font-bold"
                    >
                      Try again
                    </button>
                  </div>
                ) : addresses.length === 0 ? (
                  <div className="text-center py-12 px-4 bg-[var(--bg-subtle)] rounded-2xl border border-dashed border-[var(--border)]">
                    <MapPin className="w-10 h-10 text-[var(--text-faint)] mx-auto mb-3" />
                    <h3 className="text-sm font-bold text-[var(--text-main)]">No saved addresses yet</h3>
                    <p className="text-xs text-[var(--text-faint)] mt-1 max-w-sm mx-auto">
                      Save your home, studio or office address now so checkout is 1-click easy next time.
                    </p>
                    <button
                      type="button"
                      onClick={openAddAddress}
                      className="mt-4 px-4 py-2 bg-[#0082CA] text-white text-xs font-bold rounded-xl hover:bg-[#0068A2] transition-colors cursor-pointer"
                    >
                      Add First Address
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {addresses.map((addr) => (
                      <div
                        key={addr._id}
                        className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                          addr.isDefault
                            ? 'border-[#0082CA] bg-sky-50/20 shadow-xs ring-1 ring-[#0082CA]/20'
                            : 'border-[var(--border)] hover:border-[var(--border-strong)] bg-[var(--bg-card)]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-bold text-[var(--text-main)] text-sm">{addr.fullName}</span>
                            {addr.isDefault ? (
                              <span className="text-[10px] font-bold bg-sky-100 text-[#0082CA] px-2 py-0.5 rounded-full border border-sky-200">
                                Default
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSetDefault(addr._id)}
                                className="text-[11px] font-semibold text-[var(--text-faint)] hover:text-[#0082CA] cursor-pointer"
                              >
                                Set as default
                              </button>
                            )}
                          </div>

                          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                            {addr.streetAddress}
                            {addr.locality ? `, ${addr.locality}` : ''}
                            {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                          </p>
                          {addr.landmark && (
                            <p className="text-[11px] text-[var(--text-faint)] mt-0.5">Landmark: {addr.landmark}</p>
                          )}
                          <p className="text-xs font-semibold text-[var(--text-main)] mt-1">
                            {addr.city}, {addr.state} - {addr.pinCode}
                          </p>
                          <p className="text-xs text-[var(--text-muted)] mt-1">Phone: {addr.phone}</p>
                          {addr.gstin && (
                            <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">GST: {addr.gstin}</p>
                          )}
                        </div>

                        <div className="mt-4 pt-3 border-t border-[var(--border)] flex items-center justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => openEditAddress(addr)}
                            className="text-xs font-bold text-[var(--text-muted)] hover:text-[#0082CA] flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(addr._id)}
                            className="text-xs font-bold text-[var(--text-faint)] hover:text-red-600 flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: Security & Password */}
            {activeTab === 'security' && (
              <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] p-6 sm:p-8 shadow-xs">
                <div className="border-b border-[var(--border)] pb-4 mb-6">
                  <h2 className="text-lg font-bold text-[var(--text-main)]">Change Password</h2>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Update your account login password to keep your profile secure
                  </p>
                </div>

                {passwordSuccess && (
                  <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2.5 text-emerald-800 text-sm font-semibold">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>{passwordSuccess}</span>
                  </div>
                )}

                {passwordError && (
                  <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2.5 text-rose-800 text-sm font-semibold">
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    <span>{passwordError}</span>
                  </div>
                )}

                <form onSubmit={handlePasswordSubmit} className="space-y-5 max-w-lg">
                  <div>
                    <label className="block text-xs font-bold text-[var(--text-main)] uppercase tracking-wider mb-2">
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? 'text' : 'password'}
                        value={passwordData.currentPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                        required
                        className="w-full px-4 py-2.5 pr-11 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#0082CA] focus:bg-[var(--bg-card)] text-sm text-[var(--text-main)]"
                        placeholder="Enter current password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-faint)] hover:text-[var(--text-muted)] p-1"
                        aria-label="Toggle password view"
                      >
                        {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--text-main)] uppercase tracking-wider mb-2">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                        required
                        minLength={6}
                        className="w-full px-4 py-2.5 pr-11 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#0082CA] focus:bg-[var(--bg-card)] text-sm text-[var(--text-main)]"
                        placeholder="At least 6 characters"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-faint)] hover:text-[var(--text-muted)] p-1"
                        aria-label="Toggle password view"
                      >
                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--text-main)] uppercase tracking-wider mb-2">
                      Confirm New Password
                    </label>
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      required
                      className="w-full px-4 py-2.5 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#0082CA] focus:bg-[var(--bg-card)] text-sm text-[var(--text-main)]"
                      placeholder="Repeat new password"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={passwordSaving}
                      className="px-6 py-2.5 bg-[#0082CA] hover:bg-[#0068A2] text-white font-bold rounded-xl text-sm transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-xs hover:shadow"
                    >
                      {passwordSaving ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Updating Password...</span>
                        </>
                      ) : (
                        'Update Password'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 4: Settings (Theme / Appearance) */}
            {activeTab === 'settings' && (() => {
              const themeOptions = [
                {
                  id: 'light',
                  label: t.has('header.themeLight') ? t('header.themeLight') : 'Light',
                  desc: 'Bright and crisp daylight view',
                },
                {
                  id: 'dark',
                  label: t.has('header.themeDark') ? t('header.themeDark') : 'Dark',
                  desc: 'Comfortable in low-light rooms',
                },
                {
                  id: 'system',
                  label: t.has('header.themeSystem') ? t('header.themeSystem') : 'System',
                  desc: 'Follow your OS appearance',
                },
              ];
              const activeIndex = Math.max(
                0,
                themeOptions.findIndex((o) => o.id === theme)
              );

              return (
                <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] p-5 sm:p-8 shadow-xs space-y-6">
                  <div className="border-b border-[var(--border)] pb-4">
                    <h2 className="text-lg font-bold text-[var(--text-main)]">Account Settings</h2>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Manage your display theme and storefront preferences
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[var(--text-main)]">
                          {t.has('header.appearance') ? t('header.appearance') : 'Appearance'}
                        </h3>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">
                          Choose between Light mode, Dark mode, or your device setting
                        </p>
                      </div>
                      <span className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--text-muted)]">
                        <span
                          aria-hidden="true"
                          className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                            isDark ? 'bg-sky-400' : 'bg-amber-400'
                          }`}
                        />
                        {isDark ? 'Dark active' : 'Light active'}
                      </span>
                    </div>

                    <div
                      role="radiogroup"
                      aria-label="Appearance Theme"
                      className="relative grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-0 sm:p-1.5 sm:rounded-2xl sm:bg-[var(--bg-subtle)] sm:border sm:border-[var(--border)]"
                    >
                      {/* Smooth sliding indicator on tablet/desktop (Windows) */}
                      <span
                        aria-hidden="true"
                        className="hidden sm:block pointer-events-none absolute top-1.5 bottom-1.5 left-1.5 rounded-xl bg-[var(--bg-card)] border-2 border-[#0082CA] shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{
                          width: 'calc((100% - 0.75rem) / 3)',
                          transform: `translateX(${activeIndex * 100}%)`,
                        }}
                      />

                      {themeOptions.map((opt) => {
                        const isSelected = theme === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={(e) => setTheme(opt.id, e)}
                            className={`relative z-10 p-4 rounded-xl text-left transition-all duration-200 ease-out active:scale-[0.985] cursor-pointer flex items-center justify-between gap-3 ${
                              isSelected
                                ? 'max-sm:border-2 max-sm:border-[#0082CA] max-sm:bg-[#0082CA]/10 max-sm:shadow-xs'
                                : 'max-sm:border-2 max-sm:border-[var(--border)] max-sm:bg-[var(--bg-subtle)] hover:bg-[var(--hover)]/60 sm:hover:bg-transparent'
                            }`}
                          >
                            <div className="min-w-0">
                              <span
                                className={`block text-sm font-bold transition-colors duration-200 ${
                                  isSelected ? 'text-[#0082CA]' : 'text-[var(--text-main)]'
                                }`}
                              >
                                {opt.label}
                              </span>
                              <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-snug">
                                {opt.desc}
                              </p>
                            </div>

                            {/* Pure CSS animated radio dot (no SVG) */}
                            <span
                              aria-hidden="true"
                              className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors duration-200 ${
                                isSelected
                                  ? 'border-[#0082CA] bg-[#0082CA]'
                                  : 'border-[var(--border-strong)] bg-transparent'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full bg-white transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                  isSelected ? 'scale-100' : 'scale-0'
                                }`}
                              />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}

          </div>
        </div>

      </div>

      {/* Address Add / Edit Modal */}
      {addressModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div
            className="bg-[var(--bg-card)] rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-[var(--border)] my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-[var(--border)] pb-3 mb-5 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[var(--text-main)]">
                {editingAddressId ? 'Edit Address' : 'Add New Delivery Address'}
              </h3>
              <button
                type="button"
                onClick={() => setAddressModalOpen(false)}
                className="text-[var(--text-faint)] hover:text-[var(--text-muted)] text-sm font-bold cursor-pointer"
              >
                &times;
              </button>
            </div>

            {addressError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold">
                {addressError}
              </div>
            )}

            <form onSubmit={handleAddressSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-main)] uppercase mb-1">
                    Contact Name *
                  </label>
                  <input
                    type="text"
                    value={addressForm.fullName}
                    onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                    required
                    className="w-full px-3 py-2 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg text-xs text-[var(--text-main)]"
                    placeholder="Receiver Name"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-main)] uppercase mb-1">
                    Mobile Phone *
                  </label>
                  <input
                    type="tel"
                    value={addressForm.phone}
                    onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                    required
                    className="w-full px-3 py-2 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg text-xs text-[var(--text-main)]"
                    placeholder="10-digit number"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-[var(--text-main)] uppercase mb-1">
                    Flat / House No. / Building / Street *
                  </label>
                  <input
                    type="text"
                    value={addressForm.streetAddress}
                    onChange={(e) => setAddressForm({ ...addressForm, streetAddress: e.target.value })}
                    required
                    className="w-full px-3 py-2 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg text-xs text-[var(--text-main)]"
                    placeholder="12/A, Horizon Industrial Park"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-main)] uppercase mb-1">
                    Locality / Area
                  </label>
                  <input
                    type="text"
                    value={addressForm.locality}
                    onChange={(e) => setAddressForm({ ...addressForm, locality: e.target.value })}
                    className="w-full px-3 py-2 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg text-xs text-[var(--text-main)]"
                    placeholder="Andheri East"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-main)] uppercase mb-1">
                    Landmark
                  </label>
                  <input
                    type="text"
                    value={addressForm.landmark}
                    onChange={(e) => setAddressForm({ ...addressForm, landmark: e.target.value })}
                    className="w-full px-3 py-2 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg text-xs text-[var(--text-main)]"
                    placeholder="Near Metro Station"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-main)] uppercase mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                    required
                    className="w-full px-3 py-2 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg text-xs text-[var(--text-main)]"
                    placeholder="Mumbai"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-main)] uppercase mb-1">
                    State *
                  </label>
                  <input
                    type="text"
                    value={addressForm.state}
                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                    required
                    className="w-full px-3 py-2 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg text-xs text-[var(--text-main)]"
                    placeholder="Maharashtra"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-main)] uppercase mb-1">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    value={addressForm.pinCode}
                    onChange={(e) => setAddressForm({ ...addressForm, pinCode: e.target.value })}
                    required
                    maxLength={6}
                    className="w-full px-3 py-2 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg text-xs text-[var(--text-main)] font-mono"
                    placeholder="400069"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-main)] uppercase mb-1">
                    GSTIN (Optional)
                  </label>
                  <input
                    type="text"
                    value={addressForm.gstin}
                    onChange={(e) => setAddressForm({ ...addressForm, gstin: e.target.value.toUpperCase() })}
                    maxLength={15}
                    className="w-full px-3 py-2 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg text-xs text-[var(--text-main)] font-mono"
                    placeholder="GSTIN if applicable"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={addressForm.isDefault}
                    onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                    className="w-4 h-4 text-[#0082CA] rounded border-[var(--border-strong)]"
                  />
                  <span className="text-xs text-[var(--text-main)] font-semibold">
                    Set as default delivery address
                  </span>
                </label>
              </div>

              <div className="pt-4 border-t border-[var(--border)] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setAddressModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-[var(--text-muted)] hover:bg-[var(--hover)] text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addressSaving}
                  className="px-5 py-2 bg-[#0082CA] hover:bg-[#0068A2] text-white text-xs font-bold rounded-lg transition-colors disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                >
                  {addressSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingAddressId ? 'Save Changes' : 'Add Address'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
