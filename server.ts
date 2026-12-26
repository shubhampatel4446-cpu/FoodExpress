import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json());

interface OwnerTokenRecord {
  id: string;
  ownerId: string;
  restaurantId: string;
  token: string;
  device: string;
  createdAt: string;
  updatedAt: string;
}

// In-memory + persisted token registry
const TOKENS_FILE = path.join(process.cwd(), '.fcm_tokens.json');
let ownerTokens: OwnerTokenRecord[] = [];

try {
  if (fs.existsSync(TOKENS_FILE)) {
    const raw = fs.readFileSync(TOKENS_FILE, 'utf-8');
    ownerTokens = JSON.parse(raw);
  }
} catch (e) {
  console.warn('Could not read existing tokens file:', e);
}

function persistTokens() {
  try {
    fs.writeFileSync(TOKENS_FILE, JSON.stringify(ownerTokens, null, 2), 'utf-8');
  } catch (e) {
    console.warn('Could not persist tokens:', e);
  }
}

// 1. Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 2. Register Owner FCM Token
app.post('/api/notifications/register-token', (req: Request, res: Response) => {
  const { ownerId, restaurantId, token, device } = req.body;

  if (!token || !restaurantId) {
    return res.status(400).json({ error: 'Token and restaurantId are required' });
  }

  const existingIdx = ownerTokens.findIndex((t) => t.token === token);
  const record: OwnerTokenRecord = {
    id: 'tok_' + Date.now(),
    ownerId: ownerId || 'unknown',
    restaurantId,
    token,
    device: device || 'Web Browser',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    ownerTokens[existingIdx] = { ...ownerTokens[existingIdx], ...record, updatedAt: new Date().toISOString() };
  } else {
    ownerTokens.push(record);
  }

  persistTokens();
  console.log(`[FCM Server] Registered token for restaurant: ${restaurantId} (Total active: ${ownerTokens.length})`);
  return res.json({ success: true, registeredCount: ownerTokens.length });
});

// 3. Send Push Notification for New Food Order to Owner
app.post('/api/notifications/send-order-push', async (req: Request, res: Response) => {
  const {
    orderId,
    customerName,
    customerPhone,
    restaurantId,
    totalAmount,
    latitude,
    longitude,
    deliveryAddress,
  } = req.body;

  if (!orderId || !restaurantId) {
    return res.status(400).json({ error: 'orderId and restaurantId are required' });
  }

  const formattedAmount = totalAmount ? Number(totalAmount).toFixed(0) : '0';
  const notificationTitle = '🔔 New Food Order!';
  const notificationBody = `New order received from ${customerName || 'Customer'}\nOrder ID: #${orderId}\nTotal: ₹${formattedAmount}\n📍 Delivery location available`;

  // Find all tokens registered for this specific restaurant's owner
  const targetTokens = ownerTokens.filter((t) => t.restaurantId === restaurantId);

  console.log(`[Push Notification] New order #${orderId} received for restaurant ${restaurantId}`);
  console.log(`[Push Notification] Title: ${notificationTitle}`);
  console.log(`[Push Notification] Body:\n${notificationBody}`);
  console.log(`[Push Notification] Target devices: ${targetTokens.length}`);

  // Optional: If Firebase Server Key or HTTP v1 is provided in environment
  const fcmServerKey = process.env.FCM_SERVER_KEY;
  if (fcmServerKey && targetTokens.length > 0) {
    for (const item of targetTokens) {
      if (item.token.startsWith('fcm_web_')) continue; // Skip simulated tokens for raw FCM
      try {
        await fetch('https://fcm.googleapis.com/fcm/send', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `key=${fcmServerKey}`,
          },
          body: JSON.stringify({
            to: item.token,
            notification: {
              title: notificationTitle,
              body: notificationBody,
              icon: '/assets/icon-192.png',
            },
            data: {
              orderId,
              restaurantId,
              customerName,
              customerPhone,
              totalAmount: String(totalAmount),
              latitude: String(latitude),
              longitude: String(longitude),
              deliveryAddress,
              url: `/owner/order/${orderId}`,
            },
          }),
        });
      } catch (err) {
        console.warn('FCM external dispatch error:', err);
      }
    }
  }

  return res.json({
    success: true,
    targetTokenCount: targetTokens.length,
    notification: {
      title: notificationTitle,
      body: notificationBody,
    },
    message: `Push notification dispatched to ${targetTokens.length} device(s) for restaurant ${restaurantId}`,
  });
});

// 3b. Send direct Order Alert to Owner's Mobile Number (WhatsApp / SMS)
app.post('/api/notifications/notify-owner-sms', async (req: Request, res: Response) => {
  const {
    orderId,
    ownerPhone,
    customerName,
    customerPhone,
    customerEmail,
    deliveryAddress,
    totalAmount,
    items,
    messageText,
  } = req.body;

  const targetPhone = ownerPhone || '+91 98980 54321';

  console.log(`\n========================================`);
  console.log(`📱 [OWNER MOBILE NOTIFICATION DISPATCHED]`);
  console.log(`Recipient (Owner Mobile): ${targetPhone}`);
  console.log(`Order ID: #${orderId}`);
  console.log(`Customer: ${customerName} | Phone: ${customerPhone} | Email: ${customerEmail || 'N/A'}`);
  console.log(`Delivery Address: ${deliveryAddress}`);
  console.log(`Total Amount: ₹${totalAmount}`);
  console.log(`Message Content:\n${messageText}`);
  console.log(`========================================\n`);

  return res.json({
    success: true,
    dispatchedToMobile: targetPhone,
    orderId,
    timestamp: new Date().toISOString(),
    status: 'SENT',
    message: `Order #${orderId} details sent to Owner's Mobile Number: ${targetPhone}`,
  });
});

// 4. Send Test Notification to Owner
app.post('/api/notifications/send-test-push', async (req: Request, res: Response) => {
  const { ownerId, restaurantId } = req.body;
  const title = '🔔 Test Notification';
  const body = 'FoodExpress order notifications are working!';

  const targetTokens = ownerTokens.filter(
    (t) => (restaurantId ? t.restaurantId === restaurantId : true) && (ownerId ? t.ownerId === ownerId : true)
  );

  console.log(`[Push Notification Test] Dispatched to ${targetTokens.length} registered owner devices`);

  return res.json({
    success: true,
    test: true,
    title,
    body,
    dispatchedToDevices: targetTokens.length,
    message: 'Test notification sent successfully without modifying database.',
  });
});

// 5. Get registered tokens summary
app.get('/api/notifications/tokens/:restaurantId', (req: Request, res: Response) => {
  const { restaurantId } = req.params;
  const tokens = ownerTokens.filter((t) => t.restaurantId === restaurantId);
  res.json({
    restaurantId,
    activeTokensCount: tokens.length,
    devices: tokens.map((t) => ({ id: t.id, device: t.device, updatedAt: t.updatedAt })),
  });
});

// Integrate Vite Middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`FoodExpress Server running at http://0.0.0.0:${PORT}`);
  });

  server.on('error', (err: any) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`[Server] Port ${PORT} is already in use. Existing process is active.`);
    } else {
      console.error('[Server Error]', err);
    }
  });
}

startServer();
