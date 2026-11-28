// SPA controller — views: home, shop, product+chat, track, login, dashboard, approvals, notifications
let currentProduct = null;
function show(id){ document.querySelectorAll('main > section').forEach(s=>s.classList.add('hidden')); document.getElementById(id).classList.remove('hidden'); window.scrollTo(0,0); }
const inr = n => '₹' + Number(n).toLocaleString('en-IN');

async function renderProducts(){
  const products = await Api.products();
  document.getElementById('product-grid').innerHTML = products.map(p=>`
    <article class="card product"><div class="emoji">${p.emoji||'🛍️'}</div><h3>${p.name}</h3><p class="muted">${p.description||''}</p>
    <p class="price">${inr(p.price)}</p><span class="tag ${p.type==='customizable'?'':'blue'}">${p.type==='customizable'?'Customizable':'Ready-to-Sell'}</span>
    <p><button onclick="openProduct(${p.id})">View & Order with AI Chat</button></p></article>`).join('');
  window._products = products;
}
async function openProduct(id){
  const p = (window._products||Api.demo.products).find(x=>x.id===id) || Api.demo.products[0];
  currentProduct = p;
  document.getElementById('product-detail').innerHTML = `
    <div class="emoji" style="font-size:56px">${p.emoji||'🛍️'}</div><h2>${p.name}</h2><p class="muted">${p.description||''}</p>
    <p class="price">${inr(p.price)}</p><p class="muted">Artisan Lane • Verified Seller • Powered by OrderFlow AI</p>
    <div class="card">👋 Tap below to chat with our AI order assistant. It will guide your purchase, collect custom details, and confirm your order in under 2 minutes.</div>`;
  show('view-product'); Chatbot.init(p);
}
async function renderTracking(){
  const o = await Api.order();
  const prod = o.product || {name:'Handcrafted Bamboo Desk Organizer', emoji:'🎋'};
  document.getElementById('track-box').innerHTML = `
    <h3>Artisan Lane</h3><p class="muted">Order #${o.orderNo} &nbsp; <span class="tag blue">Shipped & In Transit</span></p>
    <h4>Order Tracking Timeline</h4><ul class="tl">${(o.timeline||[]).map(t=>`<li class="${t.done?'done':''} ${t.current?'current':''}"><b>${t.label}</b><br><small>${t.at||''}</small></li>`).join('')}</ul>
    <p class="muted">Courier: ${o.shipment.courier} | Tracking ID: ${o.shipment.trackingId}</p><button class="ghost">Track Shipment</button>
    <div class="card"><b>💬 WhatsApp Update • Today 08:15 AM</b><p>“Your order #${o.orderNo} has arrived at the ${o.shipment.hub} and is on its way. Track live: swft.ship/7319”</p></div>
    <div class="card"><b>Nov 21 • Payment Verified</b><p>₹1,699 received. Your customized item has entered production.</p></div>
    <div class="card"><b>Nov 20 • Design Approved</b><p>Seller approved custom text: “Focus & Flow — Priya”.</p></div>
    <h4>Order Summary</h4><p>${prod.emoji||''} ${prod.name}<br>Qty: 1 &nbsp; Total: <b>${inr(o.totalAmount)}</b></p>
    <p class="muted">Need help? <a href="#" onclick="show('view-product');return false">Chat with Seller Assistant</a></p>`;
}
async function renderDashboard(){
  const s = await Api.stats(); const products = await Api.products();
  document.getElementById('dash-kpis').innerHTML = [
    ['Total Revenue', inr(s.totalRevenue), s.revenueGrowth||''],['Total Orders', s.totalOrders, `${s.readyOrders||''} Ready-to-Sell, ${s.customOrders||''} Custom`],
    ['AI Chat Conversion', (s.aiConversion||0)+'%', `From ${s.chatClicks||''} product-link clicks`],['Pending Approvals', (s.pendingApprovals||0)+' Requests', `Average response: ${s.avgResponse||''}`]
  ].map(([t,v,sub])=>`<div class="card"><p class="muted">${t}</p><h2>${v}</h2><p class="muted">${sub}</p></div>`).join('');
  document.getElementById('dash-products').innerHTML = products.map(p=>`<tr><td>${p.name}</td><td><span class="tag">${p.type}</span></td><td>${p.clicks||0}</td><td>${p.orders||0}</td><td>${inr(p.revenue||0)}</td><td><button class="ghost" onclick="navigator.clipboard&&navigator.clipboard.writeText(location.href.split('#')[0]+'#product-'+${p.id});alert('Product link copied (demo)')">Copy Link</button></td></tr>`).join('');
}
async function renderApprovals(){
  const list = await Api.customRequests();
  const first = list[0];
  document.getElementById('approvals-list').innerHTML = list.map(cr=>`<tr><td>${cr.requestNo}</td><td>${cr.customerName}</td><td>${cr.productName}</td><td>${cr.received||''}</td><td><span class="badge">${cr.status}</span></td></tr>`).join('') || '<tr><td>No requests</td></tr>';
  if (first) document.getElementById('approval-detail').innerHTML = `
    <h3>Review Custom Request #${first.requestNo}</h3><p>Customer: ${first.customerName} (${first.phone||''})</p>
    <p><b>Customization Details</b></p><p>Text: “${first.customizationText}”<br>Finish/Color: ${first.color}<br>Style: ${first.fontStyle}</p>
    <p class="muted">AI Summary: ${first.aiSummary||''}</p>
    <p>Base Price ${inr(first.basePrice)}<br>Customization Fee ${inr(first.customizationFee)}<br><b>Total Quote ${inr(first.totalQuote)}</b></p>
    <div class="flex"><button onclick="approveReq(${first.id},this)">Approve & Send Payment Link</button><button class="warn" onclick="actReq('revision',${first.id})">Request Revision</button><button class="danger" onclick="actReq('reject',${first.id})">Reject</button></div><p id="approve-msg"></p>`;
}
async function approveReq(id, btn){ const r = await Api.approve(id); document.getElementById('approve-msg').textContent = r ? `Approved ✓ Payment link sent: ${r.paymentLink||'pay link created'} — customer notified on WhatsApp.` : 'Approved in demo mode ✓ Payment link sent & customer notified (connect backend for live data).'; renderApprovals(); }
async function actReq(action, id){ const r = action==='reject' ? await Api.reject(id) : await Api.revision(id); alert(r ? `Request ${action} done — customer notified.` : `Done in demo mode — customer notified.`); renderApprovals(); }
async function renderNotifications(){
  const list = await Api.notifications();
  document.getElementById('notif-list').innerHTML = list.map(n=>`<div class="card"><b>${n.title}</b><p>${n.message}</p><small class="muted">${n.channel||'in_app'}</small></div>`).join('');
}
// ---------------------------------------------------------------------------
// AUTH — home page opens with "I am a Seller" / "I am a Customer" buttons.
// Either button opens this modal with the role pre-selected and Login /
// Create Account tabs. Login = email + password only. Create Account =
// role-specific fields + password, and BOTH an email OTP and a mobile OTP
// must be verified before the account is created.
// ---------------------------------------------------------------------------
let authRole = 'customer';       // 'customer' | 'seller' — set by the entry buttons
let authTab = 'login';           // 'login' | 'register'
let pendingReg = null;           // form data held between Send OTP and Verify
let localOtp = null;             // standalone fallback codes (backend offline)

function openAuth(role, tab = 'login'){
  authRole = role === 'seller' ? 'seller' : 'customer';
  document.getElementById('auth-modal').classList.remove('hidden');
  switchAuthTab(tab);
}
function closeAuth(){ document.getElementById('auth-modal').classList.add('hidden'); }
function switchAuthTab(tab){
  authTab = tab;
  const isSeller = authRole === 'seller';
  document.getElementById('tab-login').classList.toggle('active', tab === 'login');
  document.getElementById('tab-register').classList.toggle('active', tab === 'register');
  document.getElementById('auth-login-form').classList.toggle('hidden', tab !== 'login');
  document.getElementById('auth-register-form').classList.toggle('hidden', tab !== 'register');
  document.getElementById('auth-title').textContent = (isSeller ? 'Seller' : 'Customer') + (tab === 'login' ? ' Login' : ' — Create Account');
  document.getElementById('auth-subtitle').textContent = isSeller
    ? (tab === 'login' ? 'Manage your shop, orders & approvals' : 'Open your shop on OrderFlow AI')
    : (tab === 'login' ? 'Shop, order & track your deliveries' : 'Create your account to order & track deliveries');
  document.getElementById('reg-shop-field').classList.toggle('hidden', !isSeller);
  document.getElementById('reg-shop').required = isSeller;
  document.getElementById('login-demo-hint').textContent = isSeller
    ? 'Demo: seller@artisanlane.in / seller123' : 'Demo: priya@example.com / customer123';
  document.getElementById('login-email').value = isSeller ? 'seller@artisanlane.in' : 'priya@example.com';
  document.getElementById('login-pass').value = isSeller ? 'seller123' : 'customer123';
  document.getElementById('auth-msg').textContent = '';
}
function authDone(user){
  closeAuth();
  if (authRole === 'seller' || (user && user.role === 'seller')) { show('view-dashboard'); renderDashboard(); }
  else { show('view-shop'); renderProducts(); }
}
async function doLogin(e){ e.preventDefault(); const email=document.getElementById('login-email').value.trim(), pw=document.getElementById('login-pass').value;
  const res = await Api.login(email,pw);
  if (res && res.token) { localStorage.setItem('of_token',res.token); alert('Welcome back, '+res.user.name); authDone(res.user); return; }
  if ((email==='seller@artisanlane.in'&&pw==='seller123')||(email==='priya@example.com'&&pw==='customer123')) { alert('Logged in (demo/offline mode)'); authDone({ role: email.includes('seller')?'seller':'customer' }); return; }
  alert('Invalid credentials. Demo logins: seller@artisanlane.in / seller123 or priya@example.com / customer123');
}
function collectRegForm(){
  return {
    name: document.getElementById('reg-name').value.trim(),
    email: document.getElementById('reg-email').value.trim(),
    phone: document.getElementById('reg-phone').value.trim(),
    shopName: authRole === 'seller' ? document.getElementById('reg-shop').value.trim() : '',
    address: document.getElementById('reg-address').value.trim(),
    password: document.getElementById('reg-pass').value,
    role: authRole,
  };
}
function showDemoOtp(emailOtp, mobileOtp, source){
  const box = document.getElementById('demo-otp-box');
  box.classList.remove('hidden');
  box.innerHTML = `🔐 <b>Demo OTPs</b> (${source === 'local' ? 'generated locally — backend offline' : 'demo mode from server'}):<br>Email OTP: <b>${emailOtp}</b> &nbsp;•&nbsp; Mobile OTP: <b>${mobileOtp}</b><br><small>In production these are only sent by email/SMS and never shown on screen.</small>`;
}
// Step 1 of Create Account: validate the form, request both OTPs.
async function sendRegisterOtp(){
  const form = document.getElementById('auth-register-form');
  if (!form.reportValidity()) return;
  const data = collectRegForm();
  if (authRole === 'seller' && !data.shopName) { alert('Please enter your shop name.'); return; }
  pendingReg = data; localOtp = null;
  const msg = document.getElementById('auth-msg');
  msg.textContent = 'Sending OTPs…';
  const res = await Api.sendOtp(data.email, data.phone);
  if (res && res.ok && res.data && res.data.demoOtp) {
    showDemoOtp(res.data.demoOtp.email, res.data.demoOtp.phone, 'server');
    msg.textContent = 'OTPs sent to your email and mobile. Enter both codes below.';
  } else if (res && !res.ok) {
    msg.textContent = (res.data && res.data.error) || 'Could not send OTP. Please check your email and mobile number.';
    return;
  } else {
    // Standalone fallback — backend unreachable: generate demo OTPs locally
    // and verify locally, so index.html still works on its own.
    localOtp = { email: String(Math.floor(100000 + Math.random() * 900000)), phone: String(Math.floor(100000 + Math.random() * 900000)) };
    showDemoOtp(localOtp.email, localOtp.phone, 'local');
    msg.textContent = 'Backend offline — demo OTPs generated locally. Enter both codes below.';
  }
  document.getElementById('otp-section').classList.remove('hidden');
  document.getElementById('send-otp-btn').textContent = 'Resend OTP';
  document.getElementById('reg-otp-email').focus();
}
// Step 2 of Create Account: verify both OTPs, then create the account.
async function verifyAndRegister(){
  if (!pendingReg) { alert('Please tap “Send OTP” first.'); return; }
  const emailOtp = document.getElementById('reg-otp-email').value.trim();
  const mobileOtp = document.getElementById('reg-otp-mobile').value.trim();
  const msg = document.getElementById('auth-msg');
  if (emailOtp.length !== 6 || mobileOtp.length !== 6) { msg.textContent = 'Please enter both 6-digit OTPs.'; return; }
  if (localOtp) { // standalone local verification
    if (emailOtp !== localOtp.email || mobileOtp !== localOtp.phone) { msg.textContent = 'Invalid OTP. Please check both codes and try again.'; return; }
    alert('Account created in demo mode (email & mobile verified locally). Welcome, ' + pendingReg.name + '!');
    authDone({ role: pendingReg.role }); return;
  }
  const res = await Api.register({ ...pendingReg, emailOtp, mobileOtp });
  if (res && res.ok && res.data && res.data.token) {
    localStorage.setItem('of_token', res.data.token);
    alert('Account created — email & mobile verified. Welcome, ' + res.data.user.name + '!');
    authDone(res.data.user);
  } else if (res && !res.ok) {
    msg.textContent = (res.data && res.data.error) || 'Registration failed. Please request a fresh OTP.';
  } else {
    msg.textContent = 'Backend unreachable — please try again.';
  }
}
function sendChat(){ const i=document.getElementById('chat-input'); Chatbot.send(i.value); i.value=''; }
document.addEventListener('DOMContentLoaded', ()=>{ renderProducts(); });
