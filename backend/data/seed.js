// Original invented seed data (mirrors database/schema.sql). No real people or businesses.
const crypto = require('crypto');
const hash = (p) => crypto.createHash('sha256').update('orderflow:' + p).digest('hex');

module.exports = {
  hash,
  users: [
    { id: 1, name: 'Artisan Lane', email: 'seller@artisanlane.in', phone: '+91 91000 11111', passwordHash: hash('seller123'), role: 'seller', shopName: 'Artisan Lane', address: 'Kochi, Kerala', emailVerified: true, phoneVerified: true },
    { id: 2, name: 'Priya Nair', email: 'priya@example.com', phone: '9820012345', passwordHash: hash('customer123'), role: 'customer', shopName: null, address: '14 Rose Villa, MG Road, Kochi - 682011', emailVerified: true, phoneVerified: true },
  ],
  products: [
    { id: 1, sellerId: 1, name: 'Handcrafted Bamboo Desk Organizer', description: 'Customizable with engraved text & finish', price: 1499, type: 'customizable', customizationFee: 200, shades: ['Natural Bamboo', 'Walnut Finish', 'Ebony Stain'], fonts: ['Classic Serif', 'Modern Sans', 'Handwritten Script'], clicks: 286, orders: 39, revenue: 66261, emoji: '🎋' },
    { id: 2, sellerId: 1, name: 'Embroidered Canvas Sling Bag', description: 'Ready-to-ship everyday sling bag', price: 1099, type: 'ready_to_sell', customizationFee: 0, clicks: 174, orders: 51, revenue: 56049, emoji: '🎒' },
    { id: 3, sellerId: 1, name: 'Hand-Painted Terracotta Planter', description: 'Personalized planter with hand-painted motif', price: 749, type: 'customizable', customizationFee: 100, clicks: 132, orders: 27, revenue: 22923, emoji: '🪴' },
  ],
  orders: [
    { id: 7319, orderNo: 'AL-7319', customerId: 2, sellerId: 1, productId: 1, quantity: 1, totalAmount: 1699, status: 'in_transit', isCustom: true, createdAt: '2026-11-20T11:05:00',
      timeline: [
        { status: 'placed', label: 'Order Placed & Confirmed', at: 'Nov 20, 11:05 AM', done: true },
        { status: 'custom_approved', label: 'Custom Design Approved & Paid', at: 'Nov 21, 09:40 AM (₹1,699 via UPI)', done: true },
        { status: 'packed', label: 'Item Packed & Dispatched', at: 'Nov 22, 03:20 PM', done: true },
        { status: 'in_transit', label: 'In Transit — Arriving Soon', at: 'Nov 24, 08:15 AM', done: false, current: true },
        { status: 'delivered', label: 'Delivered', at: 'Estimated Nov 26', done: false },
      ],
      shipment: { courier: 'SwiftShip Logistics', trackingId: 'SWF629417', hub: 'Kochi sorting centre', estimatedDelivery: 'Nov 26' },
      payment: { amount: 1699, method: 'UPI', status: 'paid', at: 'Nov 21' } },
  ],
  customRequests: [
    { id: 582, requestNo: 'AL-CR-582', orderId: 7319, customerId: 2, customerName: 'Priya Nair', phone: '+91 98200 12345', productId: 1, productName: 'Handcrafted Bamboo Desk Organizer', customizationText: 'Focus & Flow — Priya', color: 'Walnut Finish', fontStyle: 'Classic Serif', status: 'pending', basePrice: 1499, customizationFee: 200, totalQuote: 1699, received: '12 mins ago', aiSummary: 'Engraving in classic serif requested. Delivery address validated: Kochi 682011.' },
    { id: 583, requestNo: 'AL-CR-583', customerId: 2, customerName: 'Priya Nair', productId: 3, productName: 'Hand-Painted Terracotta Planter', customizationText: 'Small leaf motif', color: 'Terracotta Red', fontStyle: 'Hand-painted', status: 'pending', basePrice: 749, customizationFee: 100, totalQuote: 849, received: '38 mins ago', aiSummary: 'Motif request collected by AI chat. Awaiting review.' },
  ],
  pendingCount: 5,
  stats: { totalRevenue: 196750, revenueGrowth: '+12.6% vs last month', totalOrders: 164, readyOrders: 121, customOrders: 43, aiConversion: 22.8, chatClicks: 640, pendingApprovals: 5, avgResponse: '18 mins' },
  notifications: [
    { id: 1, userId: 1, type: 'custom_request', channel: 'in_app', title: 'New Custom Request', message: 'New custom request submitted by Arjun M.', isRead: false, createdAt: '2026-11-24T09:00:00' },
    { id: 2, userId: 1, type: 'status_update', channel: 'in_app', title: 'Order Shipped', message: 'Order #AL-7290 marked shipped', isRead: false, createdAt: '2026-11-24T08:30:00' },
    { id: 3, userId: 1, type: 'payment', channel: 'in_app', title: 'Payment Received', message: 'Payment received for #AL-7287', isRead: true, createdAt: '2026-11-24T08:00:00' },
    { id: 4, userId: 2, type: 'delivery_update', channel: 'whatsapp', title: 'WhatsApp Update • Today 08:15 AM', message: 'Your order #AL-7319 has reached the Kochi sorting centre and is on its way. Track live: swft.ship/7319', isRead: false, createdAt: '2026-11-24T08:15:00' },
  ],
  chatSessions: [], chatMessages: [],
};
