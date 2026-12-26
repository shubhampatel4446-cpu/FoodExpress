export type UserRole = 'user' | 'owner' | 'delivery' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
  restaurantId?: string; // If owner
}

export type User = UserProfile;

export interface Address {
  id: string;
  userId: string;
  label: string; // 'Home' | 'Work' | 'Other'
  street: string;
  city: string;
  state?: string;
  postalCode?: string;
  lat: number;
  lng: number;
  isDefault?: boolean;
}

export interface Restaurant {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  cuisine: string[];
  rating: number;
  totalReviews: number;
  deliveryTime: string; // e.g. "25-35 min"
  deliveryFee: number;
  minOrder: number;
  isOpen: boolean;
  openingTime: string; // "09:00"
  closingTime: string; // "23:00"
  phone: string;
  address: string;
  lat: number;
  lng: number;
  logo: string;
  coverImage: string;
  featured?: boolean;
  offerText?: string;
}

export interface FoodCategory {
  id: string;
  name: string;
  icon?: string;
  image?: string;
  description?: string;
}

export interface FoodItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  isVeg: boolean;
  isAvailable: boolean;
  rating?: number;
  reviewsCount?: number;
  tags?: string[];
}

export interface CartItem {
  foodItem: FoodItem;
  quantity: number;
  restaurantId: string;
  specialInstructions?: string;
}

export interface Cart {
  userId: string;
  restaurantId: string | null;
  items: CartItem[];
  couponCode?: string;
  discount: number;
}

export type OrderStatus =
  | 'PLACED'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'READY_FOR_PICKUP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export interface OrderItem {
  foodId: string;
  name: string;
  price: number;
  quantity: number;
  isVeg: boolean;
  image: string;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  ownerPhone?: string;
  restaurantId: string;
  restaurantName: string;
  restaurantAddress: string;
  restaurantLat: number;
  restaurantLng: number;
  items: OrderItem[];
  itemTotal: number;
  deliveryFee: number;
  tax: number;
  discount: number;
  total: number;
  deliveryAddress: {
    label: string;
    street: string;
    city: string;
    lat: number;
    lng: number;
  };
  paymentMethod: 'CASH_ON_DELIVERY' | 'ONLINE_CARD' | 'UPI';
  paymentStatus: 'PENDING' | 'PAID' | 'REFUNDED';
  orderStatus: OrderStatus;
  deliveryPartnerId?: string;
  deliveryPartnerName?: string;
  deliveryPartnerPhone?: string;
  deliveryPartnerLat?: number;
  deliveryPartnerLng?: number;
  createdAt: string;
  updatedAt: string;
  estimatedDeliveryTime?: string;
  cancellationReason?: string;
}

export interface Coupon {
  id: string;
  code: string;
  title: string;
  description?: string;
  discountType: 'PERCENTAGE' | 'FLAT';
  discountValue: number;
  minOrder: number;
  maxDiscount?: number;
  expiryDate?: string;
  usageLimit?: number;
  timesUsed?: number;
  isActive: boolean;
}

export interface Review {
  id: string;
  orderId: string;
  userId: string;
  userName: string;
  restaurantId: string;
  rating: number; // 1 to 5
  comment: string;
  foodRatings?: { foodId: string; foodName: string; rating: number }[];
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'ORDER_UPDATE' | 'PROMO' | 'DELIVERY' | 'SYSTEM';
  orderId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface Favorite {
  id: string;
  userId: string;
  targetId: string;
  targetType: 'restaurant' | 'food';
  createdAt: string;
}

export interface OwnerContactInfo {
  shopName: string;
  ownerName: string;
  phone: string; // The mobile number that receives notifications
  whatsappEnabled: boolean;
  email: string;
  address: string;
  upiId?: string;
  autoSoundAlert?: boolean;
}

export interface DeliveryPartnerProfile {
  riderName: string;
  phone: string;
  vehicleType: string;
  vehicleNumber: string;
  cityArea: string;
  isOnline: boolean;
}

export interface AdminProfile {
  adminName: string;
  phone: string;
  email: string;
  platformTitle: string;
}

export interface CustomerContactProfile {
  name: string;
  phone: string;
  email: string;
  address: string;
}
