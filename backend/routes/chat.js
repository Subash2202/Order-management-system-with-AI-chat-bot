// AI Chatbot Module — rule-based FSM (swap internals for an LLM later).
// Flow: start -> ask_text -> ask_finish -> ask_font -> ask_delivery -> done
const router = require('express').Router();
const store = require('../data/store');
const notifySvc = require('../services/notificationService');

function getSession(id, productId) {
  let s = store.chatSessions.find(x => x.id === id);
  if (!s) { s = { id: store.nextId('session'), productId: productId || 1, customerId: 2, state: 'start', context: {}, status: 'active' }; store.chatSessions.push(s); }
  return s;
}
const product = (s) => store.products.find(p => p.id === +s.productId) || store.products[0];

function botReply(session, text) {
  const t = (text || '').trim(); const p = product(session); const c = session.context;
  if (/human|seller|agent|call me|complaint|refund/i.test(t)) {
    session.status = 'forwarded_to_seller';
    notifySvc.notify({ userId: p.sellerId, type: 'chat_forwarded', title: 'Chat Forwarded to Seller', message: `Unresolved query in session #${session.id}: "${t}"` });
    return { reply: 'I have forwarded your query to the seller. They usually respond within ~18 mins.', forwarded: true };
  }
  switch (session.state) {
    case 'start': {
      if (/custom/i.test(t)) { session.state = 'ask_text'; return { reply: `Lovely! I'll collect your customization details for the seller's approval. What text or design would you like on your ${p.name}? (Max 40 characters)` }; }
      if (/order standard|buy|order/i.test(t)) { session.state = 'done'; return { reply: `Great — you can order the standard ${p.name} for ₹${p.price}. I've created your order draft; the seller will confirm shortly.`, action: 'create_standard_order' }; }
      return { reply: `Hi there! I'm your order assistant for Artisan Lane. I can help you order this ${p.name}. Would you like it as shown, or customized just for you?`, options: ['Customize with my name/text', `Order standard (₹${p.price})`] };
    }
    case 'ask_text': c.customizationText = t; session.state = 'ask_finish';
      return { reply: `Got it: '${t}'. Next, please choose a finish / colour:`, options: p.shades || ['Natural Bamboo'] };
    case 'ask_finish': c.color = t; session.state = 'ask_font';
      return { reply: `${t} — nice choice. Would you like a reference image / sketch for placement, or one of our standard styles?`, options: p.fonts || ['Classic Serif'] };
    case 'ask_font': c.fontStyle = /upload|reference/i.test(t) ? 'Reference image provided' : t; session.state = 'ask_delivery';
      return { reply: `Thank you! Finally, please share your full name, phone number, and delivery address with PIN code so the seller can confirm pricing.` };
    case 'ask_delivery': {
      c.deliveryRaw = t; session.state = 'done';
      const phoneMatch = t.match(/\d{10}/); c.phone = phoneMatch ? phoneMatch[0] : '';
      const id = store.nextId('custom');
      const cr = { id, requestNo: 'AL-CR-' + id, customerId: 2, customerName: 'Priya Nair', phone: c.phone, productId: p.id, productName: p.name, customizationText: c.customizationText, color: c.color, fontStyle: c.fontStyle, deliveryAddress: t, status: 'pending', basePrice: p.price, customizationFee: p.customizationFee, totalQuote: p.price + p.customizationFee, received: 'Just now', aiSummary: 'Collected by AI chatbot. Awaiting seller approval.' };
      store.customRequests.unshift(cr); session.context.customRequest = cr;
      notifySvc.customRequestToSeller(p.sellerId, cr);
      return { reply: `All done! Your custom request ${cr.requestNo} has been sent to the seller for approval. Total quote: ₹${cr.totalQuote} (₹${p.price} + ₹${p.customizationFee} customization). You'll get a WhatsApp update once it's approved.`, customRequest: cr };
    }
    default: return { reply: `Thanks! Type "customize" to start a custom order, or ask me anything about ${p.name}.` };
  }
}
router.post('/message', (req, res) => {
  const { sessionId, productId, message } = req.body || {};
  const session = getSession(sessionId, productId);
  store.chatMessages.push({ id: store.nextId('message'), sessionId: session.id, sender: 'customer', message });
  const out = botReply(session, message);
  store.chatMessages.push({ id: store.nextId('message'), sessionId: session.id, sender: 'bot', message: out.reply });
  res.json({ sessionId: session.id, state: session.state, ...out });
});
router.get('/session/:id/messages', (req, res) => res.json(store.chatMessages.filter(m => m.sessionId === +req.params.id)));
module.exports = router;
