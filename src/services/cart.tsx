import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { CartItem, FoodItem, Coupon } from '../types';
import { useAuth } from './auth';
import { store } from './store';

interface CartContextType {
  items: CartItem[];
  restaurantId: string | null;
  restaurantName: string | null;
  addItem: (food: FoodItem, quantity?: number, instructions?: string) => void;
  removeItem: (foodId: string) => void;
  updateQuantity: (foodId: string, quantity: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  discount: number;
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => { success: boolean; error?: string };
  removeCoupon: () => void;
  grandTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id || 'guest';

  const [items, setItems] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponDiscount, setCouponDiscount] = useState<number>(0);

  // Load cart on user change
  useEffect(() => {
    if (userId) {
      const savedCart = store.getCart(userId);
      setItems(savedCart.items || []);
      if (savedCart.couponCode) {
        const coupons = store.getCoupons();
        const found = coupons.find((c) => c.code === savedCart.couponCode);
        if (found) {
          setAppliedCoupon(found);
          setCouponDiscount(savedCart.discount || 0);
        }
      }
    }
  }, [userId]);

  // Sync cart to storage
  const persist = (newItems: CartItem[], coupon: Coupon | null, discount: number) => {
    if (!userId) return;
    store.saveCart({
      userId,
      restaurantId: newItems.length > 0 ? newItems[0].restaurantId : null,
      items: newItems,
      couponCode: coupon?.code,
      discount,
    });
  };

  const restaurant = store.getSingleShop();
  const restaurantId = 'rest_1';
  const restaurantName = restaurant.name;

  const addItem = (food: FoodItem, quantity = 1, instructions?: string) => {
    const targetFood: FoodItem = { ...food, restaurantId: 'rest_1' };
    const index = items.findIndex((i) => i.foodItem.id === targetFood.id);
    let newItems: CartItem[];
    if (index >= 0) {
      newItems = items.map((item, i) =>
        i === index
          ? {
              ...item,
              quantity: item.quantity + quantity,
              specialInstructions: instructions || item.specialInstructions,
            }
          : item
      );
    } else {
      newItems = [
        ...items,
        {
          foodItem: targetFood,
          quantity,
          restaurantId: 'rest_1',
          specialInstructions: instructions,
        },
      ];
    }
    setItems(newItems);
    persist(newItems, appliedCoupon, couponDiscount);
  };

  const removeItem = (foodId: string) => {
    const newItems = items.filter((i) => i.foodItem.id !== foodId);
    setItems(newItems);
    persist(newItems, appliedCoupon, couponDiscount);
  };

  const updateQuantity = (foodId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(foodId);
      return;
    }
    const newItems = items.map((item) =>
      item.foodItem.id === foodId ? { ...item, quantity } : item
    );
    setItems(newItems);
    persist(newItems, appliedCoupon, couponDiscount);
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
    setCouponDiscount(0);
    persist([], null, 0);
  };

  const itemCount = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => sum + item.foodItem.price * item.quantity, 0);
  }, [items]);

  const deliveryFee = useMemo(() => {
    if (items.length === 0) return 0;
    return restaurant ? restaurant.deliveryFee : 30;
  }, [items, restaurant]);

  const tax = useMemo(() => {
    return Math.round(subtotal * 0.08 * 100) / 100; // 8% sales tax
  }, [subtotal]);

  // Recalculate coupon discount when subtotal changes
  useEffect(() => {
    if (appliedCoupon && subtotal > 0) {
      const res = store.validateCoupon(appliedCoupon.code, subtotal);
      if (res.valid && res.discount !== undefined) {
        setCouponDiscount(res.discount);
        persist(items, appliedCoupon, res.discount);
      } else {
        setAppliedCoupon(null);
        setCouponDiscount(0);
        persist(items, null, 0);
      }
    } else if (subtotal === 0) {
      setCouponDiscount(0);
    }
  }, [subtotal, appliedCoupon]);

  const applyCoupon = (code: string) => {
    if (subtotal <= 0) {
      return { success: false, error: 'Add items to your cart before applying a coupon.' };
    }
    const res = store.validateCoupon(code, subtotal);
    if (!res.valid || !res.coupon) {
      return { success: false, error: res.error || 'Invalid coupon.' };
    }
    setAppliedCoupon(res.coupon);
    setCouponDiscount(res.discount || 0);
    persist(items, res.coupon, res.discount || 0);
    return { success: true };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponDiscount(0);
    persist(items, null, 0);
  };

  const grandTotal = useMemo(() => {
    if (items.length === 0) return 0;
    const total = subtotal + deliveryFee + tax - couponDiscount;
    return Math.max(0, Math.round(total * 100) / 100);
  }, [subtotal, deliveryFee, tax, couponDiscount, items.length]);

  return (
    <CartContext.Provider
      value={{
        items,
        restaurantId,
        restaurantName,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        itemCount,
        subtotal,
        deliveryFee,
        tax,
        discount: couponDiscount,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        grandTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
