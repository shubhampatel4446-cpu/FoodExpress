import React, { useState, useEffect } from 'react';
import {
  MapPin,
  CreditCard,
  Banknote,
  CheckCircle2,
  ShieldCheck,
  Plus,
  ArrowRight,
  Clock,
  Sparkles,
  User,
  Phone,
  Mail,
  AlertCircle,
} from 'lucide-react';
import { useCart } from '../services/cart';
import { useAuth } from '../services/auth';
import { store } from '../services/store';
import { MapPicker } from '../components/MapPicker';
import { Address, Order } from '../types';
import { formatPrice } from '../utils/currency';

interface CheckoutPageProps {
  onNavigate: (path: string) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ onNavigate }) => {
  const { user, updateProfile } = useAuth();
  const ownerContact = store.getOwnerContact();
  const {
    items,
    restaurantId,
    restaurantName,
    subtotal,
    deliveryFee,
    tax,
    discount,
    grandTotal,
    clearCart,
  } = useCart();

  const userId = user?.id || 'usr_demo_customer';
  const savedAddresses = store.getAddresses(userId);

  // Customer Contact Fields
  const [customerName, setCustomerName] = useState(user?.name || 'Customer');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '+91 98250 12345');
  const [customerEmail, setCustomerEmail] = useState(user?.email || 'customer@foodexpress.com');
  const [contactError, setContactError] = useState('');

  // Keep synced if user state changes
  useEffect(() => {
    if (user?.name) setCustomerName(user.name);
    if (user?.phone) setCustomerPhone(user.phone);
    if (user?.email) setCustomerEmail(user.email);
  }, [user]);

  const [selectedAddress, setSelectedAddress] = useState<Address | null>(() => {
    return savedAddresses.find((a) => a.isDefault) || savedAddresses[0] || null;
  });

  // Ensure an address is automatically selected
  useEffect(() => {
    if (!selectedAddress) {
      const addrs = store.getAddresses(userId);
      if (addrs.length > 0) {
        setSelectedAddress(addrs.find((a) => a.isDefault) || addrs[0]);
      }
    }
  }, [userId, selectedAddress]);

  const [isAddingNewAddress, setIsAddingNewAddress] = useState(false);
  const [newLabel, setNewLabel] = useState('Home');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('Surat, Gujarat');
  const [mapCoords, setMapCoords] = useState<{ lat: number; lng: number }>({
    lat: 21.1850,
    lng: 72.8120,
  });

  const [paymentMethod, setPaymentMethod] = useState<'CASH_ON_DELIVERY' | 'ONLINE_CARD' | 'UPI'>(
    'CASH_ON_DELIVERY'
  );

  const [isSubmitting, setIsSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-3xl flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
          🛒
        </div>
        <h2 className="text-xl font-bold text-slate-900">Your basket is empty</h2>
        <p className="text-xs text-slate-500 mt-1">Please add food items before proceeding to checkout.</p>
        <button
          onClick={() => onNavigate('/restaurants')}
          className="mt-6 px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95"
        >
          Browse Our Menu
        </button>
      </div>
    );
  }

  const shop = store.getSingleShop();
  const currentRestaurantName = shop.name;

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStreet.trim()) return;

    const created: Address = {
      id: 'addr_' + Date.now(),
      userId,
      label: newLabel,
      street: newStreet.trim(),
      city: newCity.trim(),
      lat: mapCoords.lat,
      lng: mapCoords.lng,
      isDefault: savedAddresses.length === 0,
    };

    const saved = store.saveAddress(created);
    setSelectedAddress(saved);
    setIsAddingNewAddress(false);
  };

  const handlePlaceOrder = () => {
    if (isSubmitting) return;

    if (!customerName.trim()) {
      setContactError('Please enter your full name for the order receipt.');
      return;
    }
    const cleanDigits = customerPhone.replace(/\D/g, '');
    if (cleanDigits.length < 10) {
      setContactError('Please enter a valid 10-digit mobile number so the shop owner and delivery partner can contact you.');
      return;
    }
    if (!customerEmail.trim() || !customerEmail.includes('@')) {
      setContactError('Please enter a valid email address for order confirmation.');
      return;
    }
    setContactError('');

    // Guaranteed fallback address
    let activeAddress = selectedAddress;
    if (!activeAddress) {
      const list = store.getAddresses(userId);
      activeAddress = list[0] || {
        id: 'addr_' + Date.now(),
        userId,
        label: 'Home',
        street: 'Flat 402, Shivam Heights, Vesu Canal Road',
        city: 'Surat, Gujarat',
        lat: 21.1465,
        lng: 72.7760,
        isDefault: true,
      };
      setSelectedAddress(activeAddress);
    }

    setIsSubmitting(true);

    try {
      const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
      const currentShop = store.getSingleShop();
      const targetOwnerPhone = ownerContact.phone || currentShop.phone || '+91 98980 54321';

      // Save customer profile updates in background
      if (user) {
        updateProfile({
          name: customerName.trim(),
          phone: customerPhone.trim(),
          email: customerEmail.trim(),
        });
      }

      const newOrder: Order = {
        id: orderId,
        userId,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim(),
        ownerPhone: targetOwnerPhone,
        restaurantId: currentShop.id,
        restaurantName: currentShop.name,
        restaurantAddress: currentShop.address,
        restaurantLat: currentShop.lat,
        restaurantLng: currentShop.lng,
        items: items.map((i) => ({
          foodId: i.foodItem.id,
          name: i.foodItem.name,
          price: i.foodItem.price,
          quantity: i.quantity,
          isVeg: i.foodItem.isVeg,
          image: i.foodItem.image,
        })),
        itemTotal: subtotal,
        deliveryFee,
        tax,
        discount,
        total: grandTotal,
        deliveryAddress: {
          label: activeAddress.label || 'Home',
          street: activeAddress.street || 'Surat, Gujarat',
          city: activeAddress.city || 'Surat, Gujarat',
          lat: activeAddress.lat || 21.1850,
          lng: activeAddress.lng || 72.8120,
        },
        paymentMethod,
        paymentStatus: paymentMethod === 'CASH_ON_DELIVERY' ? 'PENDING' : 'PAID',
        orderStatus: 'PLACED',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        estimatedDeliveryTime: '25-35 mins',
      };

      store.createOrder(newOrder);
      clearCart();
      setIsSubmitting(false);
      onNavigate(`/track/${orderId}`);
    } catch (err) {
      console.error('Order creation error:', err);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Secure Checkout
        </h1>
        <p className="text-xs text-slate-500">
          Complete your order with live notification to {shop.name}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Step 1 Customer Info, Step 2 Address, Step 3 Payment */}
        <div className="lg:col-span-2 space-y-6">
          {/* STEP 1: CUSTOMER CONTACT INFORMATION */}
          <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 font-black text-sm flex items-center justify-center">
                  1
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Customer Information
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    These details will be sent directly to the Shop Owner's mobile
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/auth')}
                className="text-xs font-bold text-orange-600 hover:underline"
              >
                Change Account
              </button>
            </div>

            {/* Owner Mobile Notification Banner */}
            <div className="p-3 bg-orange-50 border border-orange-200 rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="text-lg">📱</span>
                <div>
                  <span className="font-extrabold text-orange-950">
                    Owner Notification Mobile:{' '}
                  </span>
                  <span className="font-mono font-bold text-orange-800">
                    {ownerContact.phone}
                  </span>
                </div>
              </div>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-orange-200/80 text-[10px] font-extrabold text-orange-900 uppercase">
                Instant WhatsApp & SMS
              </span>
            </div>

            {contactError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{contactError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Full Name <span className="text-orange-600">*</span>
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Rahul Patel"
                    className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Mobile Number <span className="text-orange-600">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98250 12345"
                    className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Email Address <span className="text-orange-600">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="rahul@example.com"
                    className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* STEP 2: DELIVERY ADDRESS */}
          <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 font-black text-sm flex items-center justify-center">
                  2
                </div>
                <h2 className="text-base font-extrabold text-slate-900">Delivery Address</h2>
              </div>
              <button
                onClick={() => setIsAddingNewAddress(!isAddingNewAddress)}
                className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAddingNewAddress ? 'Select Saved' : 'Add New with Map'}</span>
              </button>
            </div>

            {!isAddingNewAddress ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {savedAddresses.map((addr) => {
                    const isSelected = selectedAddress?.id === addr.id;
                    return (
                      <div
                        key={addr.id}
                        onClick={() => setSelectedAddress(addr)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? 'border-orange-500 bg-orange-50/40 ring-1 ring-orange-500'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <span className="font-bold text-xs text-slate-900">{addr.label}</span>
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-slate-600 mt-2 leading-relaxed">{addr.street}</p>
                        <p className="text-[11px] text-slate-400 mt-1">{addr.city}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Selected Address Map Preview */}
                {selectedAddress && (
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-orange-600" /> Delivery Pin & Address:
                      </span>
                      <span className="text-orange-600 font-semibold font-mono">
                        ({selectedAddress.lat.toFixed(4)}, {selectedAddress.lng.toFixed(4)})
                      </span>
                    </div>

                    <MapPicker
                      initialLat={selectedAddress.lat}
                      initialLng={selectedAddress.lng}
                      readOnly={false}
                      markerType="customer"
                      markerTitle={selectedAddress.street}
                      height="200px"
                      onLocationSelect={(loc) => {
                        if (loc.address) {
                          setSelectedAddress((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  street: loc.address!,
                                  lat: loc.lat,
                                  lng: loc.lng,
                                }
                              : null
                          );
                        }
                      }}
                    />
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleSaveNewAddress} className="space-y-4 pt-2">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">
                    Drop delivery pin on interactive Leaflet map:
                  </label>
                  <MapPicker
                    initialLat={mapCoords.lat}
                    initialLng={mapCoords.lng}
                    height="240px"
                    onLocationSelect={(loc) => {
                      setMapCoords({ lat: loc.lat, lng: loc.lng });
                      if (loc.address && !newStreet) {
                        setNewStreet(loc.address.split(',')[0]);
                      }
                    }}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Label</label>
                    <select
                      value={newLabel}
                      onChange={(e) => setNewLabel(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                    >
                      <option value="Home">Home</option>
                      <option value="Work">Work</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Street Address
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 742 Evergreen Terrace, Apt 4"
                      value={newStreet}
                      onChange={(e) => setNewStreet(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingNewAddress(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl shadow-xs"
                  >
                    Save Address
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* STEP 3: PAYMENT METHOD */}
          <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 font-black text-sm flex items-center justify-center">
                3
              </div>
              <h2 className="text-base font-extrabold text-slate-900">Payment Option</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Cash On Delivery */}
              <div
                onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  paymentMethod === 'CASH_ON_DELIVERY'
                    ? 'border-orange-500 bg-orange-50/40 ring-1 ring-orange-500'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <Banknote className="w-5 h-5" />
                  </div>
                  {paymentMethod === 'CASH_ON_DELIVERY' && (
                    <CheckCircle2 className="w-4 h-4 text-orange-600" />
                  )}
                </div>
                <div className="font-extrabold text-xs text-slate-900">Cash on Delivery</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Pay in cash when rider arrives</div>
              </div>

              {/* Online Card (Ready Integration Architecture) */}
              <div
                onClick={() => setPaymentMethod('ONLINE_CARD')}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  paymentMethod === 'ONLINE_CARD'
                    ? 'border-orange-500 bg-orange-50/40 ring-1 ring-orange-500'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  {paymentMethod === 'ONLINE_CARD' && (
                    <CheckCircle2 className="w-4 h-4 text-orange-600" />
                  )}
                </div>
                <div className="font-extrabold text-xs text-slate-900">Credit / Debit Card</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Visa, Mastercard, Amex</div>
              </div>

              {/* UPI / Netbanking */}
              <div
                onClick={() => setPaymentMethod('UPI')}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  paymentMethod === 'UPI'
                    ? 'border-orange-500 bg-orange-50/40 ring-1 ring-orange-500'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  {paymentMethod === 'UPI' && (
                    <CheckCircle2 className="w-4 h-4 text-orange-600" />
                  )}
                </div>
                <div className="font-extrabold text-xs text-slate-900">Instant UPI / QR</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Google Pay, PhonePe, UPI</div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-2xl flex items-center gap-2 text-xs text-slate-500 border border-slate-100">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {paymentMethod === 'CASH_ON_DELIVERY'
                  ? 'Cash on Delivery selected: Your order will be accepted and dispatched immediately without upfront card processing.'
                  : 'Digital payment sandbox active: Test order will be recorded as PAID.'}
              </span>
            </div>
          </section>
        </div>

        {/* Right Col: Step 2 Order Summary */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 font-black text-sm flex items-center justify-center">
                2
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">Order Summary</h2>
                <p className="text-[11px] text-slate-400">From {restaurantName}</p>
              </div>
            </div>

            {/* Items review */}
            <div className="space-y-3 max-h-60 overflow-y-auto divide-y divide-slate-100">
              {items.map((i) => (
                <div key={i.foodItem.id} className="pt-2 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-500">{i.quantity}x</span>
                    <span className="font-medium text-slate-800 truncate max-w-[160px]">
                      {i.foodItem.name}
                    </span>
                  </div>
                  <span className="font-semibold text-slate-900">
                    {formatPrice(i.foodItem.price * i.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Price Calculations */}
            <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span className="font-semibold text-slate-900">{formatPrice(deliveryFee)}</span>
              </div>
              <div className="flex justify-between">
                <span>Taxes & Service (8%)</span>
                <span className="font-semibold text-slate-900">{formatPrice(tax)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Coupon Discount</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="pt-3 border-t border-slate-200 flex justify-between text-base font-black text-slate-900">
                <span>Total Amount</span>
                <span className="text-orange-600">{formatPrice(grandTotal)}</span>
              </div>
            </div>

            {/* Place Order CTA */}
            <button
              onClick={handlePlaceOrder}
              disabled={isSubmitting}
              className="w-full py-3.5 px-4 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-orange-600/25 flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer"
            >
              {isSubmitting ? (
                <span>Generating Order...</span>
              ) : (
                <>
                  <span>Place Order • {formatPrice(grandTotal)}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="text-[11px] text-center text-slate-400">
              Instant order notification dispatched to kitchen upon clicking.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
