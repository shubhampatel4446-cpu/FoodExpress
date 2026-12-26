import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import {
  X,
  Phone,
  Navigation,
  MapPin,
  Clock,
  CreditCard,
  ChefHat,
  CheckCircle2,
  ExternalLink,
  Store,
  Compass,
} from 'lucide-react';
import { Order, OrderStatus } from '../types';
import { formatPrice } from '../utils/currency';
import { createCustomMarker } from '../utils/mapIcons';

interface OwnerOrderDetailsModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus?: (orderId: string, newStatus: OrderStatus) => void;
}

export const OwnerOrderDetailsModal: React.FC<OwnerOrderDetailsModalProps> = ({
  order,
  isOpen,
  onClose,
  onUpdateStatus,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const customerMarkerRef = useRef<L.Marker | null>(null);
  const restaurantMarkerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!isOpen || !order || !mapContainerRef.current) return;

    // Small delay to ensure modal transition finishes
    const timer = setTimeout(() => {
      if (!mapContainerRef.current) return;

      // Clean existing instance
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      const custLat = order.deliveryAddress.lat;
      const custLng = order.deliveryAddress.lng;
      const restLat = order.restaurantLat || 21.1702;
      const restLng = order.restaurantLng || 72.8311;

      // Initialize map centered between restaurant and customer
      const midLat = (custLat + restLat) / 2;
      const midLng = (custLng + restLng) / 2;

      const map = L.map(mapContainerRef.current, {
        center: [midLat, midLng],
        zoom: 13,
        scrollWheelZoom: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);

      // 1. Restaurant Marker
      const restIcon = createCustomMarker('restaurant');
      const restMarker = L.marker([restLat, restLng], { icon: restIcon })
        .addTo(map)
        .bindPopup(
          `<div class="text-xs p-1 font-sans">
            <strong class="text-slate-900 block font-bold">${order.restaurantName}</strong>
            <span class="text-slate-500">${order.restaurantAddress || 'Kitchen Location'}</span>
          </div>`
        );
      restaurantMarkerRef.current = restMarker;

      // 2. Customer Delivery Location Marker (Highlighted)
      const custIcon = createCustomMarker('customer');
      const custMarker = L.marker([custLat, custLng], { icon: custIcon })
        .addTo(map)
        .bindPopup(
          `<div class="text-xs p-1 font-sans">
            <strong class="text-orange-600 block font-bold">📍 Customer Delivery Location</strong>
            <span class="text-slate-900 font-semibold block">${order.customerName}</span>
            <span class="text-slate-600 block">${order.deliveryAddress.street}, ${order.deliveryAddress.city}</span>
            <span class="text-slate-400 text-[10px] font-mono block mt-1">(${custLat.toFixed(4)}, ${custLng.toFixed(4)})</span>
          </div>`
        )
        .openPopup();
      customerMarkerRef.current = custMarker;

      // 3. Connect Route line between restaurant and customer
      const routeLine = L.polyline(
        [
          [restLat, restLng],
          [custLat, custLng],
        ],
        {
          color: '#ea580c',
          weight: 4,
          dashArray: '8, 8',
          opacity: 0.8,
        }
      ).addTo(map);

      // Fit bounds to show both restaurant and customer
      const bounds = L.latLngBounds([
        [restLat, restLng],
        [custLat, custLng],
      ]);
      map.fitBounds(bounds, { padding: [50, 50] });

      mapRef.current = map;
    }, 150);

    return () => {
      clearTimeout(timer);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [isOpen, order]);

  if (!isOpen || !order) return null;

  const centerOnCustomer = () => {
    if (mapRef.current) {
      mapRef.current.flyTo([order.deliveryAddress.lat, order.deliveryAddress.lng], 16, {
        animate: true,
        duration: 1,
      });
      customerMarkerRef.current?.openPopup();
    }
  };

  const centerOnRestaurant = () => {
    if (mapRef.current && order.restaurantLat && order.restaurantLng) {
      mapRef.current.flyTo([order.restaurantLat, order.restaurantLng], 16, {
        animate: true,
        duration: 1,
      });
      restaurantMarkerRef.current?.openPopup();
    }
  };

  const openInDeviceMaps = () => {
    const lat = order.deliveryAddress.lat;
    const lng = order.deliveryAddress.lng;
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-3 sm:p-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-black text-lg text-slate-900">Order #{order.id}</span>
              <span className="text-xs font-black px-2.5 py-1 rounded-full bg-orange-100 text-orange-800 uppercase tracking-wider">
                {order.orderStatus.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>
                Received at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} •{' '}
                {new Date(order.createdAt).toLocaleDateString()}
              </span>
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Customer & Location Highlight Header Card */}
          <div className="bg-orange-50/60 border border-orange-200 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-orange-600">
                Customer & Delivery Destination
              </div>
              <div className="text-base font-black text-slate-900 flex items-center gap-2">
                <span>{order.customerName}</span>
                <span className="text-xs font-normal text-slate-500">({order.customerPhone})</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed font-medium">
                📍 {order.deliveryAddress.street}, {order.deliveryAddress.city}
              </p>
              <div className="text-[11px] font-mono text-slate-500">
                GPS: {order.deliveryAddress.lat.toFixed(5)}, {order.deliveryAddress.lng.toFixed(5)}
              </div>
            </div>

            {/* Customer Contact & Map Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href={`tel:${order.customerPhone}`}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-2 transition-transform active:scale-95"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Customer</span>
              </a>

              <button
                type="button"
                onClick={centerOnCustomer}
                className="px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-2 transition-transform active:scale-95"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>View Customer Location</span>
              </button>

              <button
                type="button"
                onClick={openInDeviceMaps}
                className="px-3.5 py-2.5 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold rounded-xl border border-slate-300 shadow-xs flex items-center gap-2 transition-colors"
                title="Open in Google Maps / Navigation app"
              >
                <Compass className="w-3.5 h-3.5 text-blue-600" />
                <span>Open in Maps</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Interactive Map Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span className="flex items-center gap-1.5">
                <Navigation className="w-4 h-4 text-orange-600" />
                <span>Live Route: Restaurant Kitchen ➔ Customer Delivery Pin</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={centerOnRestaurant}
                  className="text-[11px] text-slate-600 hover:text-orange-600 underline font-medium cursor-pointer"
                >
                  🏪 Center Restaurant
                </button>
                <span className="text-slate-300">•</span>
                <button
                  onClick={centerOnCustomer}
                  className="text-[11px] text-orange-600 hover:text-orange-700 underline font-bold cursor-pointer"
                >
                  📍 Center Customer
                </button>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-inner relative">
              <div ref={mapContainerRef} style={{ height: '280px', width: '100%' }} />
              <div className="absolute bottom-2 left-2 z-1000 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-700 shadow-xs">
                📍 Pin: {order.deliveryAddress.street}
              </div>
            </div>
          </div>

          {/* Ordered Food Items List */}
          <div className="space-y-3">
            <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <ChefHat className="w-4 h-4 text-orange-600" />
              <span>Dishes to Prepare ({order.items.reduce((s, i) => s + i.quantity, 0)} items)</span>
            </h4>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
              {order.items.map((it, idx) => (
                <div key={idx} className="p-3.5 bg-white flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-orange-100 text-orange-800 font-extrabold flex items-center justify-center shrink-0">
                      {it.quantity}x
                    </span>
                    <div>
                      <span className="font-bold text-slate-900 block">{it.name}</span>
                      <span className="text-slate-400 text-[11px]">{formatPrice(it.price)} each</span>
                    </div>
                  </div>
                  <span className="font-bold text-slate-800 text-sm">
                    {formatPrice(it.price * it.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Billing & Payment Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="font-bold text-slate-800 flex items-center gap-1.5 mb-1">
                <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                <span>Payment Details</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Payment Mode:</span>
                <span className="font-semibold text-slate-900">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Payment Status:</span>
                <span className={`font-bold ${order.paymentStatus === 'PAID' ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {order.paymentStatus}
                </span>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Food Items Subtotal:</span>
                <span className="font-semibold text-slate-900">{formatPrice(order.itemTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Fee:</span>
                <span className="font-semibold text-slate-900">{formatPrice(order.deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Taxes & Service:</span>
                <span className="font-semibold text-slate-900">{formatPrice(order.tax)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Coupon Discount:</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-200 flex justify-between font-black text-sm text-slate-900">
                <span>Total Amount:</span>
                <span className="text-orange-600">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer: Kitchen Step Advancement Buttons */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="text-xs font-bold text-slate-500">
            Current Status: <span className="text-slate-900 uppercase font-black">{order.orderStatus.replace(/_/g, ' ')}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {order.orderStatus === 'PLACED' && onUpdateStatus && (
              <button
                type="button"
                onClick={() => onUpdateStatus(order.id, 'CONFIRMED')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs"
              >
                Accept Order (Confirm)
              </button>
            )}

            {(order.orderStatus === 'PLACED' || order.orderStatus === 'CONFIRMED') && onUpdateStatus && (
              <button
                type="button"
                onClick={() => onUpdateStatus(order.id, 'PREPARING')}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-xs"
              >
                Start Preparing
              </button>
            )}

            {order.orderStatus === 'PREPARING' && onUpdateStatus && (
              <button
                type="button"
                onClick={() => onUpdateStatus(order.id, 'READY_FOR_PICKUP')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Mark Ready for Pickup</span>
              </button>
            )}

            {order.orderStatus !== 'DELIVERED' && order.orderStatus !== 'CANCELLED' && onUpdateStatus && (
              <button
                type="button"
                onClick={() => onUpdateStatus(order.id, 'CANCELLED')}
                className="px-3 py-2 border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold rounded-xl"
              >
                Reject Order
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
