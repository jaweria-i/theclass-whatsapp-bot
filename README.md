**The Class — WhatsApp AI Bot + Control Room Dashboard**

An **AI-powered WhatsApp chatbot** for theclass.pk, accompanied by a live monitoring dashboard that displays QR login status and maintains a real-time conversation register.

Features

index.js — Backend handling WhatsApp connectivity (whatsapp-web.js), AI-powered replies using Google Gemini (free tier), and the dashboard server.

public/ — Frontend dashboard built with HTML, CSS, and JavaScript, featuring a navy-and-gold "Ledger Register" theme.

No Facebook or Meta Developer account required — simply scan a QR code using your phone to connect WhatsApp.

Setup (Using the VS Code Terminal)

Install the project dependencies:

npm install

Copy .env.example to .env and add your free Gemini API key, which you can obtain from Google AI Studio:

cp .env.example .env

Start the bot:

npm start

The terminal will display:

Dashboard running at: http://localhost:3000

Connecting WhatsApp via QR Code

Open http://localhost:3000 in your browser.

The WhatsApp QR code will appear directly on the dashboard instead of the terminal.

On your phone, open WhatsApp → Settings → Linked Devices → Link a Device.

Scan the QR code displayed on the dashboard.

Once connected, the status will change to Online, and every new incoming message will automatically appear in the live conversation register.

Customization

Business Information: Update the SYSTEM_INFO variable in index.js with The Class's actual fee structure, courses, admission requirements, and other relevant information. The more accurate and comprehensive the information, the more reliable the chatbot's responses will be.

Dashboard Colors: Customize the appearance by editing the CSS variables at the top of public/style.css.

Deployment (24/7 Availability)

When running locally, the bot will stop working once your computer is switched off or the application is closed.

To keep it running 24/7, deploy the project to a hosting platform or server such as Railway, Render, or a VPS.

A step-by-step deployment guide can also be provided to help make the bot accessible online continuously.
