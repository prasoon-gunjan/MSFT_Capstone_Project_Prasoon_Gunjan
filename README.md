# QuickBasket — MERN Quick Commerce Capstone

A responsive quick-commerce demo built from the supplied starter project. It includes JWT authentication, MongoDB product inventory, a cart and checkout flow, a separate fulfilment simulation service, nearest warehouse/hotspot selection, simulated order lifecycle updates, and Gemini-powered recommendations with a deterministic fallback.

## Project layout

- `Application server/` — Express API, MongoDB models, authentication, orders and AI recommendations (port 5000)
- `Frontend/` — React + Vite shopping UI (port 5173)
- `Order processing/` — Express fulfilment simulator and warehouse/hotspot data (port 5001)

The original starter folders and source-file names have been retained. `package.json` files are included in the two backend folders because the supplied capstone guide asks you to initialise those folders with `npm init -y`.

## Requirements

- Node.js 18 or newer (Node 20 LTS recommended)
- npm
- MongoDB Community Server running locally, or a MongoDB connection URI

## 1. Configure MongoDB and Gemini

The default local database is:

`mongodb://127.0.0.1:27017/quick_commerce`

Both backend services use the same database. You can change the URI in:

- `Application server/config/default.json` → `mongoURI`
- `Order processing/config/picker.json` → `mongoDBuri`

Set a strong JWT secret in `Application server/config/default.json` → `jwtSecret`. For a real deployment, use environment variables instead of committing secrets.

For AI recommendations, add your Google AI Studio key to `Application server/config/default.json` → `your-gemini-Api-Key`. Gemini is optional: when no key is configured or the AI request fails, the app returns inventory-aware fallback recommendations.

## 2. Install dependencies

Open the extracted project folder in VS Code. Open three terminals and run:

**Terminal 1 — Application server**
```bash
cd "Application server"
npm install
npm start
```

**Terminal 2 — Order processing**
```bash
cd "Order processing"
npm install
npm start
```

**Terminal 3 — Frontend**
```bash
cd Frontend
npm install
npm run dev
```

Open the Vite URL shown in the frontend terminal (normally `http://localhost:5173`).

## 3. Try the application

1. Create an account from **Sign up**. The X/Y fields represent the simulated customer location.
2. Browse the inventory and add products to your basket.
3. Open the basket, adjust quantities, and place an order.
4. The application server saves the order and asks the fulfilment service to choose the nearest warehouse to the customer and the nearest hotspot to that warehouse.
5. Picking, packing, dispatch and delivery status updates are simulated asynchronously. The order page refreshes every 10 seconds.
6. Sign in and place orders to build order history; personalised recommendations use this history and available stock.

Demo warehouses and hotspots are automatically seeded on first start. Demo products are also seeded automatically when the inventory collection is empty.

## API overview

### Application server (`http://localhost:5000`)
- `POST /api/auth/signup`
- `POST /api/auth/signin`
- `GET /api/orders/products`
- `POST /api/orders/checkout` (JWT required)
- `GET /api/orders/history` (JWT required)
- `GET /api/orders/:id` (JWT required)
- `GET /api/recommendations` (JWT required)
- `GET /api/users/me` (JWT required)
- `PATCH /api/users/location` (JWT required)
- `GET /api/health`

### Order processing (`http://localhost:5001`)
- `POST /api/fulfilment/process`
- `GET /api/fulfilment/locations`
- `GET /api/health`

## Fulfilment calculation

The simulator uses Euclidean distance:

`distance = sqrt((x2 - x1)^2 + (y2 - y1)^2)`

It selects the nearest warehouse to the customer, then the nearest delivery hotspot to that warehouse. The ETA is the sum of picking time, packing time and estimated travel time. One coordinate unit is treated as 45 seconds of travel in this demo; it is a simulation scale, not a real-world routing estimate.

## Notes

- This is an educational simulation, not a payment-enabled production delivery service.
- JWT is stored in browser local storage to match the capstone requirement. For production, prefer secure, HTTP-only cookies and add rate limiting, stronger validation, inventory transactions and payment-provider integration.
- The app uses a local MongoDB URI by default. Both backend processes must be able to connect to the same database.
