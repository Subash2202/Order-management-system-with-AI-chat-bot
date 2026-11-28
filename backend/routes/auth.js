const router = require('express').Router();
const store = require('../data/store');
const seed = require('../data/seed');
const { sign, authRequired } = require('../middleware/auth');
const notifications = require('../services/notificationService');

const pub = (u) => ({
  id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role,
  shopName: u.shopName || null, address: u.address,
  emailVerified: !!u.emailVerified, phoneVerified: !!u.phoneVerified,
});

const OTP_TTL_MS = 10 * 60 * 1000; // OTPs expire after 10 minutes
const genOtp = () => String(Math.floor(100000 + Math.random() * 900000)); // 6-digit code

// ---------------------------------------------------------------------------
// POST /api/auth/send-otp  { email, phone }
// Generates separate 6-digit codes for email and mobile, stores them
// in-memory (table `otp_verifications` in database/schema.sql) with a
// 10-minute expiry, and "sends" them via the notification service
// (simulated email / SMS — see services/notificationService.js).
//
// DEMO MODE: the codes are also returned in the response as
// `demoOtp: { email, phone }` so evaluators can complete registration
// without a real mail/SMS provider. REMOVE the demoOtp field in
// production — never return OTP codes in an API response there.
// ---------------------------------------------------------------------------
router.post('/send-otp', (req, res) => {
  const { email, phone } = req.body || {};
  if (!email || !phone) return res.status(400).json({ error: 'email and phone are required to send OTPs' });

  // Replace any previous pending OTP for this email/phone pair.
  store.otps = store.otps.filter(o => !(o.email === email && o.phone === phone));

  const record = {
    id: store.nextId('otp'),
    email, phone,
    emailOtp: genOtp(),
    mobileOtp: genOtp(),
    expiresAt: Date.now() + OTP_TTL_MS,
    verified: false,
    createdAt: new Date().toISOString(),
  };
  store.otps.push(record);

  notifications.sendEmailOtp(email, record.emailOtp);
  notifications.sendSmsOtp(phone, record.mobileOtp);

  res.json({
    ok: true,
    message: 'OTP sent to your email and mobile number',
    expiresInMinutes: 10,
    demoOtp: { email: record.emailOtp, phone: record.mobileOtp }, // DEMO ONLY — remove in production
  });
});

function verifyOtps(email, phone, emailOtp, mobileOtp) {
  const record = store.otps.find(o => o.email === email && (!phone || o.phone === phone));
  if (!record) return { ok: false, error: 'No OTP was sent for this email. Please request a new OTP.' };
  if (Date.now() > record.expiresAt) {
    store.otps = store.otps.filter(o => o !== record);
    return { ok: false, error: 'OTP expired. Please request a new OTP.' };
  }
  if (String(emailOtp || '') !== record.emailOtp || String(mobileOtp || '') !== record.mobileOtp) {
    return { ok: false, error: 'Invalid OTP. Please check both the email OTP and the mobile OTP.' };
  }
  record.verified = true;
  store.otps = store.otps.filter(o => o !== record); // single-use
  return { ok: true };
}

// ---------------------------------------------------------------------------
// POST /api/auth/register
// Customer: { name, email, phone, address, password, role:'customer', emailOtp, mobileOtp }
// Seller:   { name, email, phone, shopName, address, password, role:'seller', emailOtp, mobileOtp }
// Both roles must verify BOTH the email OTP and the mobile OTP (sent via
// /send-otp) before the account is created.
// ---------------------------------------------------------------------------
router.post('/register', (req, res) => {
  const {
    name, email, password, phone = '', role = 'customer', address = '',
    shopName = '', emailOtp, mobileOtp,
  } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: 'name, email, password required' });
  if (!phone) return res.status(400).json({ error: 'phone is required for mobile OTP verification' });
  if (role !== 'customer' && role !== 'seller') return res.status(400).json({ error: 'role must be customer or seller' });
  if (role === 'seller' && !shopName) return res.status(400).json({ error: 'shopName is required for seller accounts' });
  if (!emailOtp || !mobileOtp) return res.status(400).json({ error: 'emailOtp and mobileOtp are required — request an OTP first' });
  if (store.users.find(u => u.email === email)) return res.status(409).json({ error: 'Email already registered' });

  const check = verifyOtps(email, phone, emailOtp, mobileOtp);
  if (!check.ok) return res.status(401).json({ error: check.error });

  const user = {
    id: store.nextId('user'), name, email, phone, role,
    shopName: role === 'seller' ? shopName : null,
    address, passwordHash: seed.hash(password),
    emailVerified: true, phoneVerified: true,
  };
  store.users.push(user);
  res.status(201).json({ token: sign(user), user: pub(user) });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = store.users.find(u => u.email === email);
  if (!user || user.passwordHash !== seed.hash(password || '')) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ token: sign(user), user: pub(user) });
});
router.get('/me', authRequired, (req, res) => {
  const user = store.users.find(u => u.id === req.user.id);
  user ? res.json(pub(user)) : res.status(404).json({ error: 'User not found' });
});
module.exports = router;
