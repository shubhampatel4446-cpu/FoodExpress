import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Clock,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  MapPin,
} from 'lucide-react';
import { store } from '../services/store';
import { useAuth } from '../services/auth';
import { useCart } from '../services/cart';
import { Order } from '../types';
import { formatPrice } from '../utils/currency';

interface OrdersPageProps {
  onNavigate: (path: string) => void;
}

export const OrdersPage: React.FC<OrdersPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { addItem } = useCart();
  const currentUserId = user?.id;

  const loadOrders = () => {
    const all = store.getOrders();
    if (!currentUserId) {
      return all;
    }
    return all.filter((o) => o.userId === currentUserId || o.userId === 'usr_demo_customer' || o.userId === 'guest');
  };

  const [orders, setOrders] = useState<Order[]>(loadOrders);
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'COMPLETED'>('ACTIVE');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Real-time synchronization
  useEffect(() => {
    const handleUpdate = () => {
      setOrders(loadOrders());
    };
    const unsubscribe = store.subscribe('orders', handleUpdate);
    return () => unsubscribe();
  }, [currentUserId]);

  const activeOrders = orders.filter(
    (o) => o.orderStatus !== 'DELIVERED' && o.orderStatus !== 'CANCELLED'
  );
  const pastOrders = orders.filter(
    (o) => o.orderStatus === 'DELIVERED' || o.orderStatus === 'CANCELLED'
  );

  const displayedOrders = activeTab === 'ACTIVE' ? activeOrders : pastOrders;

  const handleReorder = (order: Order) => {
    const allFoods = store.getFoodItems(order.restaurantId);
    let addedCount = 0;

    order.items.forEach((item) => {
      const match = allFoods.find((f) => f.id === item.foodId);
      if (match) {
        addItem(match, item.quantity);
        addedCount += item.quantity;
      }
    });

    if (addedCount > 0) {
      setToastMsg(`Added ${addedCount} items to cart! Opening checkout...`);
      setTimeout(() => onNavigate('/cart'), 600);
    } else {
      setToastMsg('These items are currently not available.');
      setTimeout(() => setToastMsg(null), 3000);
    }
  };

  const getStatusBadge = (status: Order['orderStatus']) => {
    switch (status) {
      case 'DELIVERED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Delivered
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-800 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> Cancelled
          </span>
        );
      case 'OUT_FOR_DELIVERY':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 animate-pulse flex items-center gap-1">
            <Clock className="w-3 h-3" /> Out for Delivery
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 text-orange-800 flex items-center gap-1">
            <Clock className="w-3 h-3" /> {status.replace(/_/g, ' ')}
          </span>
        );
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            My Orders
          </h1>
          <p className="text-xs text-slate-500">Track current meals and view your dining history</p>
        </div>

        {/* Tab switch */}
        <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 self-start">
          <button
            onClick={() => setActiveTab('ACTIVE')}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'ACTIVE'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Live Active ({activeOrders.length})
          </button>
          <button
            onClick={() => setActiveTab('COMPLETED')}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'COMPLETED'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Past Orders ({pastOrders.length})
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-2xl flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Orders List */}
      {displayedOrders.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
          <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">
            {activeTab === 'ACTIVE' ? 'No active orders right now' : 'No past orders found'}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Hungry? Browse our top kitchens and order your favorite lunch or dinner now.
          </p>
          <button
            onClick={() => onNavigate('/restaurants')}
            className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl shadow-xs"
          >
            Explore Restaurants
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {displayedOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-3xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-base text-slate-900">
                      {order.restaurantName}
                    </h3>
                    {getStatusBadge(order.orderStatus)}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                    <span>Order #{order.id}</span>
                    <span>•</span>
                    <span>
                      {new Date(order.createdAt).toLocaleDateString()}{' '}
                      {new Date(order.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>

                <div className="text-right sm:self-auto">
                  <div className="text-base font-black text-slate-900">{formatPrice(order.total)}</div>
                  <div className="text-[11px] text-slate-400">
                    {order.paymentMethod.replace(/_/g, ' ')}
                  </div>
                </div>
              </div>

              {/* Items summary */}
              <div className="text-xs text-slate-600 space-y-1">
                {order.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>
                      {it.quantity}x {it.name}
                    </span>
                    <span className="font-medium text-slate-700">
                      {formatPrice(it.price * it.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Delivery destination */}
              <div className="text-xs text-slate-500 flex items-center gap-1.5 pt-1">
                <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                <span className="truncate">
                  {order.deliveryAddress.street}, {order.deliveryAddress.city}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => onNavigate(`/restaurant/${order.restaurantId}`)}
                  className="text-xs font-bold text-slate-600 hover:text-slate-900"
                >
                  View Restaurant Menu
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleReorder(order)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reorder</span>
                  </button>

                  <button
                    onClick={() => onNavigate(`/track/${order.id}`)}
                    className="px-4 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                  >
                    <span>Track Order</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
