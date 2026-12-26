import React, { useState } from 'react';
import { Mail, Lock, User, Phone, Sparkles, ArrowRight, ShieldCheck, MapPin, Store, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../services/auth';
import { useCart } from '../services/cart';
import { store } from '../services/store';
import { UserRole } from '../types';

interface AuthPageProps {
  initialMode?: 'customer' | 'owner_admin' | 'forgot';
  onNavigate: (path: string) => void;
}

export const AuthPages: React.FC<AuthPageProps> = ({ initialMode = 'customer', onNavigate }) => {
  const { login, register, loginAsCustomer, switchDemoRole } = useAuth();
  const { itemCount } = useCart();
  const ownerContact = store.getOwnerContact();

  const [activeTab, setActiveTab] = useState<'customer' | 'owner_admin' | 'forgot'>(
    initialMode === 'customer' ? 'customer' : initialMode === 'owner_admin' ? 'owner_admin' : 'customer'
  );

  // Customer form fields
  const savedCustomer = store.getCustomerContact();
  const [customerName, setCustomerName] = useState(savedCustomer.name || '');
  const [customerPhone, setCustomerPhone] = useState(savedCustomer.phone || '');
  const [customerEmail, setCustomerEmail] = useState(savedCustomer.email || '');
  const [customerAddress, setCustomerAddress] = useState(savedCustomer.address || '');
  const [isReturningCustomer, setIsReturningCustomer] = useState(false);
  const [customerIdentifier, setCustomerIdentifier] = useState('');

  // Owner/Admin form fields
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Customer Submit Handler
  const handleCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      if (isReturningCustomer) {
        if (!customerIdentifier.trim()) {
          setError('Please enter your mobile number or email address.');
          setIsSubmitting(false);
          return;
        }
        const res = await login(customerIdentifier.trim());
        if (!res.success) {
          setError(res.error || 'Account not found. Please register your details below.');
          setIsReturningCustomer(false);
          setIsSubmitting(false);
          return;
        }
        // Redirect to checkout if they already have items in cart, otherwise home
        if (itemCount > 0) {
          onNavigate('/checkout');
        } else {
          onNavigate('/');
        }
      } else {
        // Validation
        if (!customerName.trim()) {
          setError('Please enter your full name.');
          setIsSubmitting(false);
          return;
        }
        const cleanPhone = customerPhone.replace(/\D/g, '');
        if (cleanPhone.length < 10) {
          setError('Please enter a valid 10-digit mobile number.');
          setIsSubmitting(false);
          return;
        }
        if (!customerEmail.trim() || !customerEmail.includes('@')) {
          setError('Please enter a valid email address.');
          setIsSubmitting(false);
          return;
        }

        const formattedPhone = customerPhone.trim().startsWith('+91') ? customerPhone.trim() : `+91 ${cleanPhone.slice(-10)}`;
        store.saveCustomerContact({
          name: customerName.trim(),
          phone: formattedPhone,
          email: customerEmail.trim(),
          address: customerAddress.trim(),
        });

        const res = await loginAsCustomer({
          name: customerName.trim(),
          phone: formattedPhone,
          email: customerEmail.trim(),
          address: customerAddress.trim(),
        });

        if (res.success) {
          setSuccessMsg(`Welcome, ${res.user.name}! Your account is ready.`);
          setTimeout(() => {
            if (itemCount > 0) {
              onNavigate('/checkout');
            } else {
              onNavigate('/');
            }
          }, 400);
        }
      }
    } catch (err) {
      setError('An error occurred during sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Owner/Admin Submit Handler
  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    const res = await login(adminEmail, adminPassword);
    setIsSubmitting(false);

    if (!res.success) {
      setError(res.error || 'Invalid credentials.');
    } else {
      if (res.user?.role === 'owner') onNavigate('/owner');
      else if (res.user?.role === 'delivery') onNavigate('/delivery');
      else if (res.user?.role === 'admin') onNavigate('/admin');
      else onNavigate('/');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-10">
      <div className="max-w-lg w-full bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white font-black text-2xl flex items-center justify-center mx-auto shadow-md shadow-orange-500/25">
            🍲
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {activeTab === 'customer' ? 'Customer Sign In & Info' : 'Restaurant Owner & Staff Login'}
          </h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {activeTab === 'customer'
              ? 'Enter your mobile number and email. When you place an order, your details are sent directly to the store owner.'
              : 'Access the owner order management console and configure your notification mobile number.'}
          </p>
        </div>

        {/* Top Tab Switcher */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl gap-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('customer');
              setError('');
              setSuccessMsg('');
            }}
            className={`py-2 px-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'customer'
                ? 'bg-white text-orange-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Customer</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('owner_admin');
              setError('');
              setSuccessMsg('');
            }}
            className={`py-2 px-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'owner_admin'
                ? 'bg-white text-orange-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Shop Owner</span>
          </button>
        </div>

        {/* Error / Success Messages */}
        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-2xl flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold rounded-2xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* TAB 1: CUSTOMER LOGIN & DETAILS FORM */}
        {activeTab === 'customer' && (
          <form onSubmit={handleCustomerSubmit} className="space-y-4">
            {/* Live Notification Notice */}
            <div className="p-3.5 bg-orange-50/80 border border-orange-200/80 rounded-2xl space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-orange-950">
                <span className="text-base">📱</span>
                <span>Direct Mobile Notification to Shop Owner</span>
              </div>
              <p className="text-[11px] text-orange-800 leading-relaxed">
                Orders placed will be dispatched with your Name, Mobile Number, and Email to Owner’s mobile:{' '}
                <strong className="font-extrabold text-orange-950">{ownerContact.phone}</strong>.
              </p>
            </div>

            {isReturningCustomer ? (
              /* Returning customer quick login */
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Registered Mobile Number or Email
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={customerIdentifier}
                      onChange={(e) => setCustomerIdentifier(e.target.value)}
                      placeholder="e.g. 9825012345 or user@example.com"
                      className="w-full pl-9 pr-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => setIsReturningCustomer(false)}
                    className="text-orange-600 hover:underline font-semibold"
                  >
                    ← Enter New Customer Details
                  </button>
                </div>
              </div>
            ) : (
              /* New / First-time customer registration */
              <div className="space-y-3.5">
                {/* Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Your Full Name <span className="text-orange-600">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Rahul Patel"
                      className="w-full pl-9 pr-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Mobile Number */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mobile Number <span className="text-orange-600">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-extrabold text-slate-500">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="98250 12345"
                      className="w-full pl-12 pr-3 py-2.5 text-xs font-semibold border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Delivery partner and owner will contact you on this number
                  </p>
                </div>

                {/* Email Address */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Address <span className="text-orange-600">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="e.g. rahul.patel@gmail.com"
                      className="w-full pl-9 pr-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Delivery Address */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Delivery Address / Area (Surat)
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <textarea
                      rows={2}
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="e.g. Flat 402, Shivam Heights, Vesu Canal Road, Surat"
                      className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 text-white font-black text-xs rounded-2xl shadow-lg shadow-orange-600/25 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>
                {isReturningCustomer
                  ? 'Sign In & Proceed to Order'
                  : 'Save Information & Continue to Order'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Switch between New & Returning */}
            <div className="pt-2 text-center text-xs text-slate-500">
              {!isReturningCustomer ? (
                <span>
                  Already ordered before?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIsReturningCustomer(true);
                      setError('');
                    }}
                    className="text-orange-600 font-bold hover:underline"
                  >
                    Quick Sign In with Mobile / Email
                  </button>
                </span>
              ) : null}
            </div>

            {/* Quick Demo Customer Button */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-400 text-[11px]">Instant Demo:</span>
              <button
                type="button"
                onClick={() => {
                  setCustomerName('Karan Shah');
                  setCustomerPhone('9825123456');
                  setCustomerEmail('karan.shah@gmail.com');
                  setCustomerAddress('12, Krishna Bungalows, Piplod, Surat');
                }}
                className="text-[11px] font-bold text-slate-600 hover:text-orange-600 underline"
              >
                Auto-fill Sample Surat Customer
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: OWNER & ADMIN LOGIN */}
        {activeTab === 'owner_admin' && (
          <div className="space-y-4">
            <div className="p-3.5 bg-blue-50/80 border border-blue-200/80 rounded-2xl space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-950">
                <Store className="w-4 h-4 text-blue-600" />
                <span>Shop Owner Notification Settings</span>
              </div>
              <p className="text-[11px] text-blue-800 leading-relaxed">
                Log in to the Owner Dashboard to set your mobile number, manage menu items, and receive live customer order alerts.
              </p>
            </div>

            {/* Quick 1-Click Role Login Bar */}
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                  Quick 1-Click Role Access:
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    switchDemoRole('owner');
                    onNavigate('/owner');
                  }}
                  className="py-2.5 px-3 bg-white hover:bg-orange-50 hover:border-orange-300 border border-slate-200 rounded-xl text-xs font-extrabold text-orange-700 text-left transition-all shadow-xs flex items-center justify-between"
                >
                  <span>🏪 Shop Owner</span>
                  <ArrowRight className="w-3 h-3 text-orange-500" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    switchDemoRole('admin');
                    onNavigate('/admin');
                  }}
                  className="py-2.5 px-3 bg-white hover:bg-purple-50 hover:border-purple-300 border border-slate-200 rounded-xl text-xs font-extrabold text-purple-700 text-left transition-all shadow-xs flex items-center justify-between"
                >
                  <span>🛡️ Platform Admin</span>
                  <ArrowRight className="w-3 h-3 text-purple-500" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    switchDemoRole('delivery');
                    onNavigate('/delivery');
                  }}
                  className="py-2.5 px-3 bg-white hover:bg-blue-50 hover:border-blue-300 border border-slate-200 rounded-xl text-xs font-extrabold text-blue-700 text-left transition-all shadow-xs flex items-center justify-between"
                >
                  <span>🛵 Delivery Rider</span>
                  <ArrowRight className="w-3 h-3 text-blue-500" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    switchDemoRole('user');
                    onNavigate('/');
                  }}
                  className="py-2.5 px-3 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-extrabold text-slate-700 text-left transition-all shadow-xs flex items-center justify-between"
                >
                  <span>👤 Customer View</span>
                  <ArrowRight className="w-3 h-3 text-slate-400" />
                </button>
              </div>
            </div>

            {/* Standard Credential Login */}
            <form onSubmit={handleAdminSubmit} className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Owner Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="owner@foodexpress.com"
                    className="w-full pl-9 pr-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-slate-900 hover:bg-black text-white font-extrabold text-xs rounded-xl shadow-md transition-all mt-2"
              >
                Sign In to Owner Portal
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
