import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  ChevronLeft,
  Bike,
  Store,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { store } from '../services/store';
import { LiveTrackingMap } from '../components/LiveTrackingMap';
import { Order, OrderStatus } from '../types';
import { formatPrice } from '../utils/currency';

interface OrderTrackingPageProps {
  orderId: string;
  onNavigate: (path: string) => void;
}

export const OrderTrackingPage: React.FC<OrderTrackingPageProps> = ({ orderId, onNavigate }) => {
  const [order, setOrder] = useState<Order | undefined>(() => store.getOrderById(orderId));

  // Real-time listener: subscribe to order changes!
  useEffect(() => {
    const handleUpdate = () => {
      setOrder(store.getOrderById(orderId));
    };

    const unsubscribe = store.subscribe('orders', handleUpdate);
    return () => unsubscribe();
  }, [orderId]);

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-slate-900">Order Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">We could not locate order #{orderId}.</p>
        <button
          onClick={() => onNavigate('/orders')}
          className="mt-4 px-5 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold"
        >
          View My Orders
        </button>
      </div>
    );
  }

  const steps: { key: OrderStatus; label: string; desc: string }[] = [
    { key: 'PLACED', label: 'Order Placed', desc: 'Sent to restaurant kitchen' },
    { key: 'CONFIRMED', label: 'Confirmed', desc: 'Kitchen accepted the ticket' },
    { key: 'PREPARING', label: 'Preparing', desc: 'Fresh ingredients on the stove' },
    { key: 'READY_FOR_PICKUP', label: 'Ready for Pickup', desc: 'Packaged hot & sealed' },
    { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', desc: 'Rider is on the way' },
    { key: 'DELIVERED', label: 'Delivered', desc: 'Enjoy your meal!' },
  ];

  const statusOrder: OrderStatus[] = [
    'PLACED',
    'CONFIRMED',
    'PREPARING',
    'READY_FOR_PICKUP',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
  ];

  const currentStepIndex = statusOrder.indexOf(order.orderStatus);
  const isCancelled = order.orderStatus === 'CANCELLED';

  // Demo status advancement helper so user can test the live flow without switching windows
  const advanceSimulatedStatus = () => {
    if (currentStepIndex < statusOrder.length - 1) {
      const nextStatus = statusOrder[currentStepIndex + 1];
      store.updateOrderStatus(order.id, nextStatus);
    }
  };

  const handleCancelOrder = () => {
    if (window.confirm('Are you sure you want to cancel this order?')) {
      store.updateOrderStatus(order.id, 'CANCELLED', 'Cancelled by customer');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => onNavigate('/orders')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to My Orders</span>
        </button>

        {/* Live sync badge */}
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          <span>Live Firestore Sync Active</span>
        </div>
      </div>

      {/* Main Grid: Map & Order details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Live Map & Status Milestones */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-slate-900">Order #{order.id}</h1>
                <span
                  className={`text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                    isCancelled
                      ? 'bg-red-100 text-red-700'
                      : order.orderStatus === 'DELIVERED'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-orange-100 text-orange-700 animate-pulse'
                  }`}
                >
                  {order.orderStatus.replace(/_/g, ' ')}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Placed on {new Date(order.createdAt).toLocaleDateString()} at{' '}
                {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>

            {/* Quick Simulation Trigger for testing */}
            {!isCancelled && order.orderStatus !== 'DELIVERED' && (
              <div className="flex items-center gap-2">
                <button
                  onClick={advanceSimulatedStatus}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 shadow-xs"
                  title="Advance order status to next milestone"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Simulate Next Step</span>
                </button>

                {currentStepIndex <= 1 && (
                  <button
                    onClick={handleCancelOrder}
                    className="px-3 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold transition-colors"
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Interactive Live Leaflet Map */}
          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between text-xs px-2">
              <span className="font-extrabold text-slate-800 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-orange-600" />
                Live Courier & Route Tracking (OpenStreetMap)
              </span>
              <span className="text-slate-400">ETA: {order.estimatedDeliveryTime}</span>
            </div>

            <LiveTrackingMap
              restaurantLat={order.restaurantLat}
              restaurantLng={order.restaurantLng}
              restaurantName={order.restaurantName}
              customerLat={order.deliveryAddress.lat}
              customerLng={order.deliveryAddress.lng}
              customerName={order.deliveryAddress.street}
              deliveryLat={order.deliveryPartnerLat}
              deliveryLng={order.deliveryPartnerLng}
              deliveryName={order.deliveryPartnerName}
              height="380px"
            />
          </div>

          {/* Status Timeline */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <h3 className="font-extrabold text-sm text-slate-900">Order Milestones</h3>

            {isCancelled ? (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 font-medium">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>
                  This order was cancelled. {order.cancellationReason && `Reason: ${order.cancellationReason}`}
                </span>
              </div>
            ) : (
              <div className="relative pl-6 space-y-8 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {steps.map((step, idx) => {
                  const isCompleted = currentStepIndex >= idx;
                  const isCurrent = currentStepIndex === idx;

                  return (
                    <div key={step.key} className="relative flex items-start gap-4">
                      {/* Step Dot */}
                      <div
                        className={`absolute -left-6 mt-0.5 w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-black transition-all ${
                          isCompleted
                            ? 'bg-orange-600 ring-4 ring-orange-100'
                            : 'bg-slate-300'
                        }`}
                      >
                        {isCompleted ? '✓' : idx + 1}
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4
                            className={`text-xs font-bold ${
                              isCurrent
                                ? 'text-orange-600 text-sm'
                                : isCompleted
                                ? 'text-slate-900'
                                : 'text-slate-400'
                            }`}
                          >
                            {step.label}
                          </h4>
                          {isCurrent && (
                            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">
                              Current
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Details & Rider Card */}
        <div className="space-y-6">
          {/* Delivery Partner Info */}
          {order.deliveryPartnerName && (
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Assigned Delivery Partner
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center shrink-0">
                  <Bike className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-extrabold text-sm text-slate-900 truncate">
                    {order.deliveryPartnerName}
                  </h4>
                  <p className="text-xs text-slate-500">Express Delivery Fleet</p>
                </div>
                {order.deliveryPartnerPhone && (
                  <a
                    href={`tel:${order.deliveryPartnerPhone}`}
                    className="p-2.5 rounded-xl bg-orange-50 hover:bg-orange-600 hover:text-white text-orange-600 transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Restaurant Details */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Restaurant Partner
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-200 text-orange-600 flex items-center justify-center shrink-0">
                <Store className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-extrabold text-sm text-slate-900 truncate">
                  {order.restaurantName}
                </h4>
                <p className="text-[11px] text-slate-500 truncate">{order.restaurantAddress}</p>
              </div>
            </div>
          </div>

          {/* Delivery Address Details */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2 text-xs">
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Dropoff Location
            </div>
            <div className="font-bold text-slate-900">{order.deliveryAddress.label}</div>
            <p className="text-slate-600 leading-relaxed">{order.deliveryAddress.street}</p>
            <p className="text-slate-400">{order.deliveryAddress.city}</p>
          </div>

          {/* Order Items & Bill Breakdown */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Order Items ({order.items.length})
            </div>

            <div className="divide-y divide-slate-100 space-y-2">
              {order.items.map((item, idx) => (
                <div key={idx} className="pt-2 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-400">{item.quantity}x</span>
                    <span className="font-semibold text-slate-800">{item.name}</span>
                  </div>
                  <span className="font-bold text-slate-900">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span>{formatPrice(order.itemTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span>{formatPrice(order.deliveryFee)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>{formatPrice(order.tax)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Discount</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-200 flex justify-between font-black text-sm text-slate-900">
                <span>Grand Total</span>
                <span className="text-orange-600">{formatPrice(order.total)}</span>
              </div>
              <div className="text-[11px] text-slate-400 pt-1">
                Payment: {order.paymentMethod.replace(/_/g, ' ')} ({order.paymentStatus})
              </div>
            </div>

            {/* Quick Actions */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <button
                onClick={() => onNavigate('/')}
                className="w-full py-2.5 px-4 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Order More Food (New Order)</span>
              </button>
              <button
                onClick={() => onNavigate('/orders')}
                className="w-full py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-all flex items-center justify-center cursor-pointer"
              >
                <span>View All My Orders</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
