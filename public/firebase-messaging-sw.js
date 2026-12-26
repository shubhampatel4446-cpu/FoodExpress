// FoodExpress Firebase Cloud Messaging Service Worker
// Handles background notifications even when the website is closed or browser is in background

importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

// Initialize the Firebase app in the service worker
// If custom config is injected or default fallback is used:
const firebaseConfig = {
  apiKey: "AIzaSyDemoDummyApiKeyForFCM-replace-with-real",
  authDomain: "foodexpress-demo.firebaseapp.com",
  projectId: "foodexpress-demo",
  storageBucket: "foodexpress-demo.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
};

try {
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
} catch (e) {
  console.log('[SW] Firebase compat init notice:', e);
}

let messaging = null;
try {
  messaging = firebase.messaging();
} catch (e) {
  console.log('[SW] Firebase messaging init notice:', e);
}

// Handle background messages through Firebase Messaging
if (messaging) {
  messaging.onBackgroundMessage((payload) => {
    console.log('[firebase-messaging-sw.js] Received background message:', payload);
    const notificationTitle = payload.notification?.title || payload.data?.title || '🔔 New Food Order!';
    const orderId = payload.data?.orderId || '';
    const customerName = payload.data?.customerName || '';
    const total = payload.data?.total || '';
    const deliveryAddress = payload.data?.deliveryAddress || '';

    let notificationBody = payload.notification?.body || '';
    if (!notificationBody) {
      notificationBody = `New order received from ${customerName}\nOrder ID: #${orderId}\nTotal: ₹${total}\n📍 Delivery location available`;
    }

    const notificationOptions = {
      body: notificationBody,
      icon: '/assets/icon-192.png',
      badge: '/assets/icon-192.png',
      tag: 'order-' + (orderId || Date.now()),
      renotify: true,
      requireInteraction: true,
      vibrate: [200, 100, 200, 100, 300],
      data: {
        orderId: orderId,
        url: orderId ? `/owner/order/${orderId}` : '/owner',
        ...payload.data
      },
      actions: [
        { action: 'open_order', title: '📍 View Order & Location' }
      ]
    };

    return self.registration.showNotification(notificationTitle, notificationOptions);
  });
}

// Fallback native Web Push event handler
self.addEventListener('push', (event) => {
  console.log('[SW] Push event received:', event);
  let data = {};
  if (event.data) {
    try {
      data = event.data.json();
    } catch {
      data = { body: event.data.text() };
    }
  }

  const title = data.title || data.notification?.title || '🔔 New Food Order!';
  const orderId = data.orderId || data.data?.orderId || '';
  const customerName = data.customerName || data.data?.customerName || 'Customer';
  const total = data.total || data.data?.total || '';

  const body = data.body || data.notification?.body ||
    `New order received from ${customerName}\nOrder ID: #${orderId}\nTotal: ₹${total}\n📍 Delivery location available`;

  const options = {
    body,
    icon: '/assets/icon-192.png',
    badge: '/assets/icon-192.png',
    tag: 'order-' + (orderId || Date.now()),
    renotify: true,
    requireInteraction: true,
    vibrate: [200, 100, 200, 100, 300],
    data: {
      orderId,
      url: orderId ? `/owner/order/${orderId}` : '/owner',
      ...data
    },
    actions: [
      { action: 'open_order', title: '📍 View Customer Location' }
    ]
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// Click listener to navigate to Owner Order Details
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  console.log('[SW] Notification clicked:', event.notification.data);

  const targetUrl = event.notification.data?.url || '/owner';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Check if an existing window is open
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          client.postMessage({
            type: 'OPEN_OWNER_ORDER',
            orderId: event.notification.data?.orderId
          });
          if ('navigate' in client && client.url && !client.url.includes(targetUrl)) {
            return client.navigate(targetUrl);
          }
          return;
        }
      }
      // If no window is open, open a new one
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
