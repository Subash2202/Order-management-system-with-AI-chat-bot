// Dependency-light token auth: HMAC-signed base64 token (jsonwebtoken-compatible shape).
// If jsonwebtoken is installed it is used; otherwise the built-in fallback runs.
const crypto = require('crypto');
const SECRET = process.env.JWT_SECRET || 'orderflow-dev-secret';
let jwt = null; try { jwt = require('jsonwebtoken'); } catch (_) {}

function sign(user) {
  if (jwt) return jwt.sign({ id: user.id, email: user.email, role: user.role }, SECRET, { expiresIn: '7d' });
  const payload = Buffer.from(JSON.stringify({ id: user.id, email: user.email, role: user.role, exp: Date.now() + 7*864e5 })).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}
function verify(token) {
  if (jwt) { try { return jwt.verify(token, SECRET); } catch (_) { /* fall through */ } }
  const [payload, sig] = String(token || '').split('.');
  if (!payload || !sig) throw new Error('bad token');
  const expect = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  if (sig !== expect) throw new Error('bad signature');
  const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
  if (data.exp < Date.now()) throw new Error('expired');
  return data;
}
function authRequired(req, res, next) {
  try { req.user = verify((req.headers.authorization || '').replace('Bearer ', '')); next(); }
  catch (e) { res.status(401).json({ error: 'Unauthorized: ' + e.message }); }
}
function requireRole(role) {
  return (req, res, next) => req.user && req.user.role === role ? next() : res.status(403).json({ error: 'Forbidden: requires ' + role });
}
module.exports = { sign, verify, authRequired, requireRole };
