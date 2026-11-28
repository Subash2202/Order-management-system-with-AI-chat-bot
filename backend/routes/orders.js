const router = require('express').Router();
const store = require('../data/store');
const notifySvc = require('../services/notificationService');
const { authRequired } = require('../middleware/auth');
const STATUSES = ['placed','confirmed','custom_approved','paid','packed','shipped','in_transit','out_for_delivery','delivered','rejected'];
const enrich = (o) => ({ ...o, product: store.products.find(p => p.id === o.productId), customer: (store.users.find(u => u.id === o.customerId) || {}).name });

router.get('/', (req, res) => {
  let list = store.orders;
  if (req.query.customerId) list = list.filter(o => o.customerId === +req.query.customerId);
  if (req.query.sellerId) list = list.filter(o => o.sellerId === +req.query.sellerId);
  res.json(list.map(enrich));
});
router.get('/stats/seller', (_req, res) => res.json(store.stats));
router.get('/:id', (req, res) => {
  const o = store.orders.find(x => x.id === +req.params.id || x.orderNo === req.params.id);
  o ? res.json(enrich(o)) : res.status(404).json({ error: 'Order not found' });
});
router.post('/', (req, res) => {
  const { customerId = 2, productId, quantity = 1, isCustom = false } = req.body || {};
  const product = store.products.find(p => p.id === +productId);
  if (!product) return res.status(400).json({ error: 'productId invalid' });
  const id = store.nextId('order');
  const order = { id, orderNo: 'AL-' + id, customerId, sellerId: product.sellerId, productId: product.id, quantity, totalAmount: product.price * quantity + (isCustom ? product.customizationFee : 0), status: 'placed', isCustom, createdAt: new Date().toISOString(), timeline: [{ status: 'placed', label: 'Order Placed & Confirmed', at: new Date().toLocaleString(), done: true }] };
  store.orders.push(order);
  notifySvc.newOrderToSeller(order.sellerId, order); notifySvc.orderConfirmationToCustomer(customerId, order);
  res.status(201).json(enrich(order));
});
router.patch('/:id/status', authRequired, (req, res) => {
  const o = store.orders.find(x => x.id === +req.params.id || x.orderNo === req.params.id);
  if (!o) return res.status(404).json({ error: 'Order not found' });
  if (!STATUSES.includes(req.body.status)) return res.status(400).json({ error: 'Invalid status', allowed: STATUSES });
  o.status = req.body.status;
  notifySvc.statusUpdateToCustomer(o.customerId, o);
  res.json(enrich(o));
});
module.exports = router;
