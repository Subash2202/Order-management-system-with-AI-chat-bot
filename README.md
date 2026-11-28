# OrderFlow AI — Order Management System with AI Chatbot

Turn your social links into sales with AI chat checkout.
An original demo storefront for **Artisan Lane**, a small handmade-goods shop selling on Instagram & WhatsApp. All names, prices, and figures in this bundle are invented demo data.

## Modules
1. **Customer** — register/login, browse products, regular + customized orders, submit customization, track order timeline & delivery.
2. **Seller** — login/dashboard, manage products, view/manage orders, approve/reject custom requests, update order status, respond to queries.
3. **AI Chatbot** — product enquiries, step-by-step customization collection (text → finish → style/reference → name/phone/address), order guidance, forwards unresolved queries to seller.
4. **Order Management** — regular + custom orders, approvals, progress, status flow: placed → confirmed → custom_approved → paid → packed → shipped → in_transit → out_for_delivery → delivered (or rejected).
5. **Notifications** — seller alerts for new orders/custom requests; simulated email + WhatsApp to customers for confirmation, approval/rejection, status & delivery updates.

## Architecture
```
orderflow-ai-source/
  database/schema.sql      # MySQL/PostgreSQL-compatible schema + seed
  backend/                 # Node.js + Express REST API (server.js, PORT=4000)
    data/seed.js           # seed data mirroring schema.sql
    data/store.js          # in-memory store (mirrors SQL tables)
    middleware/auth.js     # HMAC token auth + role guard
    services/notificationService.js  # simulated email/WhatsApp logger
    routes/                # auth, products, orders, customRequests, chat, notifications
  frontend/                # Vanilla HTML/CSS/JS SPA
    index.html  css/style.css  js/api.js  js/chatbot.js  js/app.js
```
The backend runs **without MySQL**: it uses an in-memory store seeded from `backend/data/seed.js`, whose tables mirror `database/schema.sql` 1-to-1. Swap `store.js` for a real DB layer (mysql2/pg) later without changing routes.

## Prerequisites
- Node.js 18+
- Any static server or a browser for the frontend
- Optional: MySQL 8 / PostgreSQL 14 to load `database/schema.sql`

## Run the Backend
```bash
cd backend
npm install
npm start          # http://localhost:4000 — health: GET /api/health
```

## Run the Frontend
```bash
cd frontend
python3 -m http.server 5173   # http://localhost:5173
# or open index.html directly — it falls back to embedded demo data if the API is offline
```

## Database (optional)
```bash
mysql -u root -p < database/schema.sql
```

## Entry & Auth Flow (Home Page)
1. The landing page opens with two entry buttons: **“I am a Customer”** and **“I am a Seller.”**
2. Clicking either opens a **login / create-account popup (modal)** with the role pre-selected and two tabs: **Login** and **Create Account**.
3. **Login** is simple: email + password only (no OTP).
4. **Create Account fields**
   - Customer: name, email, phone (mobile), address, password.
   - Seller: name, email, phone (mobile), shop name, address, password.
5. **OTP verification (both roles, both channels):** fill the form → **Send OTP** → enter the **Email OTP** and the **Mobile OTP** → **Verify & Create Account**. Codes are 6 digits and expire in **10 minutes**. Registration is rejected if either code is wrong or expired.

### Demo OTP note
There is no real email/SMS provider in this demo, so `POST /api/auth/send-otp` logs the codes via `backend/services/notificationService.js` (simulated email/SMS) **and returns them in the response** as `demoOtp: { email, phone }`; the frontend shows them in a “Demo OTPs” box so evaluators can complete signup. **In production, remove `demoOtp` from the response, store only OTP hashes (see `otp_verifications` in `database/schema.sql`), and deliver codes through a real provider.** If the backend is offline, the frontend generates demo OTPs locally and verifies them locally so `index.html` still works standalone.

### Register API
```
POST /api/auth/send-otp   { email, phone }
  → 200 { ok, expiresInMinutes: 10, demoOtp: { email, phone } }   // demoOtp = demo only
POST /api/auth/register   { name, email, phone, address, password, role,
                            shopName (seller only), emailOtp, mobileOtp }
  → 201 { token, user }   ·   401 on wrong/expired OTP   ·   409 if email already registered
POST /api/auth/login      { email, password }  →  { token, user }
```
The user record carries `shopName` (sellers), `address`, `phone`, and `emailVerified` / `phoneVerified` flags (both set `true` on successful OTP registration).

## Demo Logins
| Role | Email | Password |
|---|---|---|
| Seller | seller@artisanlane.in | seller123 |
| Customer | priya@example.com | customer123 |

## Demo Data (original, invented for this project)
- Seller: Artisan Lane — revenue ₹1,96,750, 164 orders, 22.8% AI chat conversion, 5 pending approvals
- Products: Handcrafted Bamboo Desk Organizer ₹1,499 (customizable, +₹200 engraving), Embroidered Canvas Sling Bag ₹1,099 (ready-to-sell), Hand-Painted Terracotta Planter ₹749 (customizable, +₹100)
- Customer: Priya Nair — Order **#AL-7319**, Custom Request **#AL-CR-582**: engraving “Focus & Flow — Priya”, Walnut finish, ₹1,499 + ₹200 = **₹1,699 via UPI**, SwiftShip Logistics tracking **SWF629417**

## API Summary
`POST /api/auth/send-otp` · `POST /api/auth/register` (requires both OTPs) · `POST /api/auth/login` · `GET /api/products` · `GET/POST/PATCH /api/orders` · `GET/POST /api/custom-requests` + `POST /:id/approve|reject|revision` · `POST /api/chat/message` · `GET /api/notifications`
