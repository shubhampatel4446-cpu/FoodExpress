# FoodExpress — Requirements

This project is a **Node.js / TypeScript / React / Vite / Express** web application. Because it runs on Node.js rather than Python, **`package.json` is the installable dependency manifest** (`npm install` installs everything listed there automatically).

This document lists the system, package, environment, external service, and functional requirements for running **FoodExpress** locally or in production.

---

## 1. System & Runtime Prerequisites

| Requirement | Version / Details |
| :--- | :--- |
| **Node.js** | v18.x or v20.x+ (LTS recommended) |
| **Package Manager** | `npm` (bundled with Node.js) or `bun` (`bun.lock` is present) |
| **Web Browser** | Modern browser (Chrome, Edge, Firefox, Safari) with JavaScript and Geolocation API enabled for GPS address picking |
| **Port** | `3000` (Express serves both API routes and frontend on `http://0.0.0.0:3000`) |
| **Internet Access** | Required for map tiles (OpenStreetMap), reverse geocoding (Nominatim), Leaflet CSS CDN, Google Fonts, and optional Firebase Cloud Messaging |

---

## 2. Runtime Dependencies (`package.json`)

Install all runtime and development dependencies with:

```bash
npm install
```

| Package | Version | Purpose |
| :--- | :--- | :--- |
| `@google/genai` | `^2.4.0` | Gemini AI SDK (included in manifest) |
| `@tailwindcss/vite` | `^4.1.14` | Tailwind CSS v4 Vite integration |
| `@types/leaflet` | `^1.9.22` | TypeScript definitions for Leaflet |
| `@vitejs/plugin-react` | `^5.0.4` | Vite plugin for React (JSX/TSX compilation) |
| `dotenv` | `^17.2.3` | Environment variable loader |
| `express` | `^4.21.2` | Backend HTTP server and `/api/*` endpoints |
| `firebase` | `^12.19.0` | Optional Firebase / FCM client SDK |
| `leaflet` | `^1.9.4` | Interactive maps and live GPS delivery tracking |
| `lucide-react` | `^0.546.0` | UI icon library |
| `motion` | `^12.23.24` | UI animations |
| `react` | `^19.0.1` | Core UI library |
| `react-dom` | `^19.0.1` | React DOM renderer |
| `vite` | `^6.2.3` | Frontend build tool and dev middleware |

## 3. Development Dependencies (`package.json`)

| Package | Version | Purpose |
| :--- | :--- | :--- |
| `@types/express` | `^4.17.21` | TypeScript definitions for Express |
| `@types/node` | `^22.14.0` | TypeScript definitions for Node.js |
| `autoprefixer` | `^10.4.21` | PostCSS vendor prefixing |
| `esbuild` | `^0.25.0` | Bundles `server.ts` into `dist/server.cjs` for production |
| `tailwindcss` | `^4.1.14` | Utility-first CSS framework (v4) |
| `tsx` | `^4.21.0` | Runs `server.ts` directly in development |
| `typescript` | `~5.8.2` | Static type checking (`npm run lint`) |
| `vite` | `^6.2.3` | Build tool |

---

## 4. Environment Variables (`.env.example`)

Copy `.env.example` to `.env` for local runs. Never commit `.env` or real secrets to version control.

| Variable | Required | Description |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Optional (local demo) | Gemini API key (configured via Secrets in AI Studio if used) |
| `APP_URL` | Optional (local demo) | Public URL where the app is hosted |
| `FCM_SERVER_KEY` | Optional | Legacy Firebase Cloud Messaging server key for real push dispatch in `/api/notifications/send-order-push` |
| `VITE_FIREBASE_API_KEY` | Optional | Firebase client API key for push notifications |
| `VITE_FIREBASE_PROJECT_ID` | Optional | Firebase project ID |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Optional | Firebase Cloud Messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Optional | Firebase web app ID |
| `VITE_FIREBASE_VAPID_KEY` | Optional | Web Push VAPID public key for FCM token registration |

---

## 5. External Services & Browser APIs

- **Browser Geolocation API** (`geolocation` permission declared in `metadata.json`): Used to detect the customer's current delivery coordinates.
- **Leaflet & OpenStreetMap Tiles**: Renders interactive restaurant, customer pin-picker, and live delivery route maps.
- **Nominatim Reverse Geocoding**: Converts selected map coordinates into readable street addresses.
- **WhatsApp Share Links (`api.whatsapp.com/send`)**: Opens pre-filled order alerts for restaurant owners.
- **Firebase Cloud Messaging (Optional)**: Enables real web push notifications when configured; otherwise the backend simulates/logs dispatches and persists registered device tokens in `.fcm_tokens.json`.
- **Service Workers**: `public/sw.js` and `public/firebase-messaging-sw.js`.

---

## 6. Functional Requirements

- **English-Only Interface**: All UI copy, buttons, labels, forms, modals, alerts, and notifications are in English (with place names such as Surat, Vesu, Adajan, Piplod, Varachha, Pal, and City Light preserved, and currency displayed in Indian Rupees `₹`).
- **Four User Roles** (accessible via the top-bar role switcher and dedicated dashboards):
  - **Customer**: Browse restaurants and menus, filter/search food, manage favorites, view/copy offers & coupons, customize cart, select delivery location on an interactive map, place orders, view order history, track live deliveries, and manage profile/addresses.
  - **Restaurant Owner (`/owner`, `/owner/order/:orderId`)**: Receive order alerts, inspect order details and delivery map pins, update order statuses, manage menu items, and send test push notifications.
  - **Delivery Partner (`/delivery`)**: View assigned deliveries, update delivery status, and review delivery history.
  - **Super Admin (`/admin`)**: Monitor platform overview, users, restaurants, orders, and analytics.
- **Client-Side Persistence**: Application state (orders, cart, addresses, favorites, demo auth session) is stored in browser `localStorage`. Registered notification device tokens are persisted on disk in `.fcm_tokens.json` by `server.ts`.
- **SPA Routing & Error-Free Server Startup**: Express serves Vite middleware with `hmr: false` in development (preventing port `24678` WebSocket conflicts), serves `dist/` in production, and gracefully handles `EADDRINUSE` on port `3000`.

---

## 7. Non-Functional Requirements

- **Responsive Design**: Works across desktop, tablet, and mobile viewports, including a floating mobile cart bar when items are in the cart.
- **Type Safety**: Must pass `npm run lint` (`tsc --noEmit`) with zero TypeScript errors.
- **Build Integrity**: Must pass `npm run build` (Vite frontend build + esbuild server bundle) cleanly.
- **Security Baseline**: No hardcoded secrets; environment variables loaded from `.env` / runtime environment; browser `alert()` dialogs avoided in favor of in-app banners and state badges.
