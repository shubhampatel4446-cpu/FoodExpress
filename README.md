# FoodExpress

A full-stack food delivery web application featuring interactive maps, real-time order tracking, and multi-role dashboards for **Customers**, **Restaurant Owners**, **Delivery Partners**, and **Super Admins**.

All user-facing UI text is in **English**, with prices displayed in **Indian Rupees (₹)** and Surat neighborhood/menu names preserved.

---

## Features

- **Customer Experience**
  - Browse restaurants, food categories, menus, ratings, and special offers/coupons.
  - Interactive Leaflet map location picker with GPS detection and reverse geocoding.
  - Slide-out cart drawer, coupon support, mobile floating cart bar, and checkout flow.
  - Order history, live order tracking map, favorites, customer profile, and saved addresses.
- **Multi-Role Dashboards**
  - **Restaurant Owner** (`/owner`, `/owner/order/:orderId`): Manage incoming orders, inspect customer delivery coordinates, update statuses, manage menu items, and test push notifications.
  - **Delivery Partner** (`/delivery`): View assigned deliveries, manage active delivery statuses, and inspect delivery history.
  - **Super Admin** (`/admin`): Manage restaurants, users, orders, and platform analytics.
  - **Instant Role Switcher**: Switch between Customer, Owner, Delivery, and Admin views directly from the top navigation bar.
- **Notifications & Alerts**
  - Express API endpoints for registering FCM tokens, dispatching order push notifications, sending test pushes, and logging owner WhatsApp/SMS order alerts.
  - Service worker files included in `public/sw.js` and `public/firebase-messaging-sw.js`.

---

## Tech Stack

- **Frontend**: React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React, Motion
- **Maps & Location**: Leaflet, OpenStreetMap tiles, Browser Geolocation API, Nominatim reverse geocoding
- **Backend**: Express 4, Node.js, `tsx` (development), `esbuild` (production server bundle)
- **Optional Integrations**: Firebase SDK v12 (FCM push notifications), `@google/genai`
- **Persistence**: Browser `localStorage` for app state + `.fcm_tokens.json` on the server for notification tokens

---

## Project Structure

```text
.
├── public/
│   ├── assets/
│   ├── firebase-messaging-sw.js
│   └── sw.js
├── src/
│   ├── components/
│   │   ├── CartDrawer.tsx
│   │   ├── Footer.tsx
│   │   ├── LiveTrackingMap.tsx
│   │   ├── LocationModal.tsx
│   │   ├── MapPicker.tsx
│   │   ├── Navbar.tsx
│   │   └── OwnerOrderDetailsModal.tsx
│   ├── pages/
│   │   ├── dashboards/
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── DeliveryDashboard.tsx
│   │   │   └── OwnerDashboard.tsx
│   │   ├── AuthPages.tsx
│   │   ├── CheckoutPage.tsx
│   │   ├── FavoritesPage.tsx
│   │   ├── HomePage.tsx
│   │   ├── OffersPage.tsx
│   │   ├── OrdersPage.tsx
│   │   ├── OrderTrackingPage.tsx
│   │   ├── RestaurantDetailPage.tsx
│   │   ├── RestaurantsPage.tsx
│   │   └── UserProfilePage.tsx
│   ├── services/
│   │   ├── auth.tsx
│   │   ├── cart.tsx
│   │   ├── notificationService.ts
│   │   └── store.ts
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   ├── currency.ts
│   │   └── mapIcons.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example
├── index.html
├── metadata.json
├── package.json
├── README.md
├── REQUIREMENTS.md
├── server.ts
├── tsconfig.json
└── vite.config.ts
```

---

## Getting Started (Run Locally)

### 1. Prerequisites

- **Node.js** 18+ (20 LTS recommended)
- **npm** (included with Node.js)

See [REQUIREMENTS.md](./REQUIREMENTS.md) for the full list of system requirements and package versions.

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables (Optional)

Copy `.env.example` to `.env` if you plan to configure Firebase Cloud Messaging or other optional keys:

```bash
cp .env.example .env
```

The app runs locally in demo mode even without optional Firebase/FCM keys.

### 4. Start the Development Server

```bash
npm run dev
```

Open your browser at:

```text
http://localhost:3000
```

> **Note:** Hot Module Replacement (HMR) is disabled (`hmr: false` in `vite.config.ts` and `server.ts`) to prevent WebSocket port `24678` conflicts in embedded/proxied environments. Refresh the browser after making code changes.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Express + Vite middleware dev server (`tsx server.ts`) on port `3000` |
| `npm run build` | Builds the frontend (`vite build`) and bundles the server (`dist/server.cjs`) |
| `npm start` | Runs the production server (`node dist/server.cjs`) |
| `npm run preview` | Previews the Vite production frontend build |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm run clean` | Removes build artifacts (`dist` and `server.js`) |

---

## Frontend Routes

| Route | View |
| :--- | :--- |
| `/` | Homepage |
| `/restaurants` | Restaurant listings & search |
| `/restaurant/:id` | Restaurant details & menu |
| `/checkout`, `/cart` | Cart review & checkout |
| `/orders` | Customer order history |
| `/track/:orderId` | Live GPS order tracking |
| `/favorites` | Saved favorite restaurants/dishes |
| `/offers` | Offers & coupon codes |
| `/profile` | Customer profile & saved addresses |
| `/login`, `/register` | Authentication pages |
| `/owner`, `/owner/order/:orderId` | Restaurant Owner dashboard & order detail |
| `/delivery` | Delivery Partner dashboard |
| `/admin` | Super Admin dashboard |

---

## Backend API Endpoints

All API routes are served by `server.ts` on port `3000`:

| Method & Endpoint | Description |
| :--- | :--- |
| `GET /api/health` | Server health status and timestamp |
| `POST /api/notifications/register-token` | Registers a restaurant owner's push notification token |
| `POST /api/notifications/send-order-push` | Dispatches an order push notification (via FCM when `FCM_SERVER_KEY` is set) |
| `POST /api/notifications/notify-owner-sms` | Logs/dispatches a formatted order alert for the owner's mobile number |
| `POST /api/notifications/send-test-push` | Sends a simulated test push notification to registered owner devices |
| `GET /api/notifications/tokens/:restaurantId` | Returns active registered device tokens for a restaurant |

---

## Environment Variables

| Variable | Purpose |
| :--- | :--- |
| `GEMINI_API_KEY` | Optional Gemini API key |
| `APP_URL` | Hosted application URL |
| `FCM_SERVER_KEY` | Optional FCM server key for external push delivery |
| `VITE_FIREBASE_API_KEY` | Optional Firebase web API key |
| `VITE_FIREBASE_PROJECT_ID` | Optional Firebase project ID |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Optional Firebase messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Optional Firebase web app ID |
| `VITE_FIREBASE_VAPID_KEY` | Optional Web Push VAPID key |

---

## Notes on Persistence

- Demo users, restaurants, menu items, cart state, addresses, favorites, and orders are stored in browser **`localStorage`**.
- Notification device tokens registered via `/api/notifications/register-token` are stored on disk in **`.fcm_tokens.json`**.
