// In-memory store mirroring database/schema.sql tables. Swap for mysql2/pg later.
const seed = require('./seed');
const store = {
  users: [...seed.users], products: [...seed.products], orders: [...seed.orders],
  customRequests: [...seed.customRequests], notifications: [...seed.notifications],
  chatSessions: [], chatMessages: [], otps: [], stats: seed.stats, pendingCount: seed.pendingCount,
  seq: { user: 100, order: 7320, custom: 584, notification: 100, session: 1, message: 1, otp: 1 },
};
store.nextId = (k) => store.seq[k]++;
module.exports = store;
