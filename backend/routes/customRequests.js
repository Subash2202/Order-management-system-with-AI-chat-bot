const router = require('express').Router();
const store = require('../data/store');
const notifySvc = require('../services/notificationService');
const { authRequired } = require('../middleware/auth');

router.get('/', (_req, res) => res.json(store.customRequests));
router.get('/:id', (req, res) => {
  const cr = store.customRequests.find(x => x.id === +req.params.id || x.requestNo === req.params.id);
  cr ? res.json(cr) : res.status(404).json({ error: 'Custom request not found' });
});
router.post('/', (req, res) => {
  const product = store.products.find(p => p.id === +(req.body.productId || 1)) || store.products[0];
  const id = store.nextId('custom');
  const cr = { id, requestNo: 'AL-CR-' + id, status: 'pending', received: 'Just now', basePrice: product.price, customizationFee: product.customizationFee, totalQuote: product.price + product.customizationFee, productName: product.name, aiSummary: 'Submitted via AI chat. Awaiting seller review.', ...req.body, productId: product.id };
  store.customRequests.unshift(cr);
  notifySvc.customRequestToSeller(product.sellerId, cr);
  res.status(201).json(cr);
});
function act(action) {
  return (req, res) => {
    const cr = store.customRequests.find(x => x.id === +req.params.id || x.requestNo === req.params.id);
    if (!cr) return res.status(404).json({ error: 'Custom request not found' });
    if (action === 'approve') {
      cr.status = 'approved';
      // Create / update the linked order and send payment link (simulated)
      let order = store.orders.find(o => o.id === cr.orderId);
      if (!order) { const oid = store.nextId('order'); order = { id: oid, orderNo: 'AL-' + oid, customerId: cr.customerId || 2, sellerId: 1, productId: cr.productId, quantity: 1, totalAmount: cr.totalQuote, status: 'custom_approved', isCustom: true, createdAt: new Date().toISOString(), timeline: [] }; store.orders.push(order); cr.orderId = oid; }
      else order.status = 'custom_approved';
      cr.paymentLink = `https://pay.orderflow.ai/${cr.requestNo}?amount=${cr.totalQuote}`;
      notifySvc.approvalToCustomer(cr.customerId || 2, cr, true);
    } else if (action === 'reject') { cr.status = 'rejected'; notifySvc.approvalToCustomer(cr.customerId || 2, cr, false); }
    else { cr.status = 'revision_requested'; notifySvc.notify({ userId: cr.customerId || 2, type: 'revision', channel: 'whatsapp', title: 'Revision Requested', message: `Seller requested a revision on ${cr.requestNo}: ${req.body.note || 'please update details'}` }); }
    res.json(cr);
  };
}
router.post('/:id/approve', authRequired, act('approve'));
router.post('/:id/reject', authRequired, act('reject'));
router.post('/:id/revision', authRequired, act('revision'));
module.exports = router;
