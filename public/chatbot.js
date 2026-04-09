// ═══════════════════════════════════════════════════════════════
// SIMASFIN EMBEDDABLE CHATBOT — Groq + Llama 3 (FREE)
// ═══════════════════════════════════════════════════════════════
//
// File: public/chatbot.js
//
// Embed di website manapun:
//
//   <script
//     src="https://YOUR-NETLIFY-SITE.netlify.app/chatbot.js"
//     data-company="Nama Dealer"
//     data-color="#10b981"
//     data-greeting="Halo! Ada yang bisa dibantu? 😊"
//   ></script>
//
// ═══════════════════════════════════════════════════════════════

(function() {
  'use strict';

  // ─── CONFIG (from data attributes) ───
  const script = document.currentScript || document.querySelector('script[src*="chatbot.js"]');
  const HOST = script?.src ? new URL(script.src).origin : '';

  const CFG = {
    apiUrl: HOST + '/.netlify/functions/chat',
    webhookUrl: HOST + '/.netlify/functions/save-lead',
    color: script?.dataset?.color || '#10b981',
    colorDark: script?.dataset?.colorDark || '#059669',
    position: script?.dataset?.position || 'right',
    greeting: script?.dataset?.greeting || 'Halo! 👋 Selamat datang di SimasFin.\n\nSaya asisten virtual yang siap bantu kebutuhan dana tunai atau pembiayaan kendaraan Anda.\n\nAda yang bisa dibantu? 😊',
    company: script?.dataset?.company || 'SimasFin',
    persona: script?.dataset?.persona || 'Friendly',
    channelId: script?.dataset?.channelId || '',
  };

  // ─── STATE ───
  let isOpen = false, messages = [], isLoading = false, captured = {}, hasNotif = true, inputVal = '';
  messages.push({ role: 'assistant', content: CFG.greeting });

  // ─── INJECT STYLES ───
  const css = document.createElement('style');
  css.textContent = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
@keyframes sfSlide{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes sfFade{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
@keyframes sfPulse{0%{box-shadow:0 0 0 0 ${CFG.color}55}70%{box-shadow:0 0 0 12px ${CFG.color}00}100%{box-shadow:0 0 0 0 ${CFG.color}00}}
@keyframes sfDot{0%,60%,100%{transform:translateY(0);opacity:.35}30%{transform:translateY(-4px);opacity:1}}

#sf-w *{box-sizing:border-box;margin:0;padding:0;font-family:'DM Sans',-apple-system,BlinkMacSystemFont,sans-serif}

#sf-fab{position:fixed;bottom:22px;${CFG.position}:22px;z-index:2147483646;width:58px;height:58px;border-radius:50%;border:none;cursor:pointer;background:linear-gradient(135deg,${CFG.colorDark},${CFG.color});color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 5px 24px ${CFG.color}44,0 2px 8px rgba(0,0,0,.1);transition:all .3s cubic-bezier(.4,0,.2,1)}
#sf-fab:hover{transform:scale(1.07)}
#sf-fab.p{animation:sfPulse 2s ease-out infinite}
#sf-fab .n{position:absolute;top:-2px;right:-2px;width:17px;height:17px;background:#ef4444;border-radius:50%;border:2.5px solid #fff;font-size:9px;font-weight:700;display:flex;align-items:center;justify-content:center}

#sf-win{position:fixed;bottom:92px;${CFG.position}:22px;z-index:2147483647;width:380px;max-width:calc(100vw - 28px);height:570px;max-height:calc(100vh - 120px);background:#0f1419;border-radius:18px;overflow:hidden;display:none;flex-direction:column;box-shadow:0 16px 50px rgba(0,0,0,.35),0 0 0 1px rgba(255,255,255,.06);animation:sfSlide .3s cubic-bezier(.16,1,.3,1)}
#sf-win.open{display:flex}

.sf-hd{background:linear-gradient(135deg,${CFG.colorDark}dd,${CFG.color}dd);padding:14px 16px;display:flex;align-items:center;gap:10px;border-bottom:1px solid rgba(255,255,255,.08)}
.sf-hd-av{width:38px;height:38px;border-radius:11px;background:rgba(255,255,255,.14);border:1.5px solid rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;color:#fff}
.sf-hd-nm{color:#fff;font-weight:700;font-size:14px;letter-spacing:-.01em}
.sf-hd-st{color:rgba(255,255,255,.7);font-size:11px;display:flex;align-items:center;gap:4px;margin-top:1px}
.sf-hd-dot{width:6px;height:6px;border-radius:50%;background:#fff}
.sf-hd-x{margin-left:auto;background:rgba(255,255,255,.1);border:none;color:#fff;width:30px;height:30px;border-radius:9px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s}
.sf-hd-x:hover{background:rgba(255,255,255,.2)}

.sf-ms{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:9px;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.07) transparent}
.sf-ms::-webkit-scrollbar{width:4px}
.sf-ms::-webkit-scrollbar-thumb{background:rgba(255,255,255,.07);border-radius:10px}

.sf-m{display:flex;gap:7px;animation:sfFade .25s;max-width:86%}
.sf-m.u{flex-direction:row-reverse;align-self:flex-end}
.sf-m-av{width:26px;height:26px;border-radius:8px;flex-shrink:0;display:flex;align-items:center;justify-content:center;margin-top:2px}
.sf-m.b .sf-m-av{background:${CFG.color}1a;color:${CFG.color}}
.sf-m.u .sf-m-av{background:rgba(99,102,241,.12);color:#a5b4fc}
.sf-m-bbl{padding:10px 14px;border-radius:15px;font-size:13.5px;line-height:1.6;white-space:pre-wrap;word-break:break-word}
.sf-m.b .sf-m-bbl{background:#1a2332;color:#e2e8f0;border:1px solid rgba(255,255,255,.04);border-bottom-left-radius:4px}
.sf-m.u .sf-m-bbl{background:linear-gradient(135deg,${CFG.colorDark},${CFG.color});color:#fff;border-bottom-right-radius:4px}

.sf-tp{display:flex;gap:3px;padding:3px 0}
.sf-tp span{width:5px;height:5px;border-radius:50%;background:#64748b}
.sf-tp span:nth-child(1){animation:sfDot 1.2s 0s infinite}
.sf-tp span:nth-child(2){animation:sfDot 1.2s .15s infinite}
.sf-tp span:nth-child(3){animation:sfDot 1.2s .3s infinite}

.sf-qk{display:flex;gap:5px;flex-wrap:wrap;padding:0 14px 9px}
.sf-qk button{background:${CFG.color}0a;border:1px solid ${CFG.color}1a;color:${CFG.color};font-size:11.5px;padding:6px 12px;border-radius:18px;cursor:pointer;font-family:inherit;font-weight:500;transition:all .15s;white-space:nowrap}
.sf-qk button:hover{background:${CFG.color}16;border-color:${CFG.color}30}

.sf-db{padding:7px 14px;background:#111820;border-top:1px solid rgba(255,255,255,.03)}
.sf-db-bar{height:3px;background:rgba(255,255,255,.04);border-radius:3px;overflow:hidden}
.sf-db-fill{height:100%;background:linear-gradient(90deg,${CFG.colorDark},${CFG.color});border-radius:3px;transition:width .5s}
.sf-db-lb{font-size:9.5px;color:#6b7280;margin-top:3px;display:flex;justify-content:space-between}
.sf-db-lb span{color:${CFG.color};font-weight:600}

.sf-in{padding:11px 13px;border-top:1px solid rgba(255,255,255,.05);background:#111820}
.sf-in-row{display:flex;gap:8px;align-items:flex-end}
.sf-ta{flex:1;background:#1a2332;border:1px solid rgba(255,255,255,.06);color:#e2e8f0;font-size:13px;padding:10px 13px;border-radius:12px;resize:none;outline:none;font-family:inherit;min-height:40px;max-height:80px;transition:border-color .2s}
.sf-ta::placeholder{color:#4b5563}
.sf-ta:focus{border-color:${CFG.color}44}
.sf-snd{width:40px;height:40px;border-radius:12px;border:none;cursor:pointer;background:linear-gradient(135deg,${CFG.colorDark},${CFG.color});color:#fff;display:flex;align-items:center;justify-content:center;transition:all .2s;flex-shrink:0}
.sf-snd:hover:not(:disabled){transform:scale(1.05);box-shadow:0 3px 12px ${CFG.color}44}
.sf-snd:disabled{opacity:.3;cursor:not-allowed}

.sf-pw{text-align:center;padding:5px;font-size:9.5px;color:#4b5563;background:#0d1117;border-top:1px solid rgba(255,255,255,.02)}
.sf-pw a{color:#6b7280;text-decoration:none}

@media(max-width:480px){
  #sf-win{width:calc(100vw - 14px);${CFG.position}:7px;bottom:82px;height:calc(100vh - 98px);border-radius:15px}
  #sf-fab{bottom:14px;${CFG.position}:14px;width:52px;height:52px}
}`;
  document.head.appendChild(css);

  // ─── SVGS ───
  const svgBot = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="10" rx="3"/><circle cx="12" cy="5" r="3"/><line x1="12" y1="8" x2="12" y2="11"/><circle cx="8" cy="16" r="1.4" fill="currentColor"/><circle cx="16" cy="16" r="1.4" fill="currentColor"/></svg>';
  const svgX = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
  const svgSend = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>';
  const svgUsr = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
  const svgBotSm = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="10" rx="3"/><circle cx="12" cy="5" r="3"/><line x1="12" y1="8" x2="12" y2="11"/></svg>';

  // ─── CREATE CONTAINER ───
  const el = document.createElement('div');
  el.id = 'sf-w';
  document.body.appendChild(el);

  // ─── ESCAPE HTML ───
  function esc(t) { return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>'); }

  // ─── RENDER ───
  function render() {
    const filled = ['nama','no_hp','alamat','jenis_mobil','tahun_kendaraan'].filter(k => captured[k]);
    const pct = Math.round((filled.length / 5) * 100);

    el.innerHTML = `
      <button id="sf-fab" class="${hasNotif && !isOpen ? 'p' : ''}" onclick="window.__sfToggle()">
        ${isOpen ? svgX : svgBot}
        ${hasNotif && !isOpen ? '<div class="n">1</div>' : ''}
      </button>
      <div id="sf-win" class="${isOpen ? 'open' : ''}">
        <div class="sf-hd">
          <div class="sf-hd-av">${svgBot}</div>
          <div style="flex:1"><div class="sf-hd-nm">${CFG.company}</div><div class="sf-hd-st"><div class="sf-hd-dot"></div> Online · AI Assistant</div></div>
          <button class="sf-hd-x" onclick="window.__sfToggle()">${svgX}</button>
        </div>
        <div class="sf-ms" id="sf-ms">
          ${messages.map(m => `<div class="sf-m ${m.role === 'user' ? 'u' : 'b'}"><div class="sf-m-av">${m.role === 'user' ? svgUsr : svgBotSm}</div><div class="sf-m-bbl">${esc(m.content)}</div></div>`).join('')}
          ${isLoading ? `<div class="sf-m b"><div class="sf-m-av">${svgBotSm}</div><div class="sf-m-bbl"><div class="sf-tp"><span></span><span></span><span></span></div></div></div>` : ''}
          <div id="sf-end"></div>
        </div>
        ${messages.length <= 1 ? `<div class="sf-qk">
          <button onclick="window.__sfQ('Saya butuh dana tunai')">Dana Tunai</button>
          <button onclick="window.__sfQ('Berapa bunga pinjaman?')">Tanya Bunga</button>
          <button onclick="window.__sfQ('Syarat pengajuan apa?')">Syarat</button>
          <button onclick="window.__sfQ('Simulasi pinjaman')">Simulasi</button>
        </div>` : ''}
        ${filled.length > 0 ? `<div class="sf-db"><div class="sf-db-bar"><div class="sf-db-fill" style="width:${pct}%"></div></div><div class="sf-db-lb">Data terkumpul <span>${pct}%</span></div></div>` : ''}
        <div class="sf-in"><div class="sf-in-row">
          <textarea class="sf-ta" id="sf-inp" placeholder="Ketik pesan Anda..." rows="1" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();window.__sfSend()}"></textarea>
          <button class="sf-snd" onclick="window.__sfSend()" ${isLoading ? 'disabled' : ''}>${svgSend}</button>
        </div></div>
        <div class="sf-pw">Powered by <a href="#">${CFG.company} AI</a></div>
      </div>`;

    setTimeout(() => {
      const end = document.getElementById('sf-end');
      if (end) end.scrollIntoView({ behavior: 'smooth' });
      const inp = document.getElementById('sf-inp');
      if (inp && inputVal) { inp.value = inputVal; inputVal = ''; }
    }, 30);
  }

  // ─── TOGGLE ───
  window.__sfToggle = function() {
    isOpen = !isOpen;
    if (isOpen) { hasNotif = false; setTimeout(() => document.getElementById('sf-inp')?.focus(), 250); }
    render();
  };

  // ─── QUICK PROMPT ───
  window.__sfQ = function(text) {
    inputVal = '';
    sendMessage(text);
  };

  // ─── SEND ───
  window.__sfSend = function() {
    const inp = document.getElementById('sf-inp');
    if (!inp) return;
    const text = inp.value.trim();
    if (!text || isLoading) return;
    inputVal = '';
    sendMessage(text);
  };

  async function sendMessage(text) {
    messages.push({ role: 'user', content: text });
    isLoading = true;
    render();

    try {
      const res = await fetch(CFG.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messages.map(m => ({ role: m.role, content: m.content })),
          company: CFG.company,
          persona: CFG.persona,
          channelId: CFG.channelId,
        })
      });
      const data = await res.json();
      const clean = extractData(data.reply || data.error || 'Maaf, terjadi gangguan.');
      messages.push({ role: 'assistant', content: clean });
    } catch (e) {
      messages.push({ role: 'assistant', content: 'Maaf, koneksi terganggu. Silakan coba lagi. 🙏' });
    }

    isLoading = false;
    render();

    // Auto-save lead when enough data
    const filled = ['nama','no_hp','alamat','jenis_mobil','tahun_kendaraan'].filter(k => captured[k]);
    if (filled.length >= 2) submitLead();
  }

  function extractData(text) {
    const m = text.match(/\[AI_DATA:\s*(\{.*?\})\]/s);
    if (m) {
      try {
        const p = JSON.parse(m[1]);
        Object.keys(p).forEach(k => { if (p[k]?.trim()) captured[k] = p[k].trim(); });
      } catch (e) {}
      return text.replace(/\[AI_DATA:.*?\]/s, '').trim();
    }
    return text;
  }

  async function submitLead() {
    if (!CFG.webhookUrl) return;
    try {
      await fetch(CFG.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...captured,
          company: CFG.company,
          channelId: CFG.channelId,
          source: 'Website',
          page_url: window.location.href,
          page_domain: window.location.hostname,
          chat_history: messages,
          timestamp: new Date().toISOString()
        })
      });
    } catch (e) { console.warn('[SimasFin] Lead save failed:', e); }
  }

  // Track input
  document.addEventListener('input', e => {
    if (e.target.id === 'sf-inp') inputVal = e.target.value;
  });

  // Initial render
  render();

  // Auto-pulse after 4 seconds
  setTimeout(() => { if (!isOpen) { hasNotif = true; render(); } }, 4000);
})();
