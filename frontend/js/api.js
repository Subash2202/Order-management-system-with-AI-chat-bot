// API layer — calls backend, falls back to embedded original demo data if API is unreachable.
const API_BASE = 'http://localhost:4000/api';
const DEMO = {
  products: [
    { id:1, name:'Handcrafted Bamboo Desk Organizer', description:'Customizable with engraved text & finish', price:1499, type:'customizable', customizationFee:200, shades:['Natural Bamboo','Walnut Finish','Ebony Stain'], fonts:['Classic Serif','Modern Sans'], clicks:286, orders:39, revenue:66261, emoji:'🎋' },
    { id:2, name:'Embroidered Canvas Sling Bag', description:'Ready-to-ship everyday sling bag', price:1099, type:'ready_to_sell', customizationFee:0, clicks:174, orders:51, revenue:56049, emoji:'🎒' },
    { id:3, name:'Hand-Painted Terracotta Planter', description:'Personalized planter with hand-painted motif', price:749, type:'customizable', customizationFee:100, clicks:132, orders:27, revenue:22923, emoji:'🪴' },
  ],
  stats: { totalRevenue:196750, totalOrders:164, aiConversion:22.8, pendingApprovals:5, revenueGrowth:'+12.6% vs last month', readyOrders:121, customOrders:43, chatClicks:640, avgResponse:'18 mins' },
  order: { orderNo:'AL-7319', totalAmount:1699, status:'in_transit', product:{name:'Handcrafted Bamboo Desk Organizer', emoji:'🎋'}, shipment:{courier:'SwiftShip Logistics', trackingId:'SWF629417', hub:'Kochi sorting centre', estimatedDelivery:'Nov 26'},
    timeline:[{label:'Order Placed & Confirmed',at:'Nov 20, 11:05 AM',done:true},{label:'Custom Design Approved & Paid',at:'Nov 21, 09:40 AM (₹1,699 via UPI)',done:true},{label:'Item Packed & Dispatched',at:'Nov 22, 03:20 PM',done:true},{label:'In Transit — Arriving Soon',at:'Nov 24, 08:15 AM',current:true},{label:'Delivered',at:'Estimated Nov 26'}] },
  customRequests: [{ id:582, requestNo:'AL-CR-582', customerName:'Priya Nair', phone:'+91 98200 12345', productName:'Handcrafted Bamboo Desk Organizer', customizationText:'Focus & Flow — Priya', color:'Walnut Finish', fontStyle:'Classic Serif', status:'pending', basePrice:1499, customizationFee:200, totalQuote:1699, received:'12 mins ago', aiSummary:'Engraving in classic serif requested. Delivery address validated: Kochi 682011.' }],
  notifications: [{title:'WhatsApp Update • Today 08:15 AM', message:'Your order #AL-7319 has reached the Kochi sorting centre and is on its way. Track live: swft.ship/7319', channel:'whatsapp'},{title:'Payment Verified', message:'₹1,699 received. Your customized desk organizer has entered production.', channel:'in_app'},{title:'Design Approved', message:'Seller approved custom text: "Focus & Flow — Priya".', channel:'in_app'}],
};
async function apiFetch(path, opts = {}) {
  try {
    const token = localStorage.getItem('of_token');
    const r = await fetch(API_BASE + path, { ...opts, headers: { 'Content-Type':'application/json', ...(token?{Authorization:'Bearer '+token}:{}), ...(opts.headers||{}) } });
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } catch (e) { console.warn('[API fallback]', path, e.message); return null; }
}
// Like apiFetch, but preserves HTTP status/error bodies (needed for the OTP
// flow: a wrong OTP is a real 401 answer, not "backend offline"). Returns
// { status, data } for any HTTP response, or null only when the request
// itself failed (backend unreachable) — callers use null for local fallback.
async function apiPost(path, body) {
  try {
    const r = await fetch(API_BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
    let data = null; try { data = await r.json(); } catch (e) { /* empty body */ }
    return { status: r.status, ok: r.ok, data };
  } catch (e) { console.warn('[API offline]', path, e.message); return null; }
}
const Api = {
  demo: DEMO,
  products: async () => (await apiFetch('/products')) || DEMO.products,
  stats: async () => (await apiFetch('/orders/stats/seller')) || DEMO.stats,
  order: async (id='AL-7319') => (await apiFetch('/orders/'+id)) || DEMO.order,
  customRequests: async () => (await apiFetch('/custom-requests')) || DEMO.customRequests,
  notifications: async (userId) => (await apiFetch('/notifications'+(userId?('?userId='+userId):''))) || DEMO.notifications,
  login: (email,password) => apiFetch('/auth/login',{method:'POST',body:JSON.stringify({email,password})}),
  // OTP auth flow — both return { status, ok, data } or null when offline.
  sendOtp: (email,phone) => apiPost('/auth/send-otp',{email,phone}),
  register: (data) => apiPost('/auth/register',data),
  chat: (body) => apiFetch('/chat/message',{method:'POST',body:JSON.stringify(body)}),
  approve: (id) => apiFetch(`/custom-requests/${id}/approve`,{method:'POST',body:'{}'}),
  reject: (id) => apiFetch(`/custom-requests/${id}/reject`,{method:'POST',body:'{}'}),
  revision: (id) => apiFetch(`/custom-requests/${id}/revision`,{method:'POST',body:JSON.stringify({note:'Please revise the design details.'})}),
};
