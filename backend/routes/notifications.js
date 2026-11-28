const router = require('express').Router();
const store = require('../data/store');
router.get('/', (req, res) => {
  let list = store.notifications;
  if (req.query.userId) list = list.filter(n => n.userId === +req.query.userId);
  res.json(list);
});
router.patch('/:id/read', (req, res) => {
  const n = store.notifications.find(x => x.id === +req.params.id);
  if (n) n.isRead = true;
  res.json(n || { ok: false });
});
module.exports = router;
