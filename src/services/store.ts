import {
  Restaurant,
  FoodItem,
  FoodCategory,
  Order,
  OrderStatus,
  Coupon,
  Review,
  Address,
  Favorite,
  NotificationItem,
  UserProfile,
  Cart,
  OwnerContactInfo,
  DeliveryPartnerProfile,
  AdminProfile,
  CustomerContactProfile,
} from '../types';
import { notificationService } from './notificationService';

type Listener = () => void;

class AppStore {
  private listeners: Map<string, Set<Listener>> = new Map();

  // Storage keys
  private readonly KEYS = {
    USERS: 'fe_users',
    RESTAURANTS: 'fe_restaurants',
    CATEGORIES: 'fe_categories',
    FOOD_ITEMS: 'fe_food_items',
    ORDERS: 'fe_orders',
    COUPONS: 'fe_coupons',
    REVIEWS: 'fe_reviews',
    ADDRESSES: 'fe_addresses',
    FAVORITES: 'fe_favorites',
    NOTIFICATIONS: 'fe_notifications',
    CARTS: 'fe_carts',
    SEEDED: 'fe_has_seeded_single_shop_v4',
  };

  constructor() {
    this.initData();
  }

  // Subscribe to changes in a collection
  subscribe(channel: string, listener: Listener): () => void {
    if (!this.listeners.has(channel)) {
      this.listeners.set(channel, new Set());
    }
    this.listeners.get(channel)!.add(listener);

    return () => {
      this.listeners.get(channel)?.delete(listener);
    };
  }

  private notify(channel: string) {
    const channelListeners = this.listeners.get(channel);
    if (channelListeners) {
      channelListeners.forEach((listener) => {
        try {
          listener();
        } catch (err) {
          console.error(`Error in listener for ${channel}:`, err);
        }
      });
    }
    // Also notify wildcard
    const allListeners = this.listeners.get('*');
    if (allListeners) {
      allListeners.forEach((l) => l());
    }
  }

  private getItems<T>(key: string): T[] {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private saveItems<T>(key: string, items: T[], notifyChannel?: string) {
    try {
      localStorage.setItem(key, JSON.stringify(items));
      if (notifyChannel) {
        this.notify(notifyChannel);
      }
    } catch (e) {
      console.error(`Failed to save items to ${key}:`, e);
    }
  }

  // Initial seeding
  private initData() {
    const hasSeeded = localStorage.getItem(this.KEYS.SEEDED);
    if (!hasSeeded) {
      this.seedDemoData(true);
    } else {
      this.ensureSingleShopIntegrity();
    }
  }

  public ensureSingleShopIntegrity() {
    try {
      const existing = this.getItems<Restaurant>(this.KEYS.RESTAURANTS);
      if (!existing || existing.length === 0) {
        // Single shop: Surti Locho & Khaman Center (default seed only if no restaurant exists)
        const singleShop: Restaurant = {
          id: 'rest_1',
          ownerId: 'owner_1',
          name: 'Surti Locho & Khaman Center',
          description: "Surat's legendary destination for steaming Butter Locho, Cheese Roll Locho, and freshly steamed Nylon Khaman.",
          cuisine: ['Gujarati', 'Surti Special', 'Farsan', 'Fast Food', 'Snacks', 'Beverages'],
          rating: 4.9,
          totalReviews: 850,
          deliveryTime: '15-25 min',
          deliveryFee: 30,
          minOrder: 99,
          isOpen: true,
          openingTime: '07:30',
          closingTime: '23:00',
          phone: '+91 98980 54321',
          address: 'Near Athwa Gate & Nanpura, Surat, Gujarat 395001',
          lat: 21.1850,
          lng: 72.8120,
          logo: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=200&q=80',
          coverImage: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1200&q=80',
          featured: true,
          offerText: 'Special 20% OFF • Fresh Food Delivered Fast',
        };
        this.saveItems(this.KEYS.RESTAURANTS, [singleShop]);
      } else {
        // PERMANENT PERSISTENCE: Do NOT overwrite user-modified restaurant/owner data!
        const shop = existing[0];
        if (shop.id !== 'rest_1') {
          shop.id = 'rest_1';
          this.saveItems(this.KEYS.RESTAURANTS, [shop]);
        }
      }

      // Ensure every food item belongs to this single shop
      const foods = this.getItems<FoodItem>(this.KEYS.FOOD_ITEMS);
      if (foods.length > 0) {
        const updatedFoods = foods.map((f) => ({ ...f, restaurantId: 'rest_1' }));
        this.saveItems(this.KEYS.FOOD_ITEMS, updatedFoods);
      }
    } catch (e) {
      console.warn('Single shop integrity note:', e);
    }
  }

  public seedDemoData(force = false) {
    if (!force && localStorage.getItem(this.KEYS.SEEDED)) return;

    // Categories
    const categories: FoodCategory[] = [
      { id: 'cat_locho', name: 'Surti Locho & Farsan', icon: '🥣', description: 'Famous Butter Locho, Khaman & Idada' },
      { id: 'cat_thali', name: 'Gujarati Thali & Undhiyu', icon: '🍛', description: 'Authentic Kathiyawadi & Surti Thali' },
      { id: 'cat_gotalo', name: 'Surti Gotalo & Fast Food', icon: '🍳', description: 'Signature Street Gotalo & Pav items' },
      { id: 'cat_pizza', name: 'Woodfired Pizza', icon: '🍕', description: 'Freshly baked artisan cheesy crusts' },
      { id: 'cat_biryani', name: 'Dum Biryani', icon: '🍲', description: 'Fragrant Dum basmati rice & curries' },
      { id: 'cat_pavbhaji', name: 'Pav Bhaji & Chaat', icon: '🧈', description: 'Amul Butter Pav Bhaji & Pulao' },
      { id: 'cat_coco', name: 'Cold Coco & Shakes', icon: '🍫', description: 'Surat iconic thick creamy cold coco' },
      { id: 'cat_desserts', name: 'Mithai & Desserts', icon: '🍨', description: 'Kesar Shrikhand, Falooda & Halwa' },
    ];

    // Single Restaurant in Surat, Gujarat (Dedicated Single-Shop platform)
    const restaurants: Restaurant[] = [
      {
        id: 'rest_1',
        ownerId: 'owner_1',
        name: 'Surti Locho & Khaman Center',
        description: "Surat's legendary destination for steaming Butter Locho, Cheese Roll Locho, and freshly steamed Nylon Khaman.",
        cuisine: ['Gujarati', 'Surti Special', 'Farsan', 'Fast Food', 'Snacks', 'Beverages'],
        rating: 4.9,
        totalReviews: 850,
        deliveryTime: '15-25 min',
        deliveryFee: 30,
        minOrder: 99,
        isOpen: true,
        openingTime: '07:30',
        closingTime: '23:00',
        phone: '+91 98980 54321',
        address: 'Near Athwa Gate & Nanpura, Surat, Gujarat 395001',
        lat: 21.1850,
        lng: 72.8120,
        logo: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=200&q=80',
        coverImage: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1200&q=80',
        featured: true,
        offerText: 'Special 20% OFF • Fresh Food Delivered Fast',
      },
    ];

    // Food Items in Indian Rupees (₹)
    const foodItems: FoodItem[] = [
      // Surti Locho & Khaman Center
      {
        id: 'food_101',
        restaurantId: 'rest_1',
        name: 'Surti Amul Butter Locho',
        description: 'Piping hot, soft gram-flour locho generously topped with melted Amul butter, Surti sev, and spicy green coriander chutney.',
        price: 80,
        category: 'Surti Locho & Farsan',
        image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80',
        isVeg: true,
        isAvailable: true,
        rating: 4.9,
        reviewsCount: 210,
        tags: ['Bestseller', 'Surti Special', 'Must Try'],
      },
      {
        id: 'food_102',
        restaurantId: 'rest_1',
        name: 'Cheese Schezwan Roll Locho',
        description: 'Mouthwatering steamed locho rolled with grated processed cheese, schezwan glaze, crunchy onions, and fresh sev.',
        price: 110,
        category: 'Surti Locho & Farsan',
        image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80',
        isVeg: true,
        isAvailable: true,
        rating: 4.8,
        reviewsCount: 165,
        tags: ['Cheesy', 'Spicy'],
      },
      {
        id: 'food_103',
        restaurantId: 'rest_1',
        name: 'Soft Surti Nylon Khaman (250g)',
        description: 'Melt-in-mouth spongy yellow khaman tempered with mustard seeds, green chillies, fresh coriander, and sweet-tangy syrup.',
        price: 70,
        category: 'Surti Locho & Farsan',
        image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',
        isVeg: true,
        isAvailable: true,
        rating: 4.9,
        reviewsCount: 140,
        tags: ['Vegetarian', 'Classic'],
      },
      {
        id: 'food_104',
        restaurantId: 'rest_1',
        name: 'Steamed Surti Idada (White Dhokla - 250g)',
        description: 'Traditional fermented rice & urad dal white dhokla dusted with coarse black pepper, served with groundnut oil & green chutney.',
        price: 70,
        category: 'Surti Locho & Farsan',
        image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
        isVeg: true,
        isAvailable: true,
        rating: 4.7,
        reviewsCount: 88,
        tags: ['Healthy', 'Traditional'],
      },
      {
        id: 'food_105',
        restaurantId: 'rest_1',
        name: 'Spiced Masala Chaas (Buttermilk)',
        description: 'Chilled roasted cumin buttermilk churned with ginger, mint, rock salt, and fresh coriander.',
        price: 25,
        category: 'Cold Coco & Shakes',
        image: 'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=600&q=80',
        isVeg: true,
        isAvailable: true,
        rating: 4.8,
        reviewsCount: 95,
        tags: ['Refreshing', 'Digestive'],
      },

      // Sasumaa Gujarati Thali
      {
        id: 'food_201',
        restaurantId: 'rest_1',
        name: 'Surti Deluxe Gujarati Thali Box',
        description: 'Complete royal feast: 2 seasonal sabzis, Kathiyawadi dal, Gujarati sweet kadhi, 4 Phulka rotli, 2 puris, steamed rice, farsan, sweet, papad & pickle.',
        price: 280,
        category: 'Gujarati Thali & Undhiyu',
        image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80',
        isVeg: true,
        isAvailable: true,
        rating: 4.9,
        reviewsCount: 320,
        tags: ['Unlimited Feast', 'Bestseller'],
      },
      {
        id: 'food_202',
        restaurantId: 'rest_1',
        name: 'Special Surti Undhiyu Box (500g)',
        description: 'Surat iconic seasonal mixed vegetable delicacy cooked in earthen pot with muthia, baby brinjals, potatoes, purple yam, and fresh coconut paste.',
        price: 220,
        category: 'Gujarati Thali & Undhiyu',
        image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
        isVeg: true,
        isAvailable: true,
        rating: 5.0,
        reviewsCount: 280,
        tags: ['Surat Special', 'Winter Pride'],
      },
      {
        id: 'food_203',
        restaurantId: 'rest_1',
        name: 'Methi Thepla with Chhunda (4 Pcs)',
        description: 'Soft whole wheat flatbreads infused with fresh fenugreek leaves and spices, served with sweet mango chhunda and butter.',
        price: 90,
        category: 'Gujarati Thali & Undhiyu',
        image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',
        isVeg: true,
        isAvailable: true,
        rating: 4.8,
        reviewsCount: 110,
        tags: ['Comfort Food', 'Traditional'],
      },
      {
        id: 'food_204',
        restaurantId: 'rest_1',
        name: 'Royal Kesar Pista Shrikhand (250g)',
        description: 'Dense hung yogurt whipped with Kashmiri saffron strands, green cardamom, and crunchy slivered pistachios.',
        price: 110,
        category: 'Mithai & Desserts',
        image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80',
        isVeg: true,
        isAvailable: true,
        rating: 4.9,
        reviewsCount: 175,
        tags: ['Sweet Treat', 'Dessert'],
      },

      // Ghanshyam Live Fast Food & Gotalo
      {
        id: 'food_301',
        restaurantId: 'rest_1',
        name: 'Signature Surti Gotalo (Cheese & Butter)',
        description: 'The legendary Surat night-market street dish: richly spiced gravy mixed with shredded cheese, butter, onions, tomatoes, and 3 toasted butter pav.',
        price: 170,
        category: 'Surti Gotalo & Fast Food',
        image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
        isVeg: true,
        isAvailable: true,
        rating: 4.9,
        reviewsCount: 240,
        tags: ['Iconic Surat', 'Cheesy Butter'],
      },
      {
        id: 'food_302',
        restaurantId: 'rest_1',
        name: 'Australian Cheese Fry Gravy with Pav',
        description: 'Deep flavored masala fry simmered in garlic chili butter gravy, topped with a thick layer of melted cheese, served with 4 pavs.',
        price: 190,
        category: 'Surti Gotalo & Fast Food',
        image: 'https://images.unsplash.com/photo-1585109649139-366815a0d713?auto=format&fit=crop&w=600&q=80',
        isVeg: true,
        isAvailable: true,
        rating: 4.8,
        reviewsCount: 190,
        tags: ['Rich Gravy', 'Spicy'],
      },
      {
        id: 'food_303',
        restaurantId: 'rest_1',
        name: 'Amul Butter Pav Bhaji',
        description: 'Mashed garden vegetables simmered on iron tawa with special Surat pav bhaji masala and a slab of Amul butter, served with 2 pav.',
        price: 140,
        category: 'Pav Bhaji & Chaat',
        image: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=600&q=80',
        isVeg: true,
        isAvailable: true,
        rating: 4.8,
        reviewsCount: 215,
        tags: ['All-Time Favorite', 'Street Style'],
      },

      // Woodfired Oven & Vesu Cafe
      {
        id: 'food_401',
        restaurantId: 'rest_1',
        name: 'Farmhouse Special Woodfired Pizza',
        description: 'Crispy hand-stretched crust baked in oak-wood fire with mozzarella, bell peppers, golden corn, black olives, and mushrooms.',
        price: 349,
        category: 'Woodfired Pizza',
        image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
        isVeg: true,
        isAvailable: true,
        rating: 4.8,
        reviewsCount: 160,
        tags: ['Woodfired', 'Cheesy'],
      },
      {
        id: 'food_402',
        restaurantId: 'rest_1',
        name: 'Classic Margherita Burrata Pizza',
        description: 'Fresh basil, Italian San Marzano tomato marinara sauce, mozzarella cheese, and extra virgin olive oil drizzle.',
        price: 299,
        category: 'Woodfired Pizza',
        image: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=600&q=80',
        isVeg: true,
        isAvailable: true,
        rating: 4.7,
        reviewsCount: 120,
        tags: ['Classic', 'Italian'],
      },
      {
        id: 'food_403',
        restaurantId: 'rest_1',
        name: 'Creamy Alfredo White Sauce Pasta',
        description: 'Penne pasta tossed in garlic parmesan cream sauce with sauteed bell peppers, broccoli, and cracked black pepper.',
        price: 269,
        category: 'Woodfired Pizza',
        image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=600&q=80',
        isVeg: true,
        isAvailable: true,
        rating: 4.6,
        reviewsCount: 88,
        tags: ['Creamy', 'Cheesy'],
      },

      // Navjivan Biryani
      {
        id: 'food_501',
        restaurantId: 'rest_1',
        name: 'Hyderabadi Dum Chicken Biryani',
        description: 'Aged basmati rice layered with succulent chicken cuts, caramelized fried onions, fresh mint, and saffron steam.',
        price: 240,
        category: 'Dum Biryani',
        image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
        isVeg: false,
        isAvailable: true,
        rating: 4.9,
        reviewsCount: 280,
        tags: ['Signature', 'Bestseller'],
      },
      {
        id: 'food_502',
        restaurantId: 'rest_1',
        name: 'Shahi Royal Paneer Tikka Biryani',
        description: 'Tandoori-charred cottage cheese cubes cooked in slow sealed clay handi with aromatic basmati rice, served with raita.',
        price: 220,
        category: 'Dum Biryani',
        image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80',
        isVeg: true,
        isAvailable: true,
        rating: 4.8,
        reviewsCount: 190,
        tags: ['Vegetarian', 'Aromatic'],
      },

      // Surati Cold Coco & Falooda Lounge
      {
        id: 'food_601',
        restaurantId: 'rest_1',
        name: 'Famous Thick Surati Cold Coco',
        description: 'The crowning jewel of Surat night culture: ultra-rich, thick chocolate cocoa blended with chilled milk and chocolate chips.',
        price: 70,
        category: 'Cold Coco & Shakes',
        image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80',
        isVeg: true,
        isAvailable: true,
        rating: 5.0,
        reviewsCount: 450,
        tags: ['Surat Pride', 'Bestseller', 'Chilled'],
      },
      {
        id: 'food_602',
        restaurantId: 'rest_1',
        name: 'Royal Kesar Pista Falooda',
        description: 'Chilled saffron milk layered with basil sabja seeds, vermicelli sev, rose syrup, and a scoop of kulfi ice cream.',
        price: 110,
        category: 'Cold Coco & Shakes',
        image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=80',
        isVeg: true,
        isAvailable: true,
        rating: 4.9,
        reviewsCount: 220,
        tags: ['Royal', 'Dessert'],
      },
    ];

    // Coupons in Indian Rupees (₹)
    const coupons: Coupon[] = [
      {
        id: 'coup_1',
        code: 'SURAT50',
        title: '50% OFF on First Surat Order',
        description: 'Get 50% discount up to ₹100 on your first delicious FoodExpress delivery.',
        discountType: 'PERCENTAGE',
        discountValue: 50,
        minOrder: 199,
        maxDiscount: 100,
        expiryDate: '2026-12-31',
        usageLimit: 5000,
        timesUsed: 420,
        isActive: true,
      },
      {
        id: 'coup_2',
        code: 'LOCHO20',
        title: 'Flat ₹20 OFF on Snacks & Locho',
        description: 'Instant ₹20 off on your evening farsan and locho cravings.',
        discountType: 'FLAT',
        discountValue: 20,
        minOrder: 120,
        maxDiscount: 20,
        expiryDate: '2026-12-31',
        usageLimit: 2000,
        timesUsed: 195,
        isActive: true,
      },
      {
        id: 'coup_3',
        code: 'FREEDEL',
        title: 'Free Delivery Across Surat (Orders ₹299+)',
        description: 'Enjoy ₹0 delivery charges on all meals above ₹299 across Surat.',
        discountType: 'FLAT',
        discountValue: 35,
        minOrder: 299,
        maxDiscount: 35,
        expiryDate: '2026-12-31',
        usageLimit: 10000,
        timesUsed: 620,
        isActive: true,
      },
    ];

    // Default users
    const users: UserProfile[] = [
      {
        id: 'usr_demo_customer',
        name: 'Aarav Patel',
        email: 'user@foodexpress.com',
        phone: '+91 98250 12345',
        role: 'user',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
      },
      {
        id: 'owner_1',
        name: 'Kishorbhai Savani',
        email: 'owner@foodexpress.com',
        phone: '+91 98980 54321',
        role: 'owner',
        restaurantId: 'rest_1',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
        createdAt: new Date(Date.now() - 60 * 86400000).toISOString(),
      },
      {
        id: 'rider_1',
        name: 'Jignesh Parmar',
        email: 'delivery@foodexpress.com',
        phone: '+91 97240 67890',
        role: 'delivery',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
        createdAt: new Date(Date.now() - 40 * 86400000).toISOString(),
      },
      {
        id: 'admin_1',
        name: 'Surat Admin Head',
        email: 'admin@foodexpress.com',
        phone: '+91 99090 99999',
        role: 'admin',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
        createdAt: new Date(Date.now() - 90 * 86400000).toISOString(),
      },
    ];

    // Default Addresses in Surat, Gujarat
    const addresses: Address[] = [
      {
        id: 'addr_1',
        userId: 'usr_demo_customer',
        label: 'Home',
        street: 'Flat 402, Shivam Heights, Vesu Canal Road',
        city: 'Surat, Gujarat',
        state: 'Gujarat',
        postalCode: '395007',
        lat: 21.1465,
        lng: 72.7760,
        isDefault: true,
      },
      {
        id: 'addr_2',
        userId: 'usr_demo_customer',
        label: 'Work',
        street: 'Office 504, Rajhans Empire, Adajan Patiya',
        city: 'Surat, Gujarat',
        state: 'Gujarat',
        postalCode: '395009',
        lat: 21.1965,
        lng: 72.7932,
        isDefault: false,
      },
      {
        id: 'addr_3',
        userId: 'usr_demo_customer',
        label: 'Other',
        street: '12-A, Sharda Society, Varachha',
        city: 'Surat, Gujarat',
        state: 'Gujarat',
        postalCode: '395006',
        lat: 21.2185,
        lng: 72.8550,
        isDefault: false,
      },
    ];

    // Sample Active Order in Surat for live tracking
    const sampleOrders: Order[] = [
      {
        id: 'ORD-SRT-9821',
        userId: 'usr_demo_customer',
        customerName: 'Aarav Patel',
        customerPhone: '+91 98250 12345',
        restaurantId: 'rest_1',
        restaurantName: 'Surti Locho & Khaman Center',
        restaurantAddress: 'Near Athwa Gate & Nanpura, Surat',
        restaurantLat: 21.1850,
        restaurantLng: 72.8120,
        items: [
          {
            foodId: 'food_101',
            name: 'Surti Amul Butter Locho',
            price: 80,
            quantity: 2,
            isVeg: true,
            image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80',
          },
          {
            foodId: 'food_103',
            name: 'Soft Surti Nylon Khaman (250g)',
            price: 70,
            quantity: 1,
            isVeg: true,
            image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',
          },
        ],
        itemTotal: 230,
        deliveryFee: 30,
        tax: 11.5,
        discount: 20,
        total: 251.5,
        deliveryAddress: {
          label: 'Home',
          street: 'Flat 402, Shivam Heights, Vesu Canal Road',
          city: 'Surat, Gujarat',
          lat: 21.1465,
          lng: 72.7760,
        },
        paymentMethod: 'UPI',
        paymentStatus: 'PAID',
        orderStatus: 'OUT_FOR_DELIVERY',
        deliveryPartnerId: 'rider_1',
        deliveryPartnerName: 'Jignesh Parmar',
        deliveryPartnerPhone: '+91 97240 67890',
        deliveryPartnerLat: 21.1680,
        deliveryPartnerLng: 72.7950,
        createdAt: new Date(Date.now() - 15 * 60000).toISOString(),
        updatedAt: new Date().toISOString(),
        estimatedDeliveryTime: '12 mins',
      },
    ];

    // Reviews
    const reviews: Review[] = [
      {
        id: 'rev_1',
        orderId: 'ord_demo_old',
        userId: 'usr_demo_customer',
        userName: 'Aarav Patel',
        restaurantId: 'rest_1',
        rating: 5,
        comment: 'Best Amul Butter Locho in Surat! Arrived piping hot with generous sev and fragrant chutney.',
        createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
      },
      {
        id: 'rev_2',
        orderId: 'ord_demo_old2',
        userId: 'usr_demo_customer',
        userName: 'Aarav Patel',
        restaurantId: 'rest_1',
        rating: 5,
        comment: 'Thick creamy Cold Coco just like Ghod Dod Road quality. Fast delivery to Vesu!',
        createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
      },
    ];

    this.saveItems(this.KEYS.CATEGORIES, categories);
    this.saveItems(this.KEYS.RESTAURANTS, restaurants);
    this.saveItems(this.KEYS.FOOD_ITEMS, foodItems);
    this.saveItems(this.KEYS.COUPONS, coupons);
    this.saveItems(this.KEYS.USERS, users);
    this.saveItems(this.KEYS.ADDRESSES, addresses);
    this.saveItems(this.KEYS.REVIEWS, reviews);
    this.saveItems(this.KEYS.ORDERS, sampleOrders);
    this.saveItems(this.KEYS.FAVORITES, []);
    this.saveItems(this.KEYS.NOTIFICATIONS, []);
    this.saveItems(this.KEYS.CARTS, []);

    localStorage.setItem(this.KEYS.SEEDED, 'true');
    this.notify('*');
  }

  // =================== RESTAURANTS ===================
  getRestaurants(): Restaurant[] {
    return this.getItems<Restaurant>(this.KEYS.RESTAURANTS);
  }

  getSingleShop(): Restaurant {
    const list = this.getRestaurants();
    return list[0] || {
      id: 'rest_1',
      ownerId: 'owner_1',
      name: 'Surti Locho & Khaman Center',
      description: "Surat's legendary destination for steaming Butter Locho, Cheese Roll Locho, and freshly steamed Nylon Khaman.",
      cuisine: ['Gujarati', 'Surti Special', 'Farsan', 'Fast Food', 'Snacks', 'Beverages'],
      rating: 4.9,
      totalReviews: 850,
      deliveryTime: '15-25 min',
      deliveryFee: 30,
      minOrder: 99,
      isOpen: true,
      openingTime: '07:30',
      closingTime: '23:00',
      phone: '+91 98980 54321',
      address: 'Near Athwa Gate & Nanpura, Surat, Gujarat 395001',
      lat: 21.1850,
      lng: 72.8120,
      logo: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=200&q=80',
      coverImage: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1200&q=80',
      featured: true,
      offerText: 'Special 20% OFF • Fresh Food Delivered Fast',
    };
  }

  getRestaurantById(id: string): Restaurant | undefined {
    return this.getRestaurants().find((r) => r.id === id) || this.getSingleShop();
  }

  getRestaurantByOwnerId(ownerId: string): Restaurant | undefined {
    return this.getRestaurants().find((r) => r.ownerId === ownerId) || this.getSingleShop();
  }

  saveRestaurant(restaurant: Restaurant): Restaurant {
    const list = this.getRestaurants();
    const index = list.findIndex((r) => r.id === restaurant.id);
    if (index >= 0) {
      list[index] = restaurant;
    } else {
      list.push(restaurant);
    }
    this.saveItems(this.KEYS.RESTAURANTS, list, 'restaurants');
    return restaurant;
  }

  updateRestaurant(id: string, updates: Partial<Restaurant>): Restaurant | undefined {
    const list = this.getRestaurants();
    const index = list.findIndex((r) => r.id === id);
    if (index >= 0) {
      list[index] = { ...list[index], ...updates };
      this.saveItems(this.KEYS.RESTAURANTS, list, 'restaurants');
      return list[index];
    }
    return undefined;
  }

  // =================== OWNER CONTACT & NOTIFICATION SETTINGS ===================
  getOwnerContact(): OwnerContactInfo {
    try {
      const saved = localStorage.getItem('fe_owner_contact_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.phone) return parsed;
      }
    } catch (e) {
      console.warn('Error reading owner contact:', e);
    }
    const shop = this.getSingleShop();
    return {
      shopName: shop.name || 'Surti Locho & Khaman Center',
      ownerName: 'Store Owner',
      phone: shop.phone || '+91 98980 54321',
      whatsappEnabled: true,
      email: 'owner@foodexpress.com',
      address: shop.address || 'Near Athwa Gate & Nanpura, Surat, Gujarat 395001',
      upiId: 'surati.locho@oksbi',
      autoSoundAlert: true,
    };
  }

  saveOwnerContact(info: OwnerContactInfo): OwnerContactInfo {
    localStorage.setItem('fe_owner_contact_profile', JSON.stringify(info));
    // Also sync the single shop restaurant profile so all views (menu, checkout, receipts) match
    const shop = this.getSingleShop();
    const updatedShop: Restaurant = {
      ...shop,
      name: info.shopName || shop.name,
      phone: info.phone || shop.phone,
      address: info.address || shop.address,
    };
    this.saveRestaurant(updatedShop);
    this.notify('restaurants');
    this.notify('owner_contact');
    return info;
  }

  // =================== CUSTOMER CONTACT & PROFILE ===================
  getCustomerContact(): CustomerContactProfile {
    try {
      const saved = localStorage.getItem('fe_custom_customer_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.name || parsed.phone || parsed.email) return parsed;
      }
    } catch (e) {
      console.warn('Error reading customer contact:', e);
    }
    return {
      name: '',
      phone: '',
      email: '',
      address: '',
    };
  }

  saveCustomerContact(info: CustomerContactProfile): CustomerContactProfile {
    localStorage.setItem('fe_custom_customer_profile', JSON.stringify(info));
    // Also sync the active user profile if currently user
    const users = this.getUsers();
    const customerUser = users.find((u) => u.id === 'usr_demo_customer');
    if (customerUser) {
      customerUser.name = info.name || customerUser.name;
      customerUser.phone = info.phone || customerUser.phone;
      customerUser.email = info.email || customerUser.email;
      this.saveUser(customerUser);
    }
    if (info.address) {
      this.saveAddress({
        id: 'addr_custom_customer',
        userId: 'usr_demo_customer',
        label: 'Home',
        street: info.address,
        city: 'Surat, Gujarat',
        state: 'Gujarat',
        postalCode: '395001',
        lat: 21.1850,
        lng: 72.8120,
        isDefault: true,
      });
    }
    this.notify('users');
    this.notify('customer_contact');
    return info;
  }

  // =================== DELIVERY PARTNER PROFILE ===================
  getDeliveryPartnerProfile(): DeliveryPartnerProfile {
    try {
      const saved = localStorage.getItem('fe_delivery_partner_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.riderName || parsed.phone) return parsed;
      }
    } catch (e) {
      console.warn('Error reading delivery partner profile:', e);
    }
    return {
      riderName: '',
      phone: '',
      vehicleType: 'Motorcycle / Bike',
      vehicleNumber: '',
      cityArea: 'Surat, Gujarat',
      isOnline: true,
    };
  }

  saveDeliveryPartnerProfile(info: DeliveryPartnerProfile): DeliveryPartnerProfile {
    localStorage.setItem('fe_delivery_partner_profile', JSON.stringify(info));
    // Also sync with the rider user in store
    const users = this.getUsers();
    const rider = users.find((u) => u.id === 'rider_1' || u.role === 'delivery');
    if (rider) {
      rider.name = info.riderName || rider.name;
      rider.phone = info.phone || rider.phone;
      this.saveUser(rider);
    }
    this.notify('users');
    this.notify('delivery_partner');
    return info;
  }

  // =================== ADMIN PROFILE ===================
  getAdminProfile(): AdminProfile {
    try {
      const saved = localStorage.getItem('fe_admin_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.adminName || parsed.phone) return parsed;
      }
    } catch (e) {
      console.warn('Error reading admin profile:', e);
    }
    return {
      adminName: '',
      phone: '',
      email: '',
      platformTitle: 'FoodExpress Surat Admin',
    };
  }

  saveAdminProfile(info: AdminProfile): AdminProfile {
    localStorage.setItem('fe_admin_profile', JSON.stringify(info));
    const users = this.getUsers();
    const admin = users.find((u) => u.id === 'admin_1' || u.role === 'admin');
    if (admin) {
      admin.name = info.adminName || admin.name;
      admin.phone = info.phone || admin.phone;
      admin.email = info.email || admin.email;
      this.saveUser(admin);
    }
    this.notify('users');
    this.notify('admin_profile');
    return info;
  }

  // =================== CATEGORIES ===================
  getCategories(): FoodCategory[] {
    return this.getItems<FoodCategory>(this.KEYS.CATEGORIES);
  }

  // =================== FOOD ITEMS ===================
  getFoodItems(restaurantId?: string): FoodItem[] {
    const all = this.getItems<FoodItem>(this.KEYS.FOOD_ITEMS);
    // In this single-shop app, all items belong to the single shop 'rest_1'
    return all.map((item) => ({ ...item, restaurantId: 'rest_1' }));
  }

  getFoodItemById(id: string): FoodItem | undefined {
    return this.getFoodItems().find((item) => item.id === id);
  }

  saveFoodItem(item: FoodItem): FoodItem {
    const list = this.getFoodItems();
    const index = list.findIndex((f) => f.id === item.id);
    const itemToSave = { ...item, restaurantId: 'rest_1' };
    if (index >= 0) {
      list[index] = itemToSave;
    } else {
      list.push(itemToSave);
    }
    this.saveItems(this.KEYS.FOOD_ITEMS, list, 'foodItems');
    return itemToSave;
  }

  addFoodItem(item: FoodItem): FoodItem {
    return this.saveFoodItem(item);
  }

  updateFoodItem(id: string, updates: Partial<FoodItem>): FoodItem | undefined {
    const list = this.getFoodItems();
    const index = list.findIndex((f) => f.id === id);
    if (index >= 0) {
      list[index] = { ...list[index], ...updates, restaurantId: 'rest_1' };
      this.saveItems(this.KEYS.FOOD_ITEMS, list, 'foodItems');
      return list[index];
    }
    return undefined;
  }

  deleteFoodItem(id: string) {
    const list = this.getFoodItems().filter((f) => f.id !== id);
    this.saveItems(this.KEYS.FOOD_ITEMS, list, 'foodItems');
  }

  // =================== CART ===================
  getCart(userId: string): Cart {
    const carts = this.getItems<Cart>(this.KEYS.CARTS);
    const userCart = carts.find((c) => c.userId === userId);
    return (
      userCart || {
        userId,
        restaurantId: 'rest_1',
        items: [],
        discount: 0,
      }
    );
  }

  saveCart(cart: Cart) {
    const carts = this.getItems<Cart>(this.KEYS.CARTS);
    const index = carts.findIndex((c) => c.userId === cart.userId);
    if (index >= 0) {
      carts[index] = cart;
    } else {
      carts.push(cart);
    }
    this.saveItems(this.KEYS.CARTS, carts, `cart_${cart.userId}`);
  }

  // =================== ADDRESSES ===================
  getAddresses(userId: string): Address[] {
    const all = this.getItems<Address>(this.KEYS.ADDRESSES);
    const userAddrs = all.filter((a) => a.userId === userId);
    if (userAddrs.length > 0) {
      return userAddrs;
    }
    // Auto-create default Surat delivery address so checkout never fails
    const defaultAddr: Address = {
      id: 'addr_' + (userId || 'user') + '_default',
      userId: userId || 'usr_demo_customer',
      label: 'Home',
      street: 'Flat 402, Shivam Heights, Vesu Canal Road',
      city: 'Surat, Gujarat',
      state: 'Gujarat',
      postalCode: '395007',
      lat: 21.1465,
      lng: 72.7760,
      isDefault: true,
    };
    all.push(defaultAddr);
    this.saveItems(this.KEYS.ADDRESSES, all, `addresses_${userId}`);
    return [defaultAddr];
  }

  saveAddress(address: Address): Address {
    const list = this.getItems<Address>(this.KEYS.ADDRESSES);
    const index = list.findIndex((a) => a.id === address.id);
    if (address.isDefault) {
      list.forEach((a) => {
        if (a.userId === address.userId) a.isDefault = false;
      });
    }
    if (index >= 0) {
      list[index] = address;
    } else {
      list.push(address);
    }
    this.saveItems(this.KEYS.ADDRESSES, list, `addresses_${address.userId}`);
    return address;
  }

  deleteAddress(id: string, userId?: string) {
    const list = this.getItems<Address>(this.KEYS.ADDRESSES);
    const target = list.find((a) => a.id === id);
    const targetUserId = userId || target?.userId || 'all';
    const updated = list.filter((a) => a.id !== id);
    this.saveItems(this.KEYS.ADDRESSES, updated, `addresses_${targetUserId}`);
  }

  setDefaultAddress(userId: string, addressId: string) {
    const list = this.getItems<Address>(this.KEYS.ADDRESSES);
    list.forEach((a) => {
      if (a.userId === userId) {
        a.isDefault = a.id === addressId;
      }
    });
    this.saveItems(this.KEYS.ADDRESSES, list, `addresses_${userId}`);
  }

  // =================== ORDERS ===================
  getOrders(filter?: { userId?: string; restaurantId?: string; deliveryPartnerId?: string } | string): Order[] {
    let orders = this.getItems<Order>(this.KEYS.ORDERS);
    const userFilter = typeof filter === 'string' ? filter : filter?.userId;
    const restFilter = typeof filter === 'object' ? filter?.restaurantId : undefined;
    const deliveryFilter = typeof filter === 'object' ? filter?.deliveryPartnerId : undefined;

    if (userFilter && userFilter !== 'all') {
      orders = orders.filter((o) => o.userId === userFilter);
    }
    if (restFilter) {
      orders = orders.filter((o) => o.restaurantId === restFilter);
    }
    if (deliveryFilter) {
      orders = orders.filter((o) => o.deliveryPartnerId === deliveryFilter);
    }
    // Sort descending by creation
    return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  getOrderById(id: string): Order | undefined {
    return this.getItems<Order>(this.KEYS.ORDERS).find((o) => o.id === id);
  }

  createOrder(order: Order): Order {
    const orders = this.getItems<Order>(this.KEYS.ORDERS);
    orders.unshift(order);
    this.saveItems(this.KEYS.ORDERS, orders, 'orders');

    // Notify Restaurant Owner
    this.createNotification({
      id: 'notif_' + Date.now(),
      userId: order.restaurantId, // Or owner's user ID
      title: 'New Order Received! 🔔',
      message: `Order #${order.id.slice(-6)} received from ${order.customerName} for ₹${order.total.toFixed(0)}.`,
      type: 'ORDER_UPDATE',
      orderId: order.id,
      isRead: false,
      createdAt: new Date().toISOString(),
    });

    // Notify Customer
    this.createNotification({
      id: 'notif_cust_' + Date.now(),
      userId: order.userId,
      title: 'Order Placed Successfully! 🎉',
      message: `Your order #${order.id.slice(-6)} with ${order.restaurantName} is placed.`,
      type: 'ORDER_UPDATE',
      orderId: order.id,
      isRead: false,
      createdAt: new Date().toISOString(),
    });

    // Real-time Push Notification & Background Worker Dispatch to Restaurant Owner
    try {
      notificationService.notifyOwnerNewOrder(order);
    } catch (pushErr) {
      console.warn('Owner notification dispatch note:', pushErr);
    }

    return order;
  }

  updateOrderStatus(orderId: string, status: OrderStatus, reason?: string): Order | null {
    const orders = this.getItems<Order>(this.KEYS.ORDERS);
    const order = orders.find((o) => o.id === orderId);
    if (!order) return null;

    order.orderStatus = status;
    order.updatedAt = new Date().toISOString();
    if (reason) order.cancellationReason = reason;

    // Simulate automatic delivery partner assignment if transitioning to OUT_FOR_DELIVERY
    if (status === 'OUT_FOR_DELIVERY' && !order.deliveryPartnerId) {
      order.deliveryPartnerId = 'rider_1';
      order.deliveryPartnerName = 'David Chen';
      order.deliveryPartnerPhone = '+1 (555) 014-9876';
      // Set midpoint location initially
      order.deliveryPartnerLat = (order.restaurantLat + order.deliveryAddress.lat) / 2;
      order.deliveryPartnerLng = (order.restaurantLng + order.deliveryAddress.lng) / 2;
    }

    this.saveItems(this.KEYS.ORDERS, orders, 'orders');

    // Notify user of status update
    const statusLabels: Record<OrderStatus, string> = {
      PLACED: 'Order Placed',
      CONFIRMED: 'Order Confirmed by Restaurant',
      PREPARING: 'Chef is Preparing your Meal 🍳',
      READY_FOR_PICKUP: 'Meal is Packaged & Ready for Pickup 📦',
      OUT_FOR_DELIVERY: 'Rider is Out for Delivery 🛵',
      DELIVERED: 'Order Delivered! Bon Appétit 🍽️',
      CANCELLED: 'Order Cancelled',
    };

    this.createNotification({
      id: 'notif_' + Date.now(),
      userId: order.userId,
      title: `Order Status: ${statusLabels[status]}`,
      message: `Order #${order.id.slice(-6)} from ${order.restaurantName} is now ${statusLabels[status].toLowerCase()}.`,
      type: 'ORDER_UPDATE',
      orderId: order.id,
      isRead: false,
      createdAt: new Date().toISOString(),
    });

    return order;
  }

  updateDeliveryLocation(orderId: string, lat: number, lng: number): Order | null {
    const orders = this.getItems<Order>(this.KEYS.ORDERS);
    const order = orders.find((o) => o.id === orderId);
    if (!order) return null;

    order.deliveryPartnerLat = lat;
    order.deliveryPartnerLng = lng;
    order.updatedAt = new Date().toISOString();

    this.saveItems(this.KEYS.ORDERS, orders, 'orders');
    return order;
  }

  assignDeliveryPartner(
    orderId: string,
    partnerOrId: string | { id: string; name: string; phone?: string; lat?: number; lng?: number },
    partnerName?: string,
    phone?: string
  ): Order | null {
    const orders = this.getItems<Order>(this.KEYS.ORDERS);
    const order = orders.find((o) => o.id === orderId);
    if (!order) return null;

    if (typeof partnerOrId === 'object') {
      order.deliveryPartnerId = partnerOrId.id;
      order.deliveryPartnerName = partnerOrId.name;
      order.deliveryPartnerPhone = partnerOrId.phone || '';
      if (partnerOrId.lat !== undefined && partnerOrId.lng !== undefined) {
        order.deliveryPartnerLat = partnerOrId.lat;
        order.deliveryPartnerLng = partnerOrId.lng;
      }
    } else {
      order.deliveryPartnerId = partnerOrId;
      order.deliveryPartnerName = partnerName || '';
      order.deliveryPartnerPhone = phone || '';
    }

    order.orderStatus = 'OUT_FOR_DELIVERY';
    order.updatedAt = new Date().toISOString();

    this.saveItems(this.KEYS.ORDERS, orders, 'orders');
    return order;
  }

  // =================== COUPONS ===================
  getCoupons(): Coupon[] {
    return this.getItems<Coupon>(this.KEYS.COUPONS);
  }

  addCoupon(coupon: Coupon): Coupon {
    return this.saveCoupon(coupon);
  }

  deleteCoupon(id: string): void {
    const coupons = this.getCoupons().filter((c) => c.id !== id);
    this.saveItems(this.KEYS.COUPONS, coupons, 'coupons');
  }

  validateCoupon(code: string, subtotal: number): { valid: boolean; coupon?: Coupon; error?: string; discount?: number } {
    const coupon = this.getCoupons().find((c) => c.code.toUpperCase() === code.trim().toUpperCase() && c.isActive);
    if (!coupon) {
      return { valid: false, error: 'Invalid or inactive coupon code.' };
    }

    if (new Date(coupon.expiryDate) < new Date()) {
      return { valid: false, error: 'Coupon code has expired.' };
    }

    if (subtotal < coupon.minOrder) {
      return { valid: false, error: `Minimum order of $${coupon.minOrder.toFixed(2)} required for this coupon.` };
    }

    let discount = 0;
    if (coupon.discountType === 'PERCENTAGE') {
      discount = (subtotal * coupon.discountValue) / 100;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else {
      discount = Math.min(coupon.discountValue, subtotal);
    }

    return { valid: true, coupon, discount: Math.round(discount * 100) / 100 };
  }

  saveCoupon(coupon: Coupon): Coupon {
    const coupons = this.getCoupons();
    const index = coupons.findIndex((c) => c.id === coupon.id);
    if (index >= 0) {
      coupons[index] = coupon;
    } else {
      coupons.push(coupon);
    }
    this.saveItems(this.KEYS.COUPONS, coupons, 'coupons');
    return coupon;
  }

  // =================== REVIEWS ===================
  getReviews(restaurantId?: string): Review[] {
    const all = this.getItems<Review>(this.KEYS.REVIEWS);
    if (restaurantId) {
      return all.filter((r) => r.restaurantId === restaurantId);
    }
    return all;
  }

  addReview(review: Review): Review {
    const reviews = this.getItems<Review>(this.KEYS.REVIEWS);
    reviews.unshift(review);
    this.saveItems(this.KEYS.REVIEWS, reviews, 'reviews');

    // Update restaurant rating
    const restReviews = reviews.filter((r) => r.restaurantId === review.restaurantId);
    const avg = restReviews.reduce((sum, r) => sum + r.rating, 0) / restReviews.length;
    const rest = this.getRestaurantById(review.restaurantId);
    if (rest) {
      rest.rating = Math.round(avg * 10) / 10;
      rest.totalReviews = restReviews.length;
      this.saveRestaurant(rest);
    }

    return review;
  }

  // =================== NOTIFICATIONS ===================
  getNotifications(userId: string): NotificationItem[] {
    return this.getItems<NotificationItem>(this.KEYS.NOTIFICATIONS)
      .filter((n) => n.userId === userId || n.userId === 'all')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  createNotification(notif: NotificationItem): NotificationItem {
    const list = this.getItems<NotificationItem>(this.KEYS.NOTIFICATIONS);
    list.unshift(notif);
    this.saveItems(this.KEYS.NOTIFICATIONS, list, `notifs_${notif.userId}`);
    return notif;
  }

  markNotificationAsRead(id: string, userId: string) {
    const list = this.getItems<NotificationItem>(this.KEYS.NOTIFICATIONS);
    const target = list.find((n) => n.id === id);
    if (target) {
      target.isRead = true;
      this.saveItems(this.KEYS.NOTIFICATIONS, list, `notifs_${userId}`);
    }
  }

  // =================== FAVORITES ===================
  getFavorites(userId: string): Favorite[] {
    return this.getItems<Favorite>(this.KEYS.FAVORITES).filter((f) => f.userId === userId);
  }

  toggleFavorite(userId: string, targetId: string, targetType: 'restaurant' | 'food'): boolean {
    const favorites = this.getItems<Favorite>(this.KEYS.FAVORITES);
    const existingIndex = favorites.findIndex(
      (f) => f.userId === userId && f.targetId === targetId && f.targetType === targetType
    );

    let isFav = false;
    if (existingIndex >= 0) {
      favorites.splice(existingIndex, 1);
      isFav = false;
    } else {
      favorites.push({
        id: 'fav_' + Date.now(),
        userId,
        targetId,
        targetType,
        createdAt: new Date().toISOString(),
      });
      isFav = true;
    }

    this.saveItems(this.KEYS.FAVORITES, favorites, `favorites_${userId}`);
    return isFav;
  }

  isFavorite(userId: string, targetId: string): boolean {
    return this.getItems<Favorite>(this.KEYS.FAVORITES).some(
      (f) => f.userId === userId && f.targetId === targetId
    );
  }

  // =================== USERS & AUTH STORAGE ===================
  getUsers(): UserProfile[] {
    return this.getItems<UserProfile>(this.KEYS.USERS);
  }

  getUserById(id: string): UserProfile | undefined {
    return this.getUsers().find((u) => u.id === id);
  }

  getUserByEmail(email: string): UserProfile | undefined {
    return this.getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  getUserByPhone(phone: string): UserProfile | undefined {
    const clean = phone.replace(/\D/g, '');
    return this.getUsers().find((u) => {
      const uClean = (u.phone || '').replace(/\D/g, '');
      return uClean === clean || uClean.endsWith(clean) || clean.endsWith(uClean);
    });
  }

  getUserByPhoneOrEmail(query: string): UserProfile | undefined {
    const q = query.trim().toLowerCase();
    if (!q) return undefined;
    const byEmail = this.getUserByEmail(q);
    if (byEmail) return byEmail;
    return this.getUserByPhone(q);
  }

  saveUser(user: UserProfile): UserProfile {
    const list = this.getUsers();
    const index = list.findIndex((u) => u.id === user.id);
    if (index >= 0) {
      list[index] = user;
    } else {
      list.push(user);
    }
    this.saveItems(this.KEYS.USERS, list, 'users');
    return user;
  }

  updateUserProfile(id: string, updates: Partial<UserProfile>): UserProfile | undefined {
    const list = this.getUsers();
    const index = list.findIndex((u) => u.id === id);
    if (index >= 0) {
      list[index] = { ...list[index], ...updates };
      this.saveItems(this.KEYS.USERS, list, 'users');
      return list[index];
    }
    return undefined;
  }
}

export const store = new AppStore();
