import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, Tag, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../services/cart';
import { formatPrice } from '../utils/currency';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose, onNavigate }) => {
  const {
    items,
    restaurantName,
    updateQuantity,
    removeItem,
    subtotal,
    deliveryFee,
    tax,
    discount,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    grandTotal,
    clearCart,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

  if (!isOpen) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput.trim());
    if (!res.success) {
      setCouponError(res.error || 'Failed to apply coupon');
    } else {
      setCouponInput('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-orange-600" />
                <h2 className="text-lg font-bold text-slate-900">Your Basket</h2>
              </div>
              {restaurantName && (
                <p className="text-xs text-slate-500 mt-0.5">From {restaurantName}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {items.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-xs text-slate-400 hover:text-red-500 font-medium px-2 py-1"
                >
                  Clear
                </button>
              )}
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Body */}
          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-orange-50 flex items-center justify-center text-orange-600 mb-4">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-800 mb-1">Your cart is empty</h3>
              <p className="text-xs text-slate-500 mb-6 max-w-xs">
                Good food is always cooking! Add delicious dishes from our top restaurants.
              </p>
              <button
                onClick={() => {
                  onClose();
                  onNavigate('/restaurants');
                }}
                className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl shadow-md transition-transform active:scale-95"
              >
                Explore Restaurants
              </button>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Items List */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.foodItem.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors"
                  >
                    <img
                      src={item.foodItem.image}
                      alt={item.foodItem.name}
                      className="w-14 h-14 rounded-lg object-cover shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2.5 h-2.5 rounded-xs border ${
                            item.foodItem.isVeg
                              ? 'border-emerald-600 bg-emerald-100'
                              : 'border-red-600 bg-red-100'
                          }`}
                        />
                        <h4 className="text-xs font-bold text-slate-900 truncate">
                          {item.foodItem.name}
                        </h4>
                      </div>
                      <div className="text-xs font-semibold text-slate-700 mt-1">
                        {formatPrice(item.foodItem.price * item.quantity)}
                      </div>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 shrink-0">
                      <button
                        onClick={() => updateQuantity(item.foodItem.id, item.quantity - 1)}
                        className="text-slate-600 hover:text-orange-600 p-0.5"
                      >
                        {item.quantity === 1 ? <Trash2 className="w-3.5 h-3.5 text-red-500" /> : <Minus className="w-3 h-3" />}
                      </button>
                      <span className="text-xs font-bold text-slate-800 w-4 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.foodItem.id, item.quantity + 1)}
                        className="text-slate-600 hover:text-orange-600 p-0.5"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon Section */}
              <div className="pt-2 border-t border-slate-100">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                    <div className="flex items-center gap-2 text-emerald-800 font-medium">
                      <Tag className="w-4 h-4 text-emerald-600" />
                      <span>Code <strong>{appliedCoupon.code}</strong> applied (-{formatPrice(discount)})</span>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-emerald-700 hover:text-emerald-900 font-bold ml-2"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="space-y-1">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Enter Promo Code (e.g. WELCOME50)"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl uppercase tracking-wider focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors shrink-0"
                      >
                        Apply
                      </button>
                    </div>
                    {couponError && <p className="text-[11px] text-red-500 pl-1">{couponError}</p>}
                  </form>
                )}
              </div>

              {/* Bill Details */}
              <div className="bg-slate-50 rounded-2xl p-3.5 space-y-2 text-xs text-slate-600">
                <div className="font-bold text-slate-800 mb-1">Bill Summary</div>
                <div className="flex justify-between">
                  <span>Item Subtotal</span>
                  <span className="font-medium text-slate-900">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span className="font-medium text-slate-900">{formatPrice(deliveryFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes & Charges (8%)</span>
                  <span className="font-medium text-slate-900">{formatPrice(tax)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Discount</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-200 flex justify-between font-extrabold text-sm text-slate-900">
                  <span>To Pay</span>
                  <span className="text-orange-600">{formatPrice(grandTotal)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Footer Checkout Button */}
          {items.length > 0 && (
            <div className="p-4 border-t border-slate-100 bg-white">
              <button
                onClick={() => {
                  onClose();
                  onNavigate('/checkout');
                }}
                className="w-full py-3.5 px-4 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow-lg shadow-orange-600/25 flex items-center justify-between transition-all active:scale-98"
              >
                <div className="text-left">
                  <div className="text-xs opacity-90">{items.reduce((s, i) => s + i.quantity, 0)} items</div>
                  <div className="text-sm font-extrabold">{formatPrice(grandTotal)}</div>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
