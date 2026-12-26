import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Users,
  Store,
  ShoppingBag,
  DollarSign,
  Tag,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Eye,
  Edit2,
  Phone,
  Smartphone,
  Lock,
  MessageSquare,
  Send,
  User as UserIcon,
  RotateCcw,
  Save,
} from 'lucide-react';
import { store } from '../../services/store';
import { Coupon, Order, Restaurant, User } from '../../types';
import { formatPrice } from '../../utils/currency';
import { notificationService } from '../../services/notificationService';

export const AdminDashboard: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const [users, setUsers] = useState<User[]>(() => store.getUsers());
  const [restaurants, setRestaurants] = useState<Restaurant[]>(() => store.getRestaurants());
  const [orders, setOrders] = useState<Order[]>(() => store.getOrders());
  const [coupons, setCoupons] = useState<Coupon[]>(() => store.getCoupons());

  const [activeTab, setActiveTab] = useState<
    'orders' | 'restaurants' | 'users' | 'coupons' | 'owner_contact' | 'admin_profile'
  >('orders');

  // Admin Profile settings
  const adminSaved = store.getAdminProfile();
  const [adminName, setAdminName] = useState(adminSaved.adminName || '');
  const [adminPhone, setAdminPhone] = useState(adminSaved.phone || '');
  const [adminEmail, setAdminEmail] = useState(adminSaved.email || '');
  const [adminPlatformTitle, setAdminPlatformTitle] = useState(adminSaved.platformTitle || 'FoodExpress Surat Admin');
  const [adminSaveSuccess, setAdminSaveSuccess] = useState<string | null>(null);

  const handleSaveAdminProfile = (e: React.FormEvent) => {
    e.preventDefault();
    store.saveAdminProfile({
      adminName: adminName.trim(),
      phone: adminPhone.trim(),
      email: adminEmail.trim(),
      platformTitle: adminPlatformTitle.trim(),
    });
    setAdminSaveSuccess('✅ Administrator information saved successfully!');
    setTimeout(() => setAdminSaveSuccess(null), 6000);
  };

  const handleClearAdminProfile = () => {
    setAdminName('');
    setAdminPhone('');
    setAdminEmail('');
    setAdminPlatformTitle('');
  };

  // Owner Contact & Mobile Notification settings
  const [ownerInfo, setOwnerInfo] = useState(() => store.getOwnerContact());
  const [ownerName, setOwnerName] = useState(ownerInfo.ownerName || 'Store Owner');
  const [ownerPhone, setOwnerPhone] = useState(ownerInfo.phone);
  const [ownerEmail, setOwnerEmail] = useState(ownerInfo.email);
  const [ownerShopName, setOwnerShopName] = useState(ownerInfo.shopName);
  const [ownerAddress, setOwnerAddress] = useState(ownerInfo.address);
  const [whatsappEnabled, setWhatsappEnabled] = useState(ownerInfo.whatsappEnabled);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [testAlertStatus, setTestAlertStatus] = useState<string | null>(null);

  const handleClearOwnerSettings = () => {
    setOwnerName('');
    setOwnerPhone('');
    setOwnerEmail('');
    setOwnerShopName('');
    setOwnerAddress('');
  };

  const handleSaveOwnerSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = store.saveOwnerContact({
      ownerName: ownerName.trim(),
      phone: ownerPhone.trim(),
      email: ownerEmail.trim(),
      shopName: ownerShopName.trim(),
      address: ownerAddress.trim(),
      whatsappEnabled: whatsappEnabled,
    });
    setOwnerInfo(updated);
    if (restaurants.length > 0) {
      store.updateRestaurant(restaurants[0].id, {
        name: ownerShopName.trim(),
        phone: ownerPhone.trim(),
        address: ownerAddress.trim(),
      });
      setRestaurants(store.getRestaurants());
    }
    setSaveSuccessMsg(
      `✅ Owner details and mobile number saved successfully! Incoming orders will now alert ${ownerPhone.trim()}.`
    );
    setTimeout(() => setSaveSuccessMsg(null), 8000);
  };

  const handleSendTestAlert = async () => {
    setTestAlertStatus(`Sending test order notification to ${ownerPhone}...`);
    const dummyOrder: Order = {
      id: 'TEST-' + Math.floor(1000 + Math.random() * 9000),
      userId: 'test_admin_sim',
      customerName: 'Karan Shah (Customer)',
      customerPhone: '+91 98251 23456',
      customerEmail: 'karan.shah@gmail.com',
      ownerPhone: ownerPhone,
      restaurantId: restaurants[0]?.id || 'rest_1',
      restaurantName: ownerShopName,
      restaurantAddress: ownerAddress,
      restaurantLat: 21.1850,
      restaurantLng: 72.8120,
      items: [
        {
          foodId: 'food_1',
          name: 'Butter Surti Locho (2 plates)',
          price: 90,
          quantity: 2,
          isVeg: true,
          image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80',
        },
      ],
      itemTotal: 180,
      deliveryFee: 30,
      tax: 9,
      discount: 0,
      total: 219,
      deliveryAddress: {
        label: 'Home',
        street: 'Vesu Canal Road',
        city: 'Surat, Gujarat',
        lat: 21.1465,
        lng: 72.7760,
      },
      paymentMethod: 'CASH_ON_DELIVERY',
      paymentStatus: 'PENDING',
      orderStatus: 'PLACED',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      estimatedDeliveryTime: '20-25 mins',
    };

    await notificationService.notifyOwnerNewOrder(dummyOrder);
    setTestAlertStatus(`✅ Test order notification sent to your mobile number ${ownerPhone}!`);
    setTimeout(() => setTestAlertStatus(null), 7000);
  };

  // New Coupon Form
  const [newCode, setNewCode] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newType, setNewType] = useState<'PERCENTAGE' | 'FLAT'>('PERCENTAGE');
  const [newValue, setNewValue] = useState('100');
  const [newMinOrder, setNewMinOrder] = useState('299');
  const [showCouponModal, setShowCouponModal] = useState(false);

  useEffect(() => {
    const handleUpdate = () => {
      setUsers(store.getUsers());
      setRestaurants(store.getRestaurants());
      setOrders(store.getOrders());
      setCoupons(store.getCoupons());
    };
    const unsubscribe = store.subscribe('*', handleUpdate);
    return () => unsubscribe();
  }, []);

  const totalGMV = orders.reduce((sum, o) => sum + o.total, 0);

  const handleToggleStoreStatus = (id: string, currentStatus: boolean) => {
    store.updateRestaurant(id, { isOpen: !currentStatus });
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;

    store.addCoupon({
      id: 'cpn_' + Date.now(),
      code: newCode.trim().toUpperCase(),
      title: newTitle.trim(),
      description: newDesc.trim(),
      discountType: newType,
      discountValue: parseFloat(newValue) || 10,
      minOrder: parseFloat(newMinOrder) || 15,
      isActive: true,
    });

    setNewCode('');
    setNewTitle('');
    setNewDesc('');
    setShowCouponModal(false);
  };

  const handleDeleteCoupon = (id: string) => {
    store.deleteCoupon(id);
  };

  const handleUpdateOrderStatus = (orderId: string, status: Order['orderStatus']) => {
    store.updateOrderStatus(orderId, status);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Admin Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-purple-600 text-white flex items-center justify-center shadow-md shrink-0">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black">FoodExpress Platform Administration</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Live database management, system metrics, role control & dispatch oversight
            </p>
          </div>
        </div>
      </div>

      {/* Platform KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Gross Platform GMV</span>
            <span className="font-black text-emerald-600 text-lg">₹</span>
          </div>
          <div className="text-2xl font-black text-slate-900">{formatPrice(totalGMV)}</div>
          <div className="text-[11px] text-slate-500">Across {orders.length} total orders</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Registered Users</span>
            <Users className="w-5 h-5 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{users.length}</div>
          <div className="text-[11px] text-slate-500">Customers, owners & couriers</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Kitchen Partners</span>
            <Store className="w-5 h-5 text-orange-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{restaurants.length}</div>
          <div className="text-[11px] text-slate-500">
            {restaurants.filter((r) => r.isOpen).length} currently active & open
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Active Promo Codes</span>
            <Tag className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">{coupons.length}</div>
          <div className="text-[11px] text-slate-500">Live platform campaigns</div>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex flex-wrap border-b border-slate-200 gap-1">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 px-4 font-bold text-xs transition-colors border-b-2 cursor-pointer ${
            activeTab === 'orders'
              ? 'border-purple-600 text-purple-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          All System Orders ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('owner_contact')}
          className={`pb-3 px-4 font-bold text-xs transition-colors border-b-2 cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'owner_contact'
              ? 'border-purple-600 text-purple-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
          <span>Shop Owner & Alert Mobile</span>
        </button>
        <button
          onClick={() => setActiveTab('admin_profile')}
          className={`pb-3 px-4 font-bold text-xs transition-colors border-b-2 cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'admin_profile'
              ? 'border-purple-600 text-purple-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <UserIcon className="w-3.5 h-3.5 text-blue-600" />
          <span>Admin Profile</span>
        </button>
        <button
          onClick={() => setActiveTab('restaurants')}
          className={`pb-3 px-4 font-bold text-xs transition-colors border-b-2 cursor-pointer ${
            activeTab === 'restaurants'
              ? 'border-purple-600 text-purple-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Restaurants ({restaurants.length})
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 px-4 font-bold text-xs transition-colors border-b-2 cursor-pointer ${
            activeTab === 'users'
              ? 'border-purple-600 text-purple-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          User Accounts ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('coupons')}
          className={`pb-3 px-4 font-bold text-xs transition-colors border-b-2 cursor-pointer ${
            activeTab === 'coupons'
              ? 'border-purple-600 text-purple-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Coupon Engine ({coupons.length})
        </button>
      </div>

      {/* TAB: OWNER CONTACT & ALERT MOBILE SETTINGS */}
      {activeTab === 'owner_contact' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-2 border-emerald-300 rounded-3xl p-6 shadow-sm space-y-2">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-extrabold text-sm sm:text-base text-emerald-950 flex items-center gap-2">
                  <span>Persistent Owner Profile & Mobile Number</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-200 text-emerald-900 text-[10px] font-black uppercase">
                    Permanent
                  </span>
                </h3>
                <p className="text-xs text-emerald-800 leading-relaxed">
                  The information you save here is permanently stored in local storage and will remain intact across sessions. When a customer places an order, notifications will be sent directly to this mobile phone number.
                </p>
              </div>
            </div>
          </div>

          {saveSuccessMsg && (
            <div className="p-4 bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold rounded-2xl flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <span>{saveSuccessMsg}</span>
            </div>
          )}

          {testAlertStatus && (
            <div className="p-4 bg-blue-100 border border-blue-300 text-blue-900 text-xs font-bold rounded-2xl flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-blue-700 shrink-0" />
              <span>{testAlertStatus}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm">
                    Owner Contact & Alert Phone Settings
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Orders will be dispatched directly to this mobile phone number
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClearOwnerSettings}
                  className="text-xs font-bold text-slate-500 hover:text-orange-600 flex items-center gap-1 cursor-pointer"
                  title="Clear form"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>

              <form onSubmit={handleSaveOwnerSettings} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Owner Full Name <span className="text-orange-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="e.g. Ramesh Patel"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Alert Phone (Order Notifications) <span className="text-orange-600">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={ownerPhone}
                        onChange={(e) => setOwnerPhone(e.target.value)}
                        placeholder="+91 98980 54321"
                        className="w-full pl-9 pr-3.5 py-2.5 border border-slate-200 rounded-xl font-mono font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Owner Email</label>
                    <input
                      type="email"
                      required
                      value={ownerEmail}
                      onChange={(e) => setOwnerEmail(e.target.value)}
                      placeholder="owner@suratlocho.com"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Shop / Restaurant Name</label>
                    <input
                      type="text"
                      required
                      value={ownerShopName}
                      onChange={(e) => setOwnerShopName(e.target.value)}
                      placeholder="Surti Locho & Khaman Center"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Shop Address in Surat</label>
                  <input
                    type="text"
                    required
                    value={ownerAddress}
                    onChange={(e) => setOwnerAddress(e.target.value)}
                    placeholder="Shop 12, Prime Arcade, Anand Mahal Road, Adajan, Surat, Gujarat"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-emerald-600" />
                      <span>Instant WhatsApp Order Alerts</span>
                    </span>
                    <p className="text-[11px] text-slate-500">
                      Dispatches formatted order alerts to owner WhatsApp
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setWhatsappEnabled(!whatsappEnabled)}
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      whatsappEnabled ? 'bg-emerald-600' : 'bg-slate-300'
                    }`}
                  >
                    <div
                      className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                        whatsappEnabled ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl shadow-md shadow-emerald-600/25 active:scale-98 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Save My Information</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSendTestAlert}
                    className="px-5 py-3 bg-slate-900 hover:bg-black text-white font-bold rounded-xl shadow-xs active:scale-98 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5 text-orange-400" />
                    <span>Send Test Alert to Phone</span>
                  </button>
                </div>
              </form>
            </div>

            <div className="space-y-4">
              <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
                  <Smartphone className="w-4 h-4 text-purple-600" />
                  <span>Configured Destination</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1.5 text-xs">
                  <div className="text-[11px] text-slate-500 font-medium">Notification Mobile:</div>
                  <div className="font-mono text-sm font-black text-emerald-700">
                    {ownerInfo.phone}
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium pt-1">Store Name:</div>
                  <div className="font-bold text-slate-800">{ownerInfo.shopName}</div>
                  <div className="text-[11px] text-slate-500 font-medium pt-1">Status:</div>
                  <div className="text-emerald-700 font-extrabold text-[11px]">
                    Active & Ready to receive orders
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: ADMIN PROFILE SETTINGS */}
      {activeTab === 'admin_profile' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-purple-50 via-indigo-50 to-purple-50 border-2 border-purple-200 rounded-3xl p-6 shadow-sm space-y-2">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-md">
                <UserIcon className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-extrabold text-sm sm:text-base text-purple-950 flex items-center gap-2">
                  <span>Persistent Administrator Profile</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-200 text-purple-900 text-[10px] font-black uppercase">
                    Admin
                  </span>
                </h3>
                <p className="text-xs text-purple-800 leading-relaxed">
                  Enter your administrator contact details here (name, phone, email). Saved details are permanently kept in browser storage.
                </p>
              </div>
            </div>
          </div>

          {adminSaveSuccess && (
            <div className="p-4 bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold rounded-2xl flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <span>{adminSaveSuccess}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm">
                    Administrator Information
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Enter your personal administrator details for managing the platform
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClearAdminProfile}
                  className="text-xs font-bold text-slate-500 hover:text-purple-600 flex items-center gap-1 cursor-pointer"
                  title="Clear form"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>

              <form onSubmit={handleSaveAdminProfile} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Admin Full Name <span className="text-orange-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      placeholder="Enter full name (e.g. Kiran Shah)"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Admin Mobile Number <span className="text-orange-600">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-purple-600 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        value={adminPhone}
                        onChange={(e) => setAdminPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full pl-9 pr-3.5 py-2.5 border border-slate-200 rounded-xl font-mono font-bold text-slate-900 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Admin Email</label>
                    <input
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="admin@suratfood.com"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Platform Title</label>
                    <input
                      type="text"
                      value={adminPlatformTitle}
                      onChange={(e) => setAdminPlatformTitle(e.target.value)}
                      placeholder="e.g. FoodExpress Surat Admin Panel"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <button
                    type="submit"
                    className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-black rounded-xl shadow-md shadow-purple-600/25 active:scale-98 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Admin Information</span>
                  </button>
                </div>
              </form>
            </div>

            <div className="space-y-4">
              <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
                  <ShieldCheck className="w-4 h-4 text-purple-600" />
                  <span>Admin Status</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1.5 text-xs">
                  <div className="text-[11px] text-slate-500 font-medium">Administrator:</div>
                  <div className="font-bold text-slate-900">{adminName || 'Not Set'}</div>
                  <div className="text-[11px] text-slate-500 font-medium pt-1">Contact Phone:</div>
                  <div className="font-mono text-sm font-black text-purple-700">{adminPhone || 'Not Set'}</div>
                  <div className="text-[11px] text-slate-500 font-medium pt-1">Email:</div>
                  <div className="text-slate-700">{adminEmail || 'Not Set'}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: SYSTEM ORDERS */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[10px]">
                <tr>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Restaurant</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Courier</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/60">
                    <td className="p-4 font-bold text-slate-900">#{o.id}</td>
                    <td className="p-4">
                      <div>{o.customerName}</div>
                      <div className="text-[10px] text-slate-400">{o.customerPhone}</div>
                    </td>
                    <td className="p-4 font-semibold text-slate-800">{o.restaurantName}</td>
                    <td className="p-4 font-bold text-slate-900">{formatPrice(o.total)}</td>
                    <td className="p-4">
                      <select
                        value={o.orderStatus}
                        onChange={(e) =>
                          handleUpdateOrderStatus(o.id, e.target.value as Order['orderStatus'])
                        }
                        className="px-2 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs font-bold text-slate-800"
                      >
                        <option value="PLACED">PLACED</option>
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="PREPARING">PREPARING</option>
                        <option value="READY_FOR_PICKUP">READY FOR PICKUP</option>
                        <option value="OUT_FOR_DELIVERY">OUT FOR DELIVERY</option>
                        <option value="DELIVERED">DELIVERED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </td>
                    <td className="p-4 text-slate-500">
                      {o.deliveryPartnerName ? o.deliveryPartnerName : 'Unassigned'}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => onNavigate(`/track/${o.id}`)}
                        className="p-1.5 text-orange-600 hover:bg-orange-50 rounded-lg"
                        title="View Live Track Map"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: RESTAURANTS */}
      {activeTab === 'restaurants' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {restaurants.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 flex flex-col justify-between"
            >
              <div className="flex items-center gap-3">
                <img
                  src={r.logo}
                  alt={r.name}
                  className="w-12 h-12 rounded-xl object-cover bg-slate-100 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="font-extrabold text-sm text-slate-900 truncate">{r.name}</h4>
                  <p className="text-[11px] text-slate-400 truncate">{r.address}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span
                  className={`font-bold px-2 py-0.5 rounded-full text-[10px] uppercase ${
                    r.isOpen ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                  }`}
                >
                  {r.isOpen ? 'Active (Open)' : 'Closed'}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleStoreStatus(r.id, r.isOpen)}
                    className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg"
                  >
                    {r.isOpen ? 'Disable Store' : 'Enable Store'}
                  </button>
                  <button
                    onClick={() => onNavigate(`/restaurant/${r.id}`)}
                    className="px-3 py-1 bg-orange-50 text-orange-600 hover:bg-orange-100 text-xs font-bold rounded-lg"
                  >
                    Menu
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: USERS */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[10px]">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Assigned Role</th>
                  <th className="p-4 text-right">Promote / Change Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/60">
                    <td className="p-4 flex items-center gap-2 font-bold text-slate-900">
                      <img
                        src={u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                        alt={u.name}
                        className="w-7 h-7 rounded-full object-cover"
                      />
                      <span>{u.name}</span>
                    </td>
                    <td className="p-4 text-slate-600">{u.email}</td>
                    <td className="p-4 text-slate-500">{u.phone}</td>
                    <td className="p-4">
                      <span className="capitalize font-bold text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-800">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          store.updateUserProfile(u.id, { role: e.target.value as any })
                        }
                        className="px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800"
                      >
                        <option value="user">Customer</option>
                        <option value="owner">Restaurant Owner</option>
                        <option value="delivery">Delivery Courier</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: COUPONS */}
      {activeTab === 'coupons' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-base">Promotional Coupons</h3>
            <button
              onClick={() => setShowCouponModal(true)}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Create Coupon</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 flex flex-col justify-between shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-black text-sm text-purple-700 tracking-wider">
                      {c.code}
                    </span>
                    <button
                      onClick={() => handleDeleteCoupon(c.id)}
                      className="p-1 text-slate-400 hover:text-red-500 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h4 className="font-extrabold text-xs text-slate-900 mt-1">{c.title}</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">{c.description}</p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600">
                  <span>Min order: {formatPrice(c.minOrder)}</span>
                  <span className="font-bold text-emerald-600">
                    {c.discountType === 'PERCENTAGE' ? `${c.discountValue}% OFF` : `${formatPrice(c.discountValue)} OFF`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New Coupon Modal */}
      {showCouponModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 border border-slate-100 shadow-2xl">
            <h3 className="font-extrabold text-base text-slate-900">Create New Promo Voucher</h3>

            <form onSubmit={handleCreateCoupon} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Coupon Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SURAT50"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl uppercase font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Surat Special 50% Off"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Valid on all orders in Surat today"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Discount Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FLAT">Flat Amount (₹)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Discount Value</label>
                  <input
                    type="number"
                    required
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Minimum Order (₹)</label>
                <input
                  type="number"
                  required
                  value={newMinOrder}
                  onChange={(e) => setNewMinOrder(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCouponModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold shadow-xs"
                >
                  Publish Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
