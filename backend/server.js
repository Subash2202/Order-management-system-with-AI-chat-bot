// OrderFlow AI — Express API entry point
const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors()); app.use(express.json());
app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'OrderFlow AI', time: new Date().toISOString() }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/custom-requests', require('./routes/customRequests'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/notifications', require('./routes/notifications'));
app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ error: 'Server error' }); });
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`OrderFlow AI API running on http://localhost:${PORT}`));
module.exports = app;
