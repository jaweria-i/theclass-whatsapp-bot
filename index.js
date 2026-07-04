// ============================================================
// The Class — WhatsApp AI Bot + Live Monitoring Dashboard
// ============================================================

require("dotenv").config();

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode");
const Groq = require("groq-sdk");

// ============================================================
// Groq AI
// ============================================================

if (!process.env.GROQ_API_KEY) {
    console.error("❌ GROQ_API_KEY not found in .env file");
    process.exit(1);
}

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const GROQ_MODEL = "llama-3.3-70b-versatile";

// ============================================================
// AI Personality
// ============================================================

const SYSTEM_INFO = `
You are The Class AI Assistant.

The Class is an online academy for O Level and A Level students.

Rules:
1. Answer only according to the user's question.
2. Keep replies short.
3. Be friendly and professional.
4. Never invent information.
5. If information is unavailable, politely ask the user to contact The Class.
6. Reply naturally like a human on WhatsApp.
7. Reply in the same language as the user whenever possible.
`;

// ============================================================
// Dashboard Memory
// ============================================================

let botStatus = "starting";
let latestQrDataUrl = null;
const chatLog = [];

// ============================================================
// Express Server
// ============================================================

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

io.on("connection", (socket) => {
    socket.emit("status", botStatus);
    if (latestQrDataUrl) {
        socket.emit("qr", latestQrDataUrl);
    }
    socket.emit("history", chatLog);
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`📊 Dashboard Running : http://localhost:${PORT}`);
});

// ============================================================
// WhatsApp Client
// ============================================================

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        protocolTimeout: 180000,
        timeout: 180000,
        args: [
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-dev-shm-usage",
            "--disable-gpu",
            "--disable-extensions",
            "--disable-background-networking",
            "--disable-background-timer-throttling",
            "--disable-renderer-backgrounding"
        ]
    }
});

// ============================================================
// WhatsApp Events
// ============================================================

client.on("qr", async (qr) => {
    botStatus = "qr";
    latestQrDataUrl = await qrcode.toDataURL(qr);
    io.emit("status", botStatus);
    io.emit("qr", latestQrDataUrl);
    console.log("📱 QR Code Generated.");
    console.log("👉 Open Dashboard: http://localhost:3000");
});

client.on("authenticated", () => {
    console.log("✅ WhatsApp Authenticated");
});

client.on("auth_failure", (msg) => {
    console.log("❌ Authentication Failed");
    console.log(msg);
});

client.on("ready", () => {
    botStatus = "ready";
    latestQrDataUrl = null;
    io.emit("status", botStatus);
    console.log("====================================");
    console.log("✅ WhatsApp Connected Successfully");
    console.log("🤖 AI Bot is Online");
    console.log("====================================");
});

client.on("loading_screen", (percent, message) => {
    console.log(`Loading ${percent}% : ${message}`);
});

client.on("change_state", (state) => {
    console.log("📡 WhatsApp State:", state);
});

client.on("disconnected", (reason) => {
    botStatus = "disconnected";
    io.emit("status", botStatus);
    console.log("❌ WhatsApp Disconnected");
    console.log("Reason:", reason);
});

client.on("error", (err) => {
    console.error("❌ WhatsApp Client Error");
    console.error(err);
});

// ============================================================
// AI Chat Memory (per user, keeps last few messages)
// ============================================================

const userChats = new Map();

// ============================================================
// AI Auto Reply
// ============================================================

client.on("message_create", async (message) => {
    if (message.fromMe) return;
    if (message.from.includes("@g.us")) return;
    if (message.from === "status@broadcast") return;
    if (!message.body || message.body.trim() === "") return;

    const userMessage = message.body.trim();

    const entry = {
        time: new Date().toISOString(),
        from: message.from,
        message: userMessage,
        reply: null
    };

    try {
        let history = userChats.get(message.from);

        if (!history) {
            history = [{ role: "system", content: SYSTEM_INFO }];
            userChats.set(message.from, history);
        }

        history.push({ role: "user", content: userMessage });

        console.log("======================================");
        console.log("📩 Incoming Message");
        console.log("From :", message.from);
        console.log("Text :", userMessage);
        console.log("======================================");

        const completion = await groq.chat.completions.create({
            model: GROQ_MODEL,
            messages: history,
        });

        let reply = completion.choices[0].message.content;
        reply = reply.replace(/\*\*/g, "").replace(/\*/g, "").trim();

        if (!reply || reply.length === 0) {
            reply = "Sorry, I couldn't generate a response.";
        }

        history.push({ role: "assistant", content: reply });
        // Purani history zyada lambi na ho, is liye last 12 messages hi rakhein
        if (history.length > 13) {
            history.splice(1, history.length - 13);
        }

        await client.sendMessage(message.from, reply);

        console.log("🤖 AI Reply:");
        console.log(reply);

        entry.reply = reply;

    } catch (err) {
        console.log("======================================");
        console.log("❌ GROQ ERROR");
        console.error(err);
        console.log("======================================");

        entry.reply = "AI Error";

        try {
            await client.sendMessage(message.from, "⚠️ Sorry! AI is temporarily unavailable. Please try again later.");
        } catch (e) {
            console.error("WhatsApp Send Error:", e);
        }
    }

    chatLog.unshift(entry);
    if (chatLog.length > 200) {
        chatLog.pop();
    }
    io.emit("message", entry);
});

// ============================================================
// Global Error Handling
// ============================================================

process.on("unhandledRejection", (reason) => {
    console.error("❌ Unhandled Promise Rejection:", reason);
});

process.on("uncaughtException", (err) => {
    console.error("❌ Uncaught Exception:", err);
});

// ============================================================
// Test Groq API
// ============================================================

async function testGroq() {
    try {
        console.log("🔄 Testing Groq API...");
        const completion = await groq.chat.completions.create({
            model: GROQ_MODEL,
            messages: [{ role: "user", content: "Say Hello" }],
        });
        console.log("✅ Groq API Connected");
        console.log("🤖 Test Reply:", completion.choices[0].message.content);
    } catch (err) {
        console.error("❌ Groq API Failed:", err);
        process.exit(1);
    }
}

// ============================================================
// Start WhatsApp Bot
// ============================================================

(async () => {
    try {
        await testGroq();
        console.log("🚀 Starting WhatsApp Bot...");
        await client.initialize();
    } catch (err) {
        console.error("❌ Failed To Initialize Bot:", err);
    }
})();