# The Class — WhatsApp AI Bot + Control Room Dashboard

AI-powered WhatsApp chatbot for **theclass.pk**, saath mein ek live monitoring
dashboard jo QR login aur conversation register dikhata hai.

## Isme kya hai
- `index.js` — backend: WhatsApp connection (whatsapp-web.js), AI replies (Google Gemini, free), aur dashboard server
- `public/` — frontend dashboard (HTML/CSS/JS), navy + gold "ledger register" theme
- Koi Facebook/Meta developer account nahi chahiye — sirf phone se QR scan karna hai

## Setup (VS Code terminal mein)

```bash
npm install
```

`.env.example` ko copy kar ke `.env` banayein aur apni free Gemini key daalein
(https://aistudio.google.com/apikey se milti hai):

```bash
cp .env.example .env
```

Bot chalayein:

```bash
npm start
```

Terminal mein likha aayega: `Dashboard chal raha hai: http://localhost:3000`

## QR scan karna

1. Browser mein `http://localhost:3000` kholein
2. Wahan QR code dikhega (terminal ki bajaye ab dashboard pe)
3. Phone mein WhatsApp → Settings → Linked Devices → Link a Device → scan karein
4. Status "Online" ho jayega aur har naya message live register mein aata rahega

## Customize karna

- `index.js` mein `SYSTEM_INFO` variable ke andar The Class ki asal fees,
  courses, admission process waghera likh dein — bot usi hisaab se jawab
  dega. Jitni zyada sahi info dein ge, jawab utne accurate honge.
- Colors change karne ke liye `public/style.css` ke top wale `:root` variables
  badal dein.

## Deploy (24/7 online rakhne ke liye)

Local machine band hone par bot bhi ruk jayega. Hamesha online rakhne ke
liye ise kisi server (Railway, Render, ya VPS) par deploy karna hoga —
jab chahein main uska step-by-step process bhi bana dun ga.
