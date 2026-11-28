// Chatbot UI — mirrors backend FSM locally when API is offline.
const Chatbot = {
  sessionId: null, state: 'start', ctx: {}, product: null,
  init(product) { this.product = product; this.state='start'; this.ctx={}; this.sessionId=null; const b=document.getElementById('chat-messages'); if(b) b.innerHTML=''; this.renderWelcome(); },
  el() { return document.getElementById('chat-messages'); },
  add(text, who='bot', options=[]) {
    const box = this.el(); if (!box) return;
    const d = document.createElement('div'); d.className = 'msg ' + who; d.textContent = text; box.appendChild(d);
    if (options.length) { const row=document.createElement('div'); row.className='chat-options'; options.forEach(o=>{ const b=document.createElement('button'); b.textContent=o; b.onclick=()=>this.send(o); row.appendChild(b); }); box.appendChild(row); }
    box.scrollTop = box.scrollHeight;
  },
  renderWelcome() { this.add(`Hi there! I'm your order assistant for Artisan Lane. I can help you order this ${this.product.name}. Would you like it as shown, or customized just for you?`, 'bot', ['Customize with my name/text', `Order standard (₹${this.product.price})`]); },
  async send(text) {
    if (!text.trim()) return; this.add(text, 'user');
    const res = await Api.chat({ sessionId: this.sessionId, productId: this.product.id, message: text });
    if (res) { this.sessionId = res.sessionId; this.add(res.reply, 'bot', res.options || []); if (res.customRequest) alert('Custom request created: ' + res.customRequest.requestNo); return; }
    this.localReply(text);
  },
  localReply(text) {
    const p = this.product, c = this.ctx;
    if (/human|seller/i.test(text)) return this.add('I have forwarded your query to the seller. They usually respond within ~18 mins.');
    switch (this.state) {
      case 'start':
        if (/custom/i.test(text)) { this.state='ask_text'; return this.add(`Lovely! What text or design would you like on your ${p.name}? (Max 40 characters)`); }
        this.state='done'; return this.add(`Great — standard order for ₹${p.price} noted. The seller will confirm shortly.`);
      case 'ask_text': c.text=text; this.state='ask_finish'; return this.add(`Got it: '${text}'. Next, please choose a finish / colour:`, 'bot', p.shades||['Natural Bamboo']);
      case 'ask_finish': c.color=text; this.state='ask_font'; return this.add('Nice choice. Pick a style, or say you will upload a reference photo.', 'bot', p.fonts||['Classic Serif']);
      case 'ask_font': c.font=text; this.state='ask_delivery'; return this.add('Thank you! Please share your full name, phone number, and delivery address with PIN code.');
      case 'ask_delivery': this.state='done'; return this.add(`All done (demo mode)! Your custom request has been sent to the seller. Total quote: ₹${p.price + (p.customizationFee||0)}. You'll get a WhatsApp update once approved.`);
      default: return this.add('Type "Customize" to start a custom order.');
    }
  }
};
