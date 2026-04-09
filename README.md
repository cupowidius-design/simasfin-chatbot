# SimasFin AI Chatbot — Production

Chatbot AI gratis (Groq + Llama 3) yang bisa di-embed ke website manapun.

## Quick Deploy

```bash
# 1. Push ke GitHub
git init && git add . && git commit -m "init"
git remote add origin https://github.com/USERNAME/simasfin-chatbot.git
git push -u origin main

# 2. Deploy di Netlify
# → app.netlify.com → Add new site → Import from GitHub
# → Build command: (kosong) | Publish dir: public

# 3. Set Environment Variable di Netlify
# → Site Config → Environment Variables → Add:
#    GROQ_API_KEY = gsk_xxxxxxxxxxxxxxxx
# → Deploys → Trigger deploy
```

## Embed ke Website

```html
<script
  src="https://YOUR-SITE.netlify.app/chatbot.js"
  data-company="Nama Dealer"
  data-color="#10b981"
></script>
```

## Struktur

```
public/chatbot.js          → Script embed (frontend)
public/index.html           → Demo page
netlify/functions/chat.js   → AI proxy (Groq API, backend)
netlify/functions/save-lead.js → Lead webhook
```
