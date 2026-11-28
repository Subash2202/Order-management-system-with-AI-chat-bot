const router = require('express').Router();
const store = require('../data/store');
const { authRequired, requireRole } = require('../middleware/auth');

router.get('/', (_req, res) => res.json(store.products));
router.get('/:id', (req, res) => {
  const p = store.products.find(x => x.id === +req.params.id);
  p ? res.json(p) : res.status(404).json({ error: 'Product not found' });
});
router.post('/', authRequired, requireRole('seller'), (req, res) => {
  const p = { id: Math.max(...store.products.map(x => x.id)) + 1, sellerId: req.user.id, clicks: 0, orders: 0, revenue: 0, emoji: '🛍️', ...req.body };
  store.products.push(p); res.status(201).json(p);
});
router.put('/:id', authRequired, requireRole('seller'), (req, res) => {
  const p = store.products.find(x => x.id === +req.params.id);
  if (!p) return res.status(404).json({ error: 'Product not found' });
  Object.assign(p, req.body); res.json(p);
});
router.delete('/:id', authRequired, requireRole('seller'), (req, res) => {
  store.products = store.products.filter(x => x.id !== +req.params.id); res.json({ ok: true });
});
module.exports = router;
