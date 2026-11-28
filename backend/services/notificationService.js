// Notification Module — creates in-app records and logs simulated email/WhatsApp sends.
const store = require('../data/store');
function notify({ userId, type, title, message, channel = 'in_app' }) {
  const n = { id: store.nextId('notification'), userId, type, channel, title, message, isRead: false, createdAt: new Date().toISOString() };
  store.notifications.unshift(n);
  if (channel === 'email') console.log(`[EMAIL → user ${userId}] ${title}: ${message}`);
  if (channel === 'whatsapp') console.log(`[WHATSAPP → user ${userId}] ${title}: ${message}`);
  console.log(`[NOTIFY] ${type} → user ${userId}: ${title}`);
  return n;
}
// Simulated OTP delivery — no real mail/SMS provider is wired up in this demo.
// In production, send via an email service (e.g. SES/SendGrid) and an SMS
// gateway (e.g. Twilio/MSG91) here, and never log the codes.
function sendEmailOtp(email, code) {
  console.log(`[EMAIL OTP → ${email}] Your OrderFlow AI verification code is ${code}. It expires in 10 minutes.`);
  return { channel: 'email', to: email, delivered: 'simulated' };
}
function sendSmsOtp(phone, code) {
  console.log(`[SMS OTP → ${phone}] Your OrderFlow AI verification code is ${code}. It expires in 10 minutes.`);
  return { channel: 'sms', to: phone, delivered: 'simulated' };
}
module.exports = {
  notify,
  sendEmailOtp,
  sendSmsOtp,
  newOrderToSeller: (sellerId, order) => notify({ userId: sellerId, type: 'new_order', title: 'New Order', message: `New order ${order.orderNo} for ₹${order.totalAmount}` }),
  customRequestToSeller: (sellerId, cr) => notify({ userId: sellerId, type: 'custom_request', title: 'New Custom Request', message: `${cr.requestNo} submitted for review` }),
  orderConfirmationToCustomer: (customerId, order) => { notify({ userId: customerId, type: 'order_confirmation', channel: 'email', title: 'Order Confirmed', message: `Your order ${order.orderNo} is confirmed.` }); notify({ userId: customerId, type: 'order_confirmation', channel: 'whatsapp', title: 'Order Confirmed', message: `Order ${order.orderNo} confirmed. Track in OrderFlow AI.` }); },
  approvalToCustomer: (customerId, cr, approved) => notify({ userId: customerId, type: approved ? 'approval' : 'rejection', channel: 'whatsapp', title: approved ? 'Custom Design Approved' : 'Custom Request Update', message: approved ? `Your custom request ${cr.requestNo} is approved. Total ₹${cr.totalQuote}. Pay to start production.` : `Your custom request ${cr.requestNo} was ${cr.status}.` }),
  statusUpdateToCustomer: (customerId, order) => notify({ userId: customerId, type: 'status_update', channel: 'whatsapp', title: 'Order Status Update', message: `Order ${order.orderNo} is now ${order.status}.` }),
};
