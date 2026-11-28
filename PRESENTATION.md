# OrderFlow AI — Presentation & Faculty Code Access

**Project:** OrderFlow AI — Order Management System with AI Chatbot
**Modules:** Customer · Seller · AI Chatbot · Order Management · Notifications
**Tech stack:** HTML/CSS/JavaScript (frontend) · Node.js + Express (backend REST API) · SQL database schema

## Full source code (for faculty)
- GitHub repository (public): `https://github.com/Subash2202/Order-management-system-with-AI-chat-bot`
- Faculty can browse the code online, or download it: **Code → Download ZIP**
- Or clone it: `git clone https://github.com/Subash2202/Order-management-system-with-AI-chat-bot.git`

## Sample code shown in the presentation (1 page)
**File: `backend/routes/chat.js` — AI Chatbot Module**
- A rule-based finite state machine: start → ask_text → ask_finish → ask_font → ask_delivery → done
- Collects customization (text, finish/colour, style) and delivery details step-by-step
- Creates a Custom Request and notifies the seller for approval (Notification Module)
- Unresolved queries (human / refund / complaint) are forwarded to the seller automatically

## How to run the project
```bash
cd backend && npm install && npm start     # API: http://localhost:4000
cd frontend && python3 -m http.server 5173  # App: http://localhost:5173
```
Demo logins — Seller: seller@artisanlane.in / seller123 · Customer: priya@example.com / customer123
(Signup OTPs are shown in a demo box because no SMS/email provider is connected; verification is enforced by the backend.)

## Repository structure
- `frontend/` — landing + Seller/Customer entry, auth popup with OTP, shop, AI chat, tracking, seller dashboard
- `backend/` — Express API: auth (OTP), products, orders, customRequests, chat, notifications
- `database/schema.sql` — users, products, orders, custom_requests, chat, notifications, payments, shipments, otp_verifications
