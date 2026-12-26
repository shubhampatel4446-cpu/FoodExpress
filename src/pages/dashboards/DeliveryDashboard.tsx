import React, { useState, useEffect } from 'react';
import {
  Bike,
  MapPin,
  Clock,
  Phone,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  Navigation,
  Play,
  Sparkles,
  ShieldCheck,
  User,
  Save,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../../services/auth';
import { store } from '../../services/store';
import { LiveTrackingMap } from '../../components/LiveTrackingMap';
import { Order } from '../../types';
import { formatPrice } from '../../utils/currency';

export const DeliveryDashboard: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();
  const riderProfile = store.getDeliveryPartnerProfile();

  const [activeTab, setActiveTab] = useState<'deliveries' | 'profile'>('deliveries');

  // Persistent rider custom fields
  const [riderName, setRiderName] = useState(riderProfile.riderName || user?.name || '');
  const [riderPhone, setRiderPhone] = useState(riderProfile.phone || user?.phone || '');
  const [riderVehicleType, setRiderVehicleType] = useState(riderProfile.vehicleType || 'Honda Activa / Scooter');
  const [riderVehicleNumber, setRiderVehicleNumber] = useState(riderProfile.vehicleNumber || '');
  const [riderCityArea, setRiderCityArea] = useState(riderProfile.cityArea || 'Surat, Gujarat');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  const riderId = user?.id || 'usr_demo_rider';

  const [isOnline, setIsOnline] = useState(true);
  const [orders, setOrders] = useState<Order[]>(() => store.getOrders());
  const [simulationProgress, setSimulationProgress] = useState(0.2);

  useEffect(() => {
    const handleUpdate = () => {
      setOrders(store.getOrders());
    };
    const unsubscribe = store.subscribe('orders', handleUpdate);
    return () => unsubscribe();
  }, []);

  const handleSaveRiderProfile = (e: React.FormEvent) => {
    e.preventDefault();
    store.saveDeliveryPartnerProfile({
      riderName: riderName.trim(),
      phone: riderPhone.trim(),
      vehicleType: riderVehicleType.trim(),
      vehicleNumber: riderVehicleNumber.trim(),
      cityArea: riderCityArea.trim(),
      isOnline,
    });
    setSaveSuccessMsg('✅ Rider profile saved successfully! These details will now appear on all delivery orders.');
    setTimeout(() => setSaveSuccessMsg(null), 6000);
  };

  const handleClearRiderProfile = () => {
    setRiderName('');
    setRiderPhone('');
    setRiderVehicleNumber('');
    setRiderCityArea('');
  };

  // Filter orders
  // 1. Orders already assigned to this rider
  const myActiveOrders = orders.filter(
    (o) =>
      o.deliveryPartnerId === riderId &&
      o.orderStatus !== 'DELIVERED' &&
      o.orderStatus !== 'CANCELLED'
  );

  // 2. Orders ready or preparing, without an assigned courier
  const availableOrders = orders.filter(
    (o) =>
      !o.deliveryPartnerId &&
      (o.orderStatus === 'CONFIRMED' ||
        o.orderStatus === 'PREPARING' ||
        o.orderStatus === 'READY_FOR_PICKUP')
  );

  // Completed orders
  const myCompletedOrders = orders.filter(
    (o) => o.deliveryPartnerId === riderId && o.orderStatus === 'DELIVERED'
  );

  const totalEarnings = myCompletedOrders.reduce((sum, o) => sum + o.deliveryFee + 2.5, 0);

  const activeOrder = myActiveOrders[0];

  const handleAcceptOrder = (orderId: string) => {
    const target = store.getOrderById(orderId);
    if (!target) return;

    // Start rider near the restaurant
    const startLat = target.restaurantLat + 0.002;
    const startLng = target.restaurantLng + 0.002;

    store.assignDeliveryPartner(orderId, {
      id: riderId,
      name: riderName.trim() || 'Delivery Partner',
      phone: riderPhone.trim() || '+91 98250 12345',
      lat: startLat,
      lng: startLng,
    });
  };

  const handleStepStatus = (orderId: string, status: Order['orderStatus']) => {
    store.updateOrderStatus(orderId, status);
  };

  // Live GPS movement simulation: interpolates rider coordinates between restaurant and customer
  const handleSimulateMovement = () => {
    if (!activeOrder) return;
    const nextProg = Math.min(simulationProgress + 0.25, 0.95);
    setSimulationProgress(nextProg);

    const rLat = activeOrder.restaurantLat;
    const rLng = activeOrder.restaurantLng;
    const cLat = activeOrder.deliveryAddress.lat;
    const cLng = activeOrder.deliveryAddress.lng;

    const currentLat = rLat + (cLat - rLat) * nextProg;
    const currentLng = rLng + (cLng - rLng) * nextProg;

    store.updateDeliveryLocation(activeOrder.id, currentLat, currentLng);
  };

  const handleMarkDelivered = (orderId: string) => {
    store.updateOrderStatus(orderId, 'DELIVERED');
    setSimulationProgress(0.2);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Tab Bar: Deliveries vs My Profile */}
      <div className="flex items-center justify-between flex-wrap gap-3 pb-2 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('deliveries')}
            className={`px-4 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'deliveries'
                ? 'bg-orange-600 text-white shadow-md'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Bike className="w-4 h-4" />
            <span>Delivery Orders</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <User className="w-4 h-4" />
            <span>My Rider Profile & Vehicle</span>
          </button>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Fill and save your delivery details here
        </div>
      </div>

      {saveSuccessMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-2xl flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shrink-0">
            <Bike className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black">
                {riderName.trim() || 'Delivery Partner (Click Profile to Fill Name)'}
              </h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                Verified Courier
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2 flex-wrap">
              <span>Mobile: <strong className="text-slate-200">{riderPhone || 'Not Set'}</strong></span>
              <span>•</span>
              <span>Vehicle: <strong className="text-slate-200">{riderVehicleType}</strong></span>
              {riderVehicleNumber && (
                <>
                  <span>•</span>
                  <span>Plate: <strong className="text-amber-400 font-mono">{riderVehicleNumber}</strong></span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Online/Offline Toggle & Edit Button */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="px-3 py-2 rounded-2xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span>✏️ Edit Profile</span>
          </button>

          <button
            onClick={() => setIsOnline(!isOnline)}
            className={`px-4 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-2 shadow-xs cursor-pointer ${
              isOnline
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-400'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isOnline ? 'bg-white animate-pulse' : 'bg-slate-500'
              }`}
            />
            <span>{isOnline ? 'You are Online' : 'You are Offline'}</span>
          </button>
        </div>
      </div>

      {/* TAB: MY RIDER PROFILE EDITOR */}
      {activeTab === 'profile' && (
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-black text-slate-900">
                My Rider Details & Vehicle Profile
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Fill your personal rider details here. Customers and restaurant owners will see these details during delivery.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClearRiderProfile}
              className="text-xs font-bold text-slate-500 hover:text-orange-600 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>

          <form onSubmit={handleSaveRiderProfile} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Rider Full Name <span className="text-orange-600">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={riderName}
                    onChange={(e) => setRiderName(e.target.value)}
                    placeholder="Enter full name (e.g. Ramesh Patel)"
                    className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Mobile Number <span className="text-orange-600">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={riderPhone}
                    onChange={(e) => setRiderPhone(e.target.value)}
                    placeholder="+91 98250 12345"
                    className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden font-bold"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Vehicle Type
                </label>
                <input
                  type="text"
                  value={riderVehicleType}
                  onChange={(e) => setRiderVehicleType(e.target.value)}
                  placeholder="e.g. Honda Activa 6G / Hero Splendor / Electric Bike"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Vehicle Plate Number
                </label>
                <input
                  type="text"
                  value={riderVehicleNumber}
                  onChange={(e) => setRiderVehicleNumber(e.target.value)}
                  placeholder="e.g. GJ-05-AA-1234"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl font-mono uppercase font-bold focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Operating Delivery Area (Surat)
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={riderCityArea}
                  onChange={(e) => setRiderCityArea(e.target.value)}
                  placeholder="e.g. Vesu / Adajan / Pal / Varachha, Surat"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <button
                type="submit"
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Rider Profile</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* TAB: DELIVERIES */}
      {activeTab === 'deliveries' && (
        <>
          {/* Rider Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Courier Earnings</span>
            <span className="font-black text-emerald-600 text-lg">₹</span>
          </div>
          <div className="text-2xl font-black text-slate-900">{formatPrice(totalEarnings)}</div>
          <div className="text-[11px] text-slate-500">Base delivery pay + tips</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Completed Trips</span>
            <CheckCircle2 className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{myCompletedOrders.length}</div>
          <div className="text-[11px] text-slate-500">100% on-time record</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Active Task</span>
            <Navigation className="w-5 h-5 text-orange-600" />
          </div>
          <div className="text-2xl font-black text-orange-600">
            {activeOrder ? '1 In Progress' : 'Idle'}
          </div>
          <div className="text-[11px] text-slate-500">
            {activeOrder ? `#${activeOrder.id}` : 'Waiting for next request'}
          </div>
        </div>
      </div>

      {/* ACTIVE DELIVERY NAVIGATION VIEW */}
      {activeOrder && (
        <section className="bg-white rounded-3xl border border-orange-200 shadow-lg p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 text-[11px] font-black uppercase">
                  Active Dispatch #{activeOrder.id}
                </span>
                <span className="text-xs font-extrabold text-slate-900">
                  Status: {activeOrder.orderStatus.replace(/_/g, ' ')}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Destination: {activeOrder.deliveryAddress.street}, {activeOrder.deliveryAddress.city}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleSimulateMovement}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-transform active:scale-95 cursor-pointer"
                title="Move rider icon closer to customer on live map"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Simulate GPS Move (Drive Closer)</span>
              </button>
            </div>
          </div>

          {/* Live OpenStreetMap view */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-orange-600" />
              Live Route Navigation (Kitchen ➔ Rider ➔ Customer)
            </div>
            <LiveTrackingMap
              restaurantLat={activeOrder.restaurantLat}
              restaurantLng={activeOrder.restaurantLng}
              restaurantName={activeOrder.restaurantName}
              customerLat={activeOrder.deliveryAddress.lat}
              customerLng={activeOrder.deliveryAddress.lng}
              customerName={activeOrder.deliveryAddress.street}
              deliveryLat={activeOrder.deliveryPartnerLat}
              deliveryLng={activeOrder.deliveryPartnerLng}
              deliveryName={riderName}
              height="340px"
            />
          </div>

          {/* Quick Step Actions for Courier */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs">
              <div className="font-bold text-slate-900">Payment to collect:</div>
              <div className="text-slate-600">
                {activeOrder.paymentMethod === 'CASH_ON_DELIVERY' ? (
                  <span className="text-amber-700 font-bold">
                    💵 Collect {formatPrice(activeOrder.total)} in Cash
                  </span>
                ) : (
                  <span className="text-emerald-700 font-bold">
                    ✓ Paid Online ({formatPrice(activeOrder.total)})
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {activeOrder.orderStatus !== 'OUT_FOR_DELIVERY' && (
                <button
                  onClick={() => handleStepStatus(activeOrder.id, 'OUT_FOR_DELIVERY')}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs"
                >
                  Picked Up & Out for Delivery
                </button>
              )}

              <button
                onClick={() => handleMarkDelivered(activeOrder.id)}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs"
              >
                Mark Order Delivered
              </button>

              <button
                onClick={() => onNavigate(`/track/${activeOrder.id}`)}
                className="px-3 py-2 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-xl"
              >
                View Customer Track Page
              </button>
            </div>
          </div>
        </section>
      )}

      {/* AVAILABLE REQUESTS TO ACCEPT */}
      <section className="space-y-4">
        <h2 className="text-lg font-black text-slate-900">
          Available Deliveries ({availableOrders.length})
        </h2>

        {!isOnline ? (
          <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 text-xs text-slate-500">
            You are currently offline. Switch your status to Online to accept delivery requests.
          </div>
        ) : availableOrders.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 text-xs text-slate-500">
            No unassigned deliveries waiting right now. New orders will appear here automatically!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 hover:border-orange-300 transition-all shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-slate-900">
                    Order #{order.id}
                  </span>
                  <span className="text-xs font-black text-emerald-600">
                    +{formatPrice(order.deliveryFee + 40)} Earnings
                  </span>
                </div>

                <div className="text-xs space-y-1 text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-orange-600"></span>
                    <strong>Pickup:</strong> {order.restaurantName} ({order.restaurantAddress})
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                    <strong>Drop:</strong> {order.deliveryAddress.street},{' '}
                    {order.deliveryAddress.city}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    {order.items.length} items • Status: {order.orderStatus}
                  </span>

                  <button
                    onClick={() => handleAcceptOrder(order.id)}
                    className="px-4 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl shadow-xs active:scale-95 transition-all cursor-pointer"
                  >
                    Accept Delivery
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      </>
      )}
    </div>
  );
};
