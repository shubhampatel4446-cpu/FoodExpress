import { initializeApp, getApps, getApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging';
import { Order } from '../types';

export interface OwnerNotificationToken {
  id: string;
  ownerId: string;
  restaurantId: string;
  token: string;
  device: string;
  createdAt: string;
  updatedAt: string;
}

// Fallback or injected Firebase config
const metaEnv = (typeof import.meta !== 'undefined' && (import.meta as unknown as { env?: Record<string, string> }).env) || {};

const firebaseConfig = {
  apiKey: metaEnv.VITE_FIREBASE_API_KEY || "AIzaSyDemoDummyApiKeyForFCM-web",
  authDomain: metaEnv.VITE_FIREBASE_AUTH_DOMAIN || "foodexpress-demo.firebaseapp.com",
  projectId: metaEnv.VITE_FIREBASE_PROJECT_ID || "foodexpress-demo",
  storageBucket: metaEnv.VITE_FIREBASE_STORAGE_BUCKET || "foodexpress-demo.appspot.com",
  messagingSenderId: metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789012",
  appId: metaEnv.VITE_FIREBASE_APP_ID || "1:123456789012:web:abcdef1234567890",
};

const VAPID_KEY = metaEnv.VITE_FIREBASE_VAPID_KEY || 'BEl4v9_demo_vapid_key_placeholder';

// Sound synthesizer for order alerts (Web Audio API)
export const playOrderNotificationSound = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    const now = ctx.currentTime;

    // First Ding
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, now); // D5
    osc1.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5
    gain1.gain.setValueAtTime(0.3, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.5);

    // Second chime
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(880, now + 0.2); // A5
    osc2.frequency.exponentialRampToValueAtTime(1174.66, now + 0.4); // D6
    gain2.gain.setValueAtTime(0.35, now + 0.2);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.2);
    osc2.stop(now + 0.8);
  } catch (e) {
    console.warn('Audio alert could not play:', e);
  }
};

// WhatsApp & SMS Order Alert formatter for Owner's Mobile Number
export const formatOwnerWhatsAppAlert = (order: Order, targetPhone: string) => {
  let clean = targetPhone.replace(/\D/g, '');
  if (clean.length === 10) {
    clean = '91' + clean; // Default to India country code 91 if 10 digits
  }

  const itemsList = order.items
    .map((i) => `  • ${i.name} x ${i.quantity} (₹${(i.price * i.quantity).toFixed(0)})`)
    .join('\n');

  const text = `🔔 *NEW ORDER RECEIVED!*
━━━━━━━━━━━━━━━━━━
📦 *Order ID:* #${order.id}
💰 *Total Amount:* ₹${order.total.toFixed(0)} (${order.paymentMethod.replace(/_/g, ' ')})

👤 *CUSTOMER DETAILS:*
• *Name:* ${order.customerName}
• *Mobile:* ${order.customerPhone}
• *Email:* ${order.customerEmail || 'Not provided'}
• *Address:* ${order.deliveryAddress.street}, ${order.deliveryAddress.city}
• *Live GPS Map:* https://www.google.com/maps/search/?api=1&query=${order.deliveryAddress.lat},${order.deliveryAddress.lng}

🍲 *ORDER ITEMS:*
${itemsList}

🕒 *Time:* ${new Date(order.createdAt).toLocaleTimeString()}
━━━━━━━━━━━━━━━━━━
_FoodExpress Live Notification_`;

  const whatsappUrl = `https://api.whatsapp.com/send?phone=${clean}&text=${encodeURIComponent(text)}`;
  return { cleanPhone: clean, text, whatsappUrl };
};

class NotificationService {
  private serviceWorkerRegistration: ServiceWorkerRegistration | null = null;
  private channel: BroadcastChannel | null = null;
  private orderListeners: Set<(order: Order) => void> = new Set();
  private readonly TOKEN_STORAGE_KEY = 'fe_owner_fcm_tokens';

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.channel = new BroadcastChannel('foodexpress_order_notifications');
        this.channel.onmessage = (event) => {
          if (event.data?.type === 'NEW_ORDER' && event.data.order) {
            this.handleIncomingOrderNotification(event.data.order);
          }
        };
      } catch (e) {
        console.warn('BroadcastChannel not supported:', e);
      }
    }
  }

  // Register the service worker
  async registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return null;
    }

    try {
      const reg = await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
        scope: '/',
      });
      this.serviceWorkerRegistration = reg;
      console.log('FCM Service Worker registered successfully:', reg.scope);
      return reg;
    } catch (err) {
      console.warn('Service worker registration error (attempting fallback /sw.js):', err);
      try {
        const fallbackReg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
        this.serviceWorkerRegistration = fallbackReg;
        return fallbackReg;
      } catch (e2) {
        console.error('All service worker registrations failed:', e2);
        return null;
      }
    }
  }

  // Check current permission state
  getPermissionStatus(): NotificationPermission {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'denied';
    }
    return Notification.permission;
  }

  // Request browser permission for notifications
  async requestNotificationPermission(
    ownerId: string,
    restaurantId: string
  ): Promise<{ granted: boolean; token?: string; error?: string }> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return { granted: false, error: 'Push notifications are not supported in this browser environment.' };
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        return { granted: false, error: 'Permission was not granted' };
      }

      // Register SW
      const swReg = await this.registerServiceWorker();

      // Attempt to get FCM Token via Firebase SDK if available
      let token = '';
      try {
        const supported = await isSupported();
        if (supported && swReg) {
          const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
          const messaging = getMessaging(app);

          // Listen to foreground FCM messages
          onMessage(messaging, (payload) => {
            console.log('Foreground FCM message received:', payload);
            playOrderNotificationSound();
            if (payload.data?.order) {
              try {
                const parsedOrder = JSON.parse(payload.data.order as string);
                this.notifyLocalListeners(parsedOrder);
              } catch {
                // ignore
              }
            }
          });

          token = await getToken(messaging, {
            serviceWorkerRegistration: swReg,
            vapidKey: VAPID_KEY,
          });
        }
      } catch (fcmErr) {
        console.info('Using fallback Web Push Token (FCM VAPID requires custom project keys):', fcmErr);
      }

      // If FCM token wasn't generated due to dummy keys, generate stable web push token
      if (!token) {
        token = 'fcm_web_' + ownerId + '_' + restaurantId + '_' + Math.random().toString(36).substring(2, 15);
      }

      // Store token locally and dispatch to backend
      this.saveOwnerToken(ownerId, restaurantId, token);

      return { granted: true, token };
    } catch (err) {
      console.error('Error requesting notification permission:', err);
      return { granted: false, error: (err as Error).message };
    }
  }

  // Save token to localStorage and remote backend
  saveOwnerToken(ownerId: string, restaurantId: string, token: string) {
    try {
      const raw = localStorage.getItem(this.TOKEN_STORAGE_KEY);
      const list: OwnerNotificationToken[] = raw ? JSON.parse(raw) : [];

      const existingIdx = list.findIndex((t) => t.token === token);
      const entry: OwnerNotificationToken = {
        id: 'tok_' + Date.now(),
        ownerId,
        restaurantId,
        token,
        device: typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown Browser',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (existingIdx >= 0) {
        list[existingIdx] = entry;
      } else {
        list.push(entry);
      }

      localStorage.setItem(this.TOKEN_STORAGE_KEY, JSON.stringify(list));

      // Dispatch to backend API
      fetch('/api/notifications/register-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      }).catch((err) => {
        // Backend logging without blocking UI
        console.log('Backend token registration note:', err);
      });
    } catch (e) {
      console.error('Failed to save owner notification token:', e);
    }
  }

  // Get stored tokens for this owner / restaurant
  getStoredTokens(ownerId?: string, restaurantId?: string): OwnerNotificationToken[] {
    try {
      const raw = localStorage.getItem(this.TOKEN_STORAGE_KEY);
      const list: OwnerNotificationToken[] = raw ? JSON.parse(raw) : [];
      return list.filter((t) => {
        if (ownerId && t.ownerId !== ownerId) return false;
        if (restaurantId && t.restaurantId !== restaurantId) return false;
        return true;
      });
    } catch {
      return [];
    }
  }

  // Trigger notification when an order is created
  async notifyOwnerNewOrder(order: Order): Promise<void> {
    const formattedAmount = order.total.toFixed(0);
    const title = '🔔 New Food Order!';
    const body = `New order #${order.id.slice(-6)} from ${order.customerName}\nTotal: ₹${formattedAmount} | Phone: ${order.customerPhone}`;

    // Resolve owner's mobile number
    let ownerPhone = order.ownerPhone || '';
    if (!ownerPhone) {
      try {
        const rawOwner = localStorage.getItem('fe_owner_contact_profile');
        if (rawOwner) {
          const parsed = JSON.parse(rawOwner);
          if (parsed.phone) ownerPhone = parsed.phone;
        }
        if (!ownerPhone) {
          const rawRest = localStorage.getItem('fe_restaurants');
          if (rawRest) {
            const list = JSON.parse(rawRest);
            if (list[0]?.phone) ownerPhone = list[0].phone;
          }
        }
      } catch (e) {
        console.warn('Owner phone lookup note:', e);
      }
    }
    if (!ownerPhone) ownerPhone = '+91 98980 54321';

    const { cleanPhone, text, whatsappUrl } = formatOwnerWhatsAppAlert(order, ownerPhone);

    // Persist last alert for live notification pill and WhatsApp quick launch in UI
    try {
      localStorage.setItem(
        'fe_last_owner_order_alert',
        JSON.stringify({
          orderId: order.id,
          ownerPhone,
          cleanPhone,
          whatsappUrl,
          messageText: text,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          customerEmail: order.customerEmail,
          total: order.total,
          timestamp: new Date().toISOString(),
        })
      );
    } catch (e) {
      console.warn('Failed to save last owner alert:', e);
    }

    // 1. Send via BroadcastChannel to other tabs (e.g. background owner dashboard tabs)
    try {
      this.channel?.postMessage({
        type: 'NEW_ORDER',
        order,
        ownerPhone,
        whatsappUrl,
      });
    } catch (e) {
      console.warn('Broadcast channel postMessage error:', e);
    }

    // 2. Dispatch to backend API for SMS / WhatsApp Alert to Owner's Mobile Number
    try {
      fetch('/api/notifications/notify-owner-sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          ownerPhone,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          customerEmail: order.customerEmail,
          deliveryAddress: `${order.deliveryAddress.street}, ${order.deliveryAddress.city}`,
          totalAmount: order.total,
          items: order.items,
          messageText: text,
        }),
      }).catch((e) => console.log('Backend owner SMS note:', e));
    } catch (e) {
      console.warn('Backend SMS call failed:', e);
    }

    // 3. Dispatch to backend API for FCM push to mobile devices/background workers of this restaurant
    try {
      fetch('/api/notifications/send-order-push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          customerEmail: order.customerEmail,
          restaurantId: order.restaurantId,
          totalAmount: order.total,
          latitude: order.deliveryAddress.lat,
          longitude: order.deliveryAddress.lng,
          deliveryAddress: `${order.deliveryAddress.street}, ${order.deliveryAddress.city}`,
        }),
      }).catch((e) => console.log('Backend order push note:', e));
    } catch (e) {
      console.warn('Backend push call failed:', e);
    }

    // 4. Always play loud audio alert on order arrival
    playOrderNotificationSound();

    // 5. Check if current browser window is the restaurant owner for this restaurant
    const userJson = typeof localStorage !== 'undefined' ? localStorage.getItem('fe_current_user') : null;
    const currentUser = userJson ? JSON.parse(userJson) : null;
    const tokens = this.getStoredTokens(undefined, order.restaurantId);
    const isOwner = (currentUser && currentUser.role === 'RESTAURANT_OWNER') || tokens.length > 0;

    if (isOwner) {
      this.showBrowserPushNotification(title, body, order.id, {
        orderId: order.id,
        restaurantId: order.restaurantId,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        total: formattedAmount,
        lat: order.deliveryAddress.lat,
        lng: order.deliveryAddress.lng,
      });
    }
  }

  // Send safe test notification
  async sendTestNotification(ownerId: string, restaurantId: string): Promise<boolean> {
    const title = '🔔 Test Notification';
    const body = 'FoodExpress order notifications are working!';

    playOrderNotificationSound();

    // Call backend test push
    fetch('/api/notifications/send-test-push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ownerId, restaurantId }),
    }).catch(() => {});

    return this.showBrowserPushNotification(title, body, 'test', {
      isTest: true,
      url: '/owner',
    });
  }

  // Show browser notification via Service Worker or Web Notification API
  private async showBrowserPushNotification(
    title: string,
    body: string,
    tag: string,
    data: Record<string, unknown>
  ): Promise<boolean> {
    playOrderNotificationSound();

    if (typeof window === 'undefined' || !('Notification' in window)) {
      return false;
    }

    if (Notification.permission !== 'granted') {
      console.warn('Notifications permission is not granted:', Notification.permission);
      return false;
    }

    const options: any = {
      body,
      icon: '/assets/icon-192.png',
      badge: '/assets/icon-192.png',
      tag: 'foodexpress-' + tag,
      renotify: true,
      requireInteraction: true,
      data: {
        url: data.orderId ? `/owner/order/${data.orderId}` : '/owner',
        ...data,
      },
    };

    // Try service worker first for mobile background capability
    try {
      if ('serviceWorker' in navigator) {
        let reg = this.serviceWorkerRegistration;
        if (!reg) {
          reg = await navigator.serviceWorker.getRegistration();
        }
        if (reg && reg.showNotification) {
          await reg.showNotification(title, options);
          return true;
        }
      }
    } catch (e) {
      console.warn('SW showNotification failed, using fallback:', e);
    }

    // Fallback: window Notification
    try {
      const notif = new Notification(title, options);
      notif.onclick = () => {
        window.focus();
        if (data.orderId) {
          window.location.hash = `#/owner/order/${data.orderId}`;
          // Dispatch custom event for single-page app navigation
          window.dispatchEvent(
            new CustomEvent('foodexpress:open_order', {
              detail: { orderId: data.orderId },
            })
          );
        }
        notif.close();
      };
      return true;
    } catch (e) {
      console.warn('Window Notification failed:', e);
      return false;
    }
  }

  // Handle incoming orders from broadcast
  private handleIncomingOrderNotification(order: Order) {
    const userJson = typeof localStorage !== 'undefined' ? localStorage.getItem('fe_current_user') : null;
    const currentUser = userJson ? JSON.parse(userJson) : null;
    const tokens = this.getStoredTokens(undefined, order.restaurantId);
    const isOwner = (currentUser && currentUser.role === 'RESTAURANT_OWNER') || tokens.length > 0;

    if (isOwner) {
      playOrderNotificationSound();
      this.notifyLocalListeners(order);
    }
  }

  // Subscribe UI components to new orders
  onNewOrder(listener: (order: Order) => void): () => void {
    this.orderListeners.add(listener);
    return () => {
      this.orderListeners.delete(listener);
    };
  }

  private notifyLocalListeners(order: Order) {
    this.orderListeners.forEach((l) => {
      try {
        l(order);
      } catch (e) {
        console.error('Error in order listener:', e);
      }
    });
  }
}

export const notificationService = new NotificationService();
