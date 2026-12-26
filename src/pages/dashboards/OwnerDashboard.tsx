import React, { useState, useEffect } from 'react';
import {
  Store,
  Clock,
  MapPin,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  DollarSign,
  ShoppingBag,
  Star,
  ToggleLeft,
  ToggleRight,
  Sparkles,
  Bell,
  BellRing,
  Phone,
  Navigation,
  Compass,
  Check,
  ShieldCheck,
  Lock,
  MessageSquare,
  Send,
  Smartphone,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../../services/auth';
import { store } from '../../services/store';
import { MapPicker } from '../../components/MapPicker';
import { FoodItem, Order, OrderStatus, Restaurant } from '../../types';
import { formatPrice } from '../../utils/currency';
import { notificationService } from '../../services/notificationService';
import { OwnerOrderDetailsModal } from '../../components/OwnerOrderDetailsModal';

interface OwnerDashboardProps {
  onNavigate: (path: string) => void;
  initialOrderId?: string;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({ onNavigate, initialOrderId }) => {
  const { user, role } = useAuth();
  const allRestaurants = store.getRestaurants();

  // Find restaurant owned by current user or fallback to first restaurant for demo
  const [restaurant, setRestaurant] = useState<Restaurant>(() => {
    return (
      allRestaurants.find((r) => r.ownerId === user?.id) ||
      allRestaurants[0]
    );
  });

  const [orders, setOrders] = useState<Order[]>(() =>
    store.getOrders().filter((o) => o.restaurantId === restaurant.id)
  );

  const [menuItems, setMenuItems] = useState<FoodItem[]>(() =>
    store.getFoodItems(restaurant.id)
  );

  const [activeTab, setActiveTab] = useState<'orders' | 'owner_settings' | 'menu' | 'profile'>('orders');

  // Customer Location & Order Details Modal state
  const [selectedOrderForDetails, setSelectedOrderForDetails] = useState<Order | null>(() => {
    if (initialOrderId) {
      return store.getOrderById(initialOrderId) || null;
    }
    return null;
  });

  // Owner persistent contact and notification state
  const [ownerInfo, setOwnerInfo] = useState(() => store.getOwnerContact());
  const [ownerNameInput, setOwnerNameInput] = useState(ownerInfo.ownerName || 'Store Owner');
  const [ownerPhoneInput, setOwnerPhoneInput] = useState(ownerInfo.phone);
  const [ownerEmailInput, setOwnerEmailInput] = useState(ownerInfo.email);
  const [ownerShopNameInput, setOwnerShopNameInput] = useState(ownerInfo.shopName);
  const [ownerAddressInput, setOwnerAddressInput] = useState(ownerInfo.address);
  const [ownerWhatsAppEnabled, setOwnerWhatsAppEnabled] = useState(ownerInfo.whatsappEnabled);
  const [saveAlertMessage, setSaveAlertMessage] = useState<string | null>(null);
  const [testSentMsg, setTestSentMsg] = useState<string | null>(null);

  const handleClearOwnerInfo = () => {
    setOwnerNameInput('');
    setOwnerPhoneInput('');
    setOwnerEmailInput('');
    setOwnerShopNameInput('');
    setOwnerAddressInput('');
  };

  const handleSaveOwnerInfo = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = store.saveOwnerContact({
      ownerName: ownerNameInput.trim(),
      phone: ownerPhoneInput.trim(),
      email: ownerEmailInput.trim(),
      shopName: ownerShopNameInput.trim(),
      address: ownerAddressInput.trim(),
      whatsappEnabled: ownerWhatsAppEnabled,
    });
    setOwnerInfo(updated);
    store.updateRestaurant(restaurant.id, {
      name: ownerShopNameInput.trim(),
      phone: ownerPhoneInput.trim(),
      address: ownerAddressInput.trim(),
    });
    setRestaurant((prev) => ({
      ...prev,
      name: ownerShopNameInput.trim(),
      phone: ownerPhoneInput.trim(),
      address: ownerAddressInput.trim(),
    }));
    setSaveAlertMessage(
      `✅ Information saved successfully! Your profile is now permanently stored. Whenever an order arrives, notifications will be sent to ${ownerPhoneInput.trim()}.`
    );
    setTimeout(() => setSaveAlertMessage(null), 8000);
  };

  const handleTestOwnerAlert = async () => {
    setTestSentMsg(`Sending test notification to ${ownerPhoneInput}...`);
    const dummyOrder: Order = {
      id: 'TEST-' + Math.floor(1000 + Math.random() * 9000),
      userId: 'test_cust',
      customerName: 'Karan Shah (Customer)',
      customerPhone: '+91 98251 23456',
      customerEmail: 'karan.shah@gmail.com',
      ownerPhone: ownerPhoneInput,
      restaurantId: restaurant.id,
      restaurantName: ownerShopNameInput || restaurant.name,
      restaurantAddress: restaurant.address,
      restaurantLat: restaurant.lat,
      restaurantLng: restaurant.lng,
      items: [
        {
          foodId: 'food_1',
          name: 'Butter Surti Locho (2 plates)',
          price: 90,
          quantity: 2,
          isVeg: true,
          image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80',
        },
        {
          foodId: 'food_2',
          name: 'Nylon Khaman (250g)',
          price: 70,
          quantity: 1,
          isVeg: true,
          image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80',
        },
      ],
      itemTotal: 250,
      deliveryFee: 30,
      tax: 12.5,
      discount: 0,
      total: 292.5,
      deliveryAddress: {
        label: 'Home',
        street: 'Flat 402, Shivam Heights, Vesu Canal Road',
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
    setTestSentMsg(
      `✅ Test notification sent successfully! Mobile Number: ${ownerPhoneInput}`
    );
    setTimeout(() => setTestSentMsg(null), 7000);
  };

  // Push notification state
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>(() =>
    notificationService.getPermissionStatus()
  );
  const [isRequestingPermission, setIsRequestingPermission] = useState(false);
  const [testAlertBanner, setTestAlertBanner] = useState<string | null>(null);

  // Auto-register service worker and listen for new orders & notification clicks
  useEffect(() => {
    notificationService.registerServiceWorker().catch(() => {});

    // Listen for new orders broadcast
    const unsubscribeOrders = notificationService.onNewOrder((newOrder) => {
      if (newOrder.restaurantId === restaurant.id) {
        setOrders(store.getOrders().filter((o) => o.restaurantId === restaurant.id));
        // Automatically surface the order with customer location to the owner!
        setSelectedOrderForDetails(newOrder);
      }
    });

    // Listen for custom event from notification click
    const handleOpenOrderEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ orderId: string }>;
      if (customEvent.detail?.orderId) {
        const found = store.getOrderById(customEvent.detail.orderId);
        if (found) {
          setSelectedOrderForDetails(found);
        }
      }
    };
    window.addEventListener('foodexpress:open_order', handleOpenOrderEvent);

    return () => {
      unsubscribeOrders();
      window.removeEventListener('foodexpress:open_order', handleOpenOrderEvent);
    };
  }, [restaurant.id]);

  const handleEnableNotifications = async () => {
    setIsRequestingPermission(true);
    try {
      const res = await notificationService.requestNotificationPermission(
        user?.id || 'owner_1',
        restaurant.id
      );
      setPermissionStatus(notificationService.getPermissionStatus());
      if (res.granted) {
        setTestAlertBanner('Notification permissions successfully enabled!');
        setTimeout(() => setTestAlertBanner(null), 4000);
      } else if (res.error) {
        setTestAlertBanner(`Permission not granted: ${res.error}`);
        setTimeout(() => setTestAlertBanner(null), 5000);
      }
    } finally {
      setIsRequestingPermission(false);
    }
  };

  const handleSendTestNotification = async () => {
    setTestAlertBanner('Sending test push notification...');
    const ok = await notificationService.sendTestNotification(user?.id || 'owner_1', restaurant.id);
    if (ok) {
      setTestAlertBanner('🔔 Test Notification dispatched: "FoodExpress order notifications are working!"');
    } else {
      setTestAlertBanner('Browser notification triggered. (If not seen, ensure OS/browser notifications are enabled)');
    }
    setTimeout(() => setTestAlertBanner(null), 5000);
  };

  // New/Edit Food item modal state
  const [isEditingDish, setIsEditingDish] = useState(false);
  const [dishId, setDishId] = useState<string | null>(null);
  const [dishName, setDishName] = useState('');
  const [dishDesc, setDishDesc] = useState('');
  const [dishPrice, setDishPrice] = useState('12.99');
  const [dishCategory, setDishCategory] = useState('Pizza');
  const [dishIsVeg, setDishIsVeg] = useState(true);
  const [dishImage, setDishImage] = useState(
    'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80'
  );

  // Sync real-time updates
  useEffect(() => {
    const handleUpdate = () => {
      const updatedRest = store.getRestaurantById(restaurant.id);
      if (updatedRest) setRestaurant(updatedRest);
      setOrders(store.getOrders().filter((o) => o.restaurantId === restaurant.id));
      setMenuItems(store.getFoodItems(restaurant.id));
    };

    const unsubscribe = store.subscribe('*', handleUpdate);
    return () => unsubscribe();
  }, [restaurant.id]);

  // Analytics
  const completedOrders = orders.filter((o) => o.orderStatus === 'DELIVERED');
  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter(
    (o) => o.orderStatus !== 'DELIVERED' && o.orderStatus !== 'CANCELLED'
  );

  const handleUpdateStatus = (orderId: string, status: OrderStatus) => {
    store.updateOrderStatus(orderId, status);
  };

  const handleToggleStoreOpen = () => {
    store.updateRestaurant(restaurant.id, { isOpen: !restaurant.isOpen });
  };

  const handleSaveDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dishName.trim()) return;

    if (dishId) {
      // Edit
      store.updateFoodItem(dishId, {
        name: dishName,
        description: dishDesc,
        price: parseFloat(dishPrice) || 9.99,
        category: dishCategory,
        isVeg: dishIsVeg,
        image: dishImage,
      });
    } else {
      // Create new
      store.addFoodItem({
        id: 'food_' + Date.now(),
        restaurantId: restaurant.id,
        name: dishName,
        description: dishDesc,
        price: parseFloat(dishPrice) || 9.99,
        category: dishCategory,
        isVeg: dishIsVeg,
        isAvailable: true,
        image: dishImage,
      });
    }

    setIsEditingDish(false);
    setDishId(null);
    setDishName('');
    setDishDesc('');
  };

  const openEditModal = (food?: FoodItem) => {
    if (food) {
      setDishId(food.id);
      setDishName(food.name);
      setDishDesc(food.description);
      setDishPrice(food.price.toString());
      setDishCategory(food.category);
      setDishIsVeg(food.isVeg);
      setDishImage(food.image);
    } else {
      setDishId(null);
      setDishName('');
      setDishDesc('');
      setDishPrice('12.99');
      setDishCategory('Pizza');
      setDishIsVeg(true);
      setDishImage(
        'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=400&q=80'
      );
    }
    setIsEditingDish(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center gap-4">
          <img
            src={restaurant.logo}
            alt={restaurant.name}
            className="w-16 h-16 rounded-2xl object-cover bg-white p-1 shrink-0"
          />
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl sm:text-2xl font-black">{restaurant.name}</h1>
              <button
                onClick={handleToggleStoreOpen}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-colors flex items-center gap-1.5 ${
                  restaurant.isOpen
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-red-500/20 text-red-300 border border-red-500/30'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    restaurant.isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'
                  }`}
                />
                <span>{restaurant.isOpen ? 'Open for Orders' : 'Store Paused (Closed)'}</span>
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              📍 {restaurant.address} • Operating: {restaurant.openingTime} - {restaurant.closingTime}
            </p>
          </div>
        </div>

        {/* Quick select other restaurants for demo evaluation */}
        <div className="flex items-center gap-2 self-end md:self-auto">
          <span className="text-xs text-slate-400">Switch Kitchen:</span>
          <select
            value={restaurant.id}
            onChange={(e) => {
              const r = allRestaurants.find((item) => item.id === e.target.value);
              if (r) setRestaurant(r);
            }}
            className="px-3 py-1.5 bg-slate-800 text-white border border-slate-700 text-xs font-semibold rounded-xl"
          >
            {allRestaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Total Sales</span>
            <span className="font-black text-emerald-600 text-lg">₹</span>
          </div>
          <div className="text-2xl font-black text-slate-900">{formatPrice(totalRevenue)}</div>
          <div className="text-[11px] text-slate-500">{completedOrders.length} fulfilled orders</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Active Queue</span>
            <Clock className="w-5 h-5 text-orange-600" />
          </div>
          <div className="text-2xl font-black text-orange-600">{pendingOrders.length}</div>
          <div className="text-[11px] text-slate-500">Orders in prep / dispatch</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Menu Dishes</span>
            <ShoppingBag className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{menuItems.length}</div>
          <div className="text-[11px] text-slate-500">
            {menuItems.filter((m) => m.isAvailable).length} currently active
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Kitchen Rating</span>
            <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-slate-900">{restaurant.rating.toFixed(1)}</div>
          <div className="text-[11px] text-slate-500">{restaurant.totalReviews} guest reviews</div>
        </div>
      </div>

      {/* Real-time Order Notifications Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                permissionStatus === 'granted'
                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                  : 'bg-amber-50 text-amber-600 border border-amber-200'
              }`}
            >
              {permissionStatus === 'granted' ? (
                <BellRing className="w-5 h-5 animate-bounce" />
              ) : (
                <Bell className="w-5 h-5" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-slate-900 text-sm">
                  Restaurant Push Notifications & Customer Location Alerts
                </span>
                {permissionStatus === 'granted' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800">
                    <Check className="w-3 h-3" />
                    <span>🔔 Order notifications enabled</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                    <span>Disabled</span>
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                {permissionStatus === 'granted'
                  ? 'Active: Push notifications will sound & alert you even when website is closed or in background.'
                  : 'Notifications are disabled. Enable browser notifications to receive new order alerts.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
            {permissionStatus === 'granted' ? (
              <button
                type="button"
                onClick={handleSendTestNotification}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-2 transition-transform active:scale-95 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5 text-amber-400" />
                <span>Send Test Notification</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleEnableNotifications}
                disabled={isRequestingPermission}
                className="px-4 py-2.5 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white text-xs font-extrabold rounded-xl shadow-md shadow-orange-600/20 flex items-center gap-2 transition-transform active:scale-95 cursor-pointer"
              >
                <BellRing className="w-3.5 h-3.5" />
                <span>{isRequestingPermission ? 'Requesting...' : 'Enable Order Notifications'}</span>
              </button>
            )}
          </div>
        </div>

        {testAlertBanner && (
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 flex items-center justify-between animate-in fade-in">
            <span className="font-semibold">{testAlertBanner}</span>
            <button
              onClick={() => setTestAlertBanner(null)}
              className="text-slate-400 hover:text-slate-600 font-bold ml-2"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap border-b border-slate-200 gap-1">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 px-4 font-bold text-xs transition-colors border-b-2 cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'orders'
              ? 'border-orange-600 text-orange-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Live Incoming Orders ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('owner_settings')}
          className={`pb-3 px-4 font-bold text-xs transition-colors border-b-2 cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'owner_settings'
              ? 'border-orange-600 text-orange-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
          <span>Owner Mobile & Notification Setup</span>
        </button>

        <button
          onClick={() => setActiveTab('menu')}
          className={`pb-3 px-4 font-bold text-xs transition-colors border-b-2 cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'menu'
              ? 'border-orange-600 text-orange-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Store className="w-3.5 h-3.5" />
          <span>Menu Management ({menuItems.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`pb-3 px-4 font-bold text-xs transition-colors border-b-2 cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'profile'
              ? 'border-orange-600 text-orange-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>Restaurant Settings & Location Map</span>
        </button>
      </div>

      {/* TAB: OWNER MOBILE & NOTIFICATION SETUP */}
      {activeTab === 'owner_settings' && (
        <div className="space-y-6">
          {/* Persistence Guarantee Banner */}
          <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-2 border-emerald-300/80 rounded-3xl p-6 shadow-sm space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-600/20">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-extrabold text-sm sm:text-base text-emerald-950 flex items-center gap-2">
                  <span>Permanent Owner Profile & Mobile Notification</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-200 text-emerald-900 text-[10px] font-black uppercase">
                    Locked & Protected
                  </span>
                </h3>
                <p className="text-xs text-emerald-800 leading-relaxed">
                  The mobile number and restaurant details entered here are permanently saved in local storage. All customer order alerts will be dispatched directly to this mobile phone.
                </p>
              </div>
            </div>
          </div>

          {/* Success Banner */}
          {saveAlertMessage && (
            <div className="p-4 bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold rounded-2xl flex items-center gap-2 shadow-xs">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <span>{saveAlertMessage}</span>
            </div>
          )}

          {/* Test Alert Sent Banner */}
          {testSentMsg && (
            <div className="p-4 bg-blue-100 border border-blue-300 text-blue-900 text-xs font-bold rounded-2xl flex items-center gap-2 shadow-xs">
              <Smartphone className="w-5 h-5 text-blue-700 shrink-0" />
              <span>{testSentMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 cols: Edit Owner Profile Form */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm">
                    Owner Contact Details & Alert Mobile
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Update your contact phone where customer orders should be dispatched
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClearOwnerInfo}
                  className="text-xs font-bold text-slate-500 hover:text-orange-600 flex items-center gap-1 cursor-pointer"
                  title="Clear form"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>

              <form onSubmit={handleSaveOwnerInfo} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Owner Name */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Owner Full Name <span className="text-orange-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={ownerNameInput}
                      onChange={(e) => setOwnerNameInput(e.target.value)}
                      placeholder="e.g. Rameshchandra Patel"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    />
                  </div>

                  {/* Owner Phone */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Alert Mobile Number <span className="text-orange-600">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={ownerPhoneInput}
                        onChange={(e) => setOwnerPhoneInput(e.target.value)}
                        placeholder="+91 98980 54321"
                        className="w-full pl-9 pr-3.5 py-2.5 border border-slate-200 rounded-xl font-mono font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Customer orders will be routed to this phone number
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Owner Email */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Owner Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={ownerEmailInput}
                      onChange={(e) => setOwnerEmailInput(e.target.value)}
                      placeholder="owner@suratlocho.com"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    />
                  </div>

                  {/* Shop Name */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Shop / Restaurant Name
                    </label>
                    <input
                      type="text"
                      required
                      value={ownerShopNameInput}
                      onChange={(e) => setOwnerShopNameInput(e.target.value)}
                      placeholder="Surti Locho & Khaman Center"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Shop Address */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Shop Address in Surat
                  </label>
                  <input
                    type="text"
                    required
                    value={ownerAddressInput}
                    onChange={(e) => setOwnerAddressInput(e.target.value)}
                    placeholder="Shop 12, Prime Arcade, Anand Mahal Road, Adajan, Surat, Gujarat"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>

                {/* WhatsApp Alerts Toggle */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-emerald-600" />
                      <span>Instant WhatsApp Order Alerts</span>
                    </span>
                    <p className="text-[11px] text-slate-500">
                      When active, generates formatted 1-click WhatsApp order receipts
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOwnerWhatsAppEnabled(!ownerWhatsAppEnabled)}
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      ownerWhatsAppEnabled ? 'bg-emerald-600' : 'bg-slate-300'
                    }`}
                  >
                    <div
                      className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                        ownerWhatsAppEnabled ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Action Buttons */}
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
                    onClick={handleTestOwnerAlert}
                    className="px-5 py-3 bg-slate-900 hover:bg-black text-white font-bold rounded-xl shadow-xs active:scale-98 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5 text-orange-400" />
                    <span>Send Test Order to Mobile</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Right 1 col: Live Alert Preview & Status */}
            <div className="space-y-4">
              <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
                  <Smartphone className="w-4 h-4 text-orange-600" />
                  <span>Current Saved Destination</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1.5 text-xs">
                  <div className="text-[11px] text-slate-500 font-medium">Registered Owner Phone:</div>
                  <div className="font-mono text-sm font-black text-emerald-700">
                    {ownerInfo.phone}
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium pt-1">Store Name:</div>
                  <div className="font-bold text-slate-800">{ownerInfo.shopName}</div>
                  <div className="text-[11px] text-slate-500 font-medium pt-1">Last Updated:</div>
                  <div className="text-[11px] text-slate-600">
                    {new Date(ownerInfo.lastUpdated).toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Sample incoming message preview */}
              <div className="bg-emerald-950 text-white rounded-3xl p-5 shadow-lg space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-emerald-400 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp / SMS Alert Preview</span>
                  </span>
                  <span className="text-[10px] bg-emerald-800/80 px-2 py-0.5 rounded-full font-bold">
                    To: {ownerInfo.phone}
                  </span>
                </div>
                <div className="bg-emerald-900/60 p-3.5 rounded-2xl font-mono text-[11px] text-emerald-100 whitespace-pre-wrap leading-relaxed border border-emerald-800/50">
{`🚨 *NEW ORDER RECEIVED!*
🏪 *Shop:* ${ownerInfo.shopName}
📦 *Order ID:* #ORD-849201
👤 *Customer:* Rahul Patel
📞 *Customer Phone:* +91 98250 12345
📧 *Email:* rahul@gmail.com
📍 *Address:* Flat 402, Shivam Heights, Vesu, Surat
🍛 *Items:* 
  • 2x Butter Surti Locho
  • 1x Nylon Khaman (250g)
💰 *Total Bill:* ₹292.50 (COD)`}
                </div>
                <p className="text-[10px] text-emerald-300/80">
                  This exact formatted payload is dispatched immediately when any customer confirms an order.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: LIVE ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-xs text-slate-500">
              No orders placed for this restaurant yet.
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-sm text-slate-900">Order #{order.id}</span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-800">
                        {order.orderStatus.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Customer: <strong>{order.customerName}</strong> ({order.customerPhone}) •{' '}
                      {new Date(order.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="text-base font-black text-slate-900">{formatPrice(order.total)}</div>
                    <div className="text-[11px] text-slate-400">
                      {order.paymentMethod} • {order.paymentStatus}
                    </div>
                  </div>
                </div>

                {/* Items */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {order.items.map((it, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between"
                    >
                      <span className="font-semibold text-slate-800">
                        {it.quantity}x {it.name}
                      </span>
                      <span className="font-bold text-slate-700">
                        {formatPrice(it.price * it.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-orange-50/70 border border-orange-200/80 rounded-2xl">
                  <div className="text-xs text-slate-700">
                    <span className="font-extrabold text-orange-950 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                      <span>Deliver to: {order.deliveryAddress.street}, {order.deliveryAddress.city}</span>
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono ml-5">
                      GPS ({order.deliveryAddress.lat.toFixed(4)}, {order.deliveryAddress.lng.toFixed(4)})
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`tel:${order.customerPhone}`}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-xs transition-transform active:scale-95"
                    >
                      <Phone className="w-3 h-3" />
                      <span>Call</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => setSelectedOrderForDetails(order)}
                      className="px-3.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-extrabold rounded-xl shadow-xs flex items-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>View Customer Location</span>
                    </button>
                  </div>
                </div>

                {/* Status Advancement Actions for Kitchen */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-bold text-slate-500">Advance Kitchen Step:</span>

                  <div className="flex flex-wrap items-center gap-2">
                    {order.orderStatus === 'PLACED' && (
                      <button
                        onClick={() => handleUpdateStatus(order.id, 'CONFIRMED')}
                        className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs cursor-pointer"
                      >
                        Accept Order (Confirm)
                      </button>
                    )}

                    {(order.orderStatus === 'PLACED' || order.orderStatus === 'CONFIRMED') && (
                      <button
                        onClick={() => handleUpdateStatus(order.id, 'PREPARING')}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs cursor-pointer"
                      >
                        Start Preparing
                      </button>
                    )}

                    {order.orderStatus === 'PREPARING' && (
                      <button
                        onClick={() => handleUpdateStatus(order.id, 'READY_FOR_PICKUP')}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer"
                      >
                        Mark Ready for Courier Pickup
                      </button>
                    )}

                    {order.orderStatus !== 'DELIVERED' && order.orderStatus !== 'CANCELLED' && (
                      <button
                        onClick={() => handleUpdateStatus(order.id, 'CANCELLED')}
                        className="px-3 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold cursor-pointer"
                      >
                        Reject / Cancel
                      </button>
                    )}

                    <button
                      onClick={() => setSelectedOrderForDetails(order)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Navigation className="w-3 h-3 text-orange-600" />
                      <span>Inspect Map</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: MENU DISHES */}
      {activeTab === 'menu' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-slate-900 text-base">Menu Items</h3>
            <button
              onClick={() => openEditModal()}
              className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Dish</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {menuItems.map((dish) => (
              <div
                key={dish.id}
                className="bg-white rounded-3xl border border-slate-200 p-4 flex flex-col justify-between space-y-3"
              >
                <div className="flex gap-3">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="w-20 h-20 rounded-2xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          dish.isVeg ? 'bg-emerald-500' : 'bg-red-500'
                        }`}
                      />
                      <span className="text-[10px] uppercase font-bold text-slate-400">
                        {dish.category}
                      </span>
                    </div>
                    <h4 className="font-extrabold text-xs text-slate-900 truncate mt-0.5">
                      {dish.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                      {dish.description}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-black text-slate-900">{formatPrice(dish.price)}</span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() =>
                        store.updateFoodItem(dish.id, { isAvailable: !dish.isAvailable })
                      }
                      className={`text-[11px] font-bold px-2 py-1 rounded-lg border ${
                        dish.isAvailable
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}
                    >
                      {dish.isAvailable ? 'In Stock' : 'Out of Stock'}
                    </button>

                    <button
                      onClick={() => openEditModal(dish)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => store.deleteFoodItem(dish.id)}
                      className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: RESTAURANT PROFILE & LOCATION */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-6">
          <div className="space-y-1">
            <h3 className="font-extrabold text-base text-slate-900">
              Kitchen Coordinates & OpenStreetMap Pin
            </h3>
            <p className="text-xs text-slate-500">
              Couriers will navigate directly to this pin for food pickup
            </p>
          </div>

          <MapPicker
            initialLat={restaurant.lat}
            initialLng={restaurant.lng}
            height="260px"
            onLocationSelect={(loc) => {
              store.updateRestaurant(restaurant.id, {
                lat: loc.lat,
                lng: loc.lng,
                address: loc.address || restaurant.address,
              });
            }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Restaurant Name</label>
              <input
                type="text"
                value={restaurant.name}
                onChange={(e) =>
                  store.updateRestaurant(restaurant.id, { name: e.target.value })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-600 mb-1">Contact Phone</label>
              <input
                type="text"
                value={restaurant.phone}
                onChange={(e) =>
                  store.updateRestaurant(restaurant.id, { phone: e.target.value })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
          </div>
        </div>
      )}

      {/* Food Edit Modal */}
      {isEditingDish && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 border border-slate-100 shadow-2xl">
            <h3 className="font-extrabold text-base text-slate-900">
              {dishId ? 'Edit Dish' : 'Add New Menu Item'}
            </h3>

            <form onSubmit={handleSaveDish} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Dish Name</label>
                <input
                  type="text"
                  required
                  value={dishName}
                  onChange={(e) => setDishName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Description</label>
                <textarea
                  required
                  rows={2}
                  value={dishDesc}
                  onChange={(e) => setDishDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    step="1"
                    required
                    value={dishPrice}
                    onChange={(e) => setDishPrice(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Category</label>
                  <select
                    value={dishCategory}
                    onChange={(e) => setDishCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  >
                    <option value="Snacks">Snacks & Locho</option>
                    <option value="Gujarati">Gujarati / Thali</option>
                    <option value="Pizza">Pizza</option>
                    <option value="Burger">Burger</option>
                    <option value="Biryani">Biryani</option>
                    <option value="Chinese">Chinese</option>
                    <option value="Desserts">Desserts / Sweets</option>
                    <option value="Beverages">Beverages & Shakes</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Image URL</label>
                <input
                  type="url"
                  required
                  value={dishImage}
                  onChange={(e) => setDishImage(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="vegCheck"
                  checked={dishIsVeg}
                  onChange={(e) => setDishIsVeg(e.target.checked)}
                  className="w-4 h-4 text-orange-600 rounded"
                />
                <label htmlFor="vegCheck" className="font-semibold text-slate-700">
                  Mark as Pure Vegetarian
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditingDish(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold shadow-xs"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Owner Order Details Modal with Customer Location & Interactive Map */}
      <OwnerOrderDetailsModal
        order={selectedOrderForDetails}
        isOpen={!!selectedOrderForDetails}
        onClose={() => setSelectedOrderForDetails(null)}
        onUpdateStatus={handleUpdateStatus}
      />
    </div>
  );
};
