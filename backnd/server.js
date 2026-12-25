import express from "express";
import cors from "cors";
import fs from "fs";
import fsp from "fs/promises";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";
import pkg from "whatsapp-web.js";
const { Client, LocalAuth, MessageMedia } = pkg;
import qrcode from "qrcode";
import "dotenv/config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ==========================================
// 0. CORS & BODY PARSER (SINGLE SERVER + DEV READY)
// ==========================================
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:3000",
  "http://192.168.1.42:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);
app.use(express.json({ limit: "100mb" }));

const FILES = {
  users: path.join(__dirname, "users.json"),
  contacts: path.join(__dirname, "contacts.json"),
  logs: path.join(__dirname, "logs.json"),
  config: path.join(__dirname, "config.json"),
  occasions: path.join(__dirname, "occasions.json"),
  schedules: path.join(__dirname, "schedules.json"),
  scheduledJobs: path.join(__dirname, "scheduled-jobs.json"),
  autoWishesSent: path.join(__dirname, "auto-wishes-sent.json"),
  googleCalCache: path.join(__dirname, "google-calendar-cache.json"),
};

const GOOGLE_INDIA_HOLIDAYS_ICS =
  "https://calendar.google.com/calendar/ical/en.indian%23holiday%40group.v.calendar.google.com/public/basic.ics";

// ==========================================
// 1. IN-MEMORY CACHE + NON-BLOCKING ASYNC DISK WRITES
// ==========================================
const dbCache = new Map();
const writeTimers = new Map();

function loadInitialJson(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2));
      dbCache.set(filePath, fallback);
      return fallback;
    }
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    dbCache.set(filePath, parsed);
    return parsed;
  } catch {
    dbCache.set(filePath, fallback);
    return fallback;
  }
}

function getStore(filePath, fallback) {
  if (!dbCache.has(filePath)) {
    return loadInitialJson(filePath, fallback);
  }
  return dbCache.get(filePath);
}

function setStore(filePath, data) {
  dbCache.set(filePath, data);
  if (writeTimers.has(filePath)) {
    clearTimeout(writeTimers.get(filePath));
  }
  const timer = setTimeout(async () => {
    writeTimers.delete(filePath);
    try {
      const tmpFile = `${filePath}.tmp`;
      await fsp.writeFile(tmpFile, JSON.stringify(data, null, 2), "utf8");
      await fsp.rename(tmpFile, filePath);
    } catch (err) {
      console.error(`Async save error (${path.basename(filePath)}):`, err.message);
    }
  }, 200);
  writeTimers.set(filePath, timer);
}

function flushAllPendingWritesSync() {
  for (const [filePath, timer] of writeTimers.entries()) {
    clearTimeout(timer);
    writeTimers.delete(filePath);
    try {
      const data = dbCache.get(filePath);
      if (data !== undefined) {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
      }
    } catch (err) {
      console.error(`Sync flush error (${path.basename(filePath)}):`, err.message);
    }
  }
}

function hashPassword(password) {
  return crypto.createHash("sha256").update(String(password)).digest("hex");
}

function normalizeContact(c, idx = 0) {
  return {
    id: c.id ?? `c_${idx}_${Date.now()}`,
    name: c.name || c.fullName || "Member",
    phone: String(c.phone || c.mobile || c.whatsapp || "").trim(),
    email: String(c.email || "").trim(),
    role: c.role || c.category || "Students",
    gender: c.gender || "Male",
    center: c.center || "Vikas Nagar (VNC)",
    courseOrDept: c.courseOrDept || c.program || "",
    dob: c.dob || c.birthday || "",
    createdAt: c.createdAt || new Date().toISOString(),
  };
}

function getAllContacts() {
  const raw = getStore(FILES.contacts, []);
  if (!Array.isArray(raw)) return [];
  return raw.map((item, i) => normalizeContact(item, i));
}

function getISTParts(date = new Date()) {
  const istString = date.toLocaleString("en-CA", {
    timeZone: "Asia/Kolkata",
    hour12: false,
  });
  const [datePart, timePart] = istString.split(", ");
  const [year, month, day] = datePart.split("-");
  const [hour, minute] = timePart.split(":");
  return {
    fullDate: datePart,
    year: Number(year),
    monthDay: `${month}-${day}`,
    timeHHMM: `${hour}:${minute}`,
  };
}

function extractMonthDayFromDob(dobStr) {
  const clean = String(dobStr || "").trim();
  if (!clean) return "";
  const ymd = clean.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (ymd) return `${ymd[2].padStart(2, "0")}-${ymd[3].padStart(2, "0")}`;
  const dmy = clean.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmy) return `${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  const md = clean.match(/^(\d{1,2})[-/](\d{1,2})$/);
  if (md) return `${md[1].padStart(2, "0")}-${md[2].padStart(2, "0")}`;
  return "";
}

function normalizeRoleKey(role) {
  const r = String(role || "").toLowerCase();
  if (r.includes("student") || r.includes("trainee")) return "Students";
  if (r.includes("teacher") || r.includes("faculty") || r.includes("trainer"))
    return "Teacher";
  if (
    r.includes("leader") ||
    r.includes("director") ||
    r.includes("chairman") ||
    r.includes("head")
  )
    return "Leader";
  return "Staff";
}

function buildSalutation(person) {
  const name = (person.name || "Member").trim();
  const roleKey = normalizeRoleKey(person.role);
  const isFemale = String(person.gender || "Male").toLowerCase() === "female";
  const honorific = isFemale ? "Mam" : "Sir";

  if (roleKey === "Students") return `Dear ${name}`;
  if (roleKey === "Leader") return `Most Respected ${name} ${honorific}`;
  return `Respected ${name} ${honorific}`;
}

function sanitizeStudentMessage(raw) {
  return String(raw || "")
    .replace(/\*\{salutation\}\*,\s*🙏/g, "*{salutation}*, 👋")
    .replace(/\{salutation\},\s*🙏/g, "{salutation}, 👋")
    .replace(/🙏/g, "");
}

function buildRoleDefaultMessage(person, activeYear) {
  const roleKey = normalizeRoleKey(person.role);
  const salutation = buildSalutation(person);

  if (roleKey === "Leader") {
    return [
      `🙏 *${salutation}*,`,
      `Greetings from *Saksham Bharti Skill Development Training Center*! ✨`,
      `Under your esteemed guidance and visionary leadership, we continue to empower youth with practical skills and meaningful career opportunities across all our centers. 🌟`,
      `Please find attached our official update for *${activeYear}*. We remain deeply grateful for your continued support and direction.`,
      `Warm Regards,\n*Team Saksham Bharti* 🇮🇳`,
    ].join("\n\n");
  }

  if (roleKey === "Teacher") {
    return [
      `🙏 *${salutation}*,`,
      `Warm greetings from *Saksham Bharti Skill Development Training Center*! 📚✨`,
      `Thank you for your dedication, mentorship, and continuous effort in shaping our students' skills and confidence every single day. 🌟`,
      `Please review the attached update and share key highlights with your respective batches.`,
      `Warm Regards,\n*Team Saksham Bharti* 🤝`,
    ].join("\n\n");
  }

  if (roleKey === "Staff") {
    return [
      `🙏 *${salutation}*,`,
      `Greetings from *Saksham Bharti Skill Development Training Center*! 🙌✨`,
      `Thank you for your tireless coordination and operational support in ensuring smooth center activities and student success. 💼`,
      `Please find the attached update for your reference and necessary coordination.`,
      `Warm Regards,\n*Team Saksham Bharti* 🌟`,
    ].join("\n\n");
  }

  return [
    `👋 *${salutation}*,`,
    `Exciting update from *Saksham Bharti Skill Development Training Center*! 🎓🚀`,
    `We are committed to helping you build strong practical skills, career readiness, and a brighter future. 💡✨`,
    `Check out the attached poster for complete details and stay connected with your training center!`,
    `Best Wishes,\n*Team Saksham Bharti* 🌟`,
  ].join("\n\n");
}

function formatMessageForPerson(rawTemplate, person, activeYear) {
  const roleKey = normalizeRoleKey(person.role);
  let raw = String(rawTemplate || "").trim();

  if (!raw) return buildRoleDefaultMessage(person, activeYear);
  if (roleKey === "Students") raw = sanitizeStudentMessage(raw);

  const salutation = buildSalutation(person);
  const isFemale = String(person.gender || "Male").toLowerCase() === "female";
  const honorific = isFemale ? "Mam" : "Sir";
  const nameWithHonorific =
    roleKey === "Students" ? person.name : `${person.name} ${honorific}`;

  const resolved = raw
    .replace(/\{salutation\}/gi, salutation)
    .replace(/\{name\}\s*ji\b/gi, nameWithHonorific)
    .replace(/\{name\}/gi, nameWithHonorific)
    .replace(/\{year\}/gi, String(activeYear))
    .replace(/\r\n/g, "\n");

  return resolved
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .join("\n\n");
}

function formatMessageToEmailHtml(messageText) {
  const escapeHtml = (str) =>
    String(str || "")
      .replace(/&/g, "&")
      .replace(/</g, "<")
      .replace(/>/g, ">");

  const applyInlineFormatting = (line) =>
    escapeHtml(line)
      .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*\n]+)\*/g, "<strong>$1</strong>")
      .replace(/_([^_\n]+)_/g, "<em>$1</em>");

  return String(messageText || "")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((block) => {
      const lines = block.split("\n").map(applyInlineFormatting).join("<br/>");
      return `<p style="margin: 0 0 14px 0; line-height: 1.65; color: #0f172a;">${lines}</p>`;
    })
    .join("");
}

// ==========================================
// 2. CACHED EMAIL SETUP (GMAIL + CUSTOM SMTP + DOMAIN API KEY)
// ==========================================
let cachedMailKey = "";
let cachedTransporter = null;

function resetMailTransporter() {
  if (cachedTransporter) {
    try {
      cachedTransporter.close();
    } catch {
      // Ignore close error
    }
  }
  cachedTransporter = null;
  cachedMailKey = "";
}

function buildTransportConfig({ provider, user, pass, smtpHost, smtpPort }) {
  if (provider === "custom_smtp") {
    const portNum = Number(smtpPort) || 465;
    return {
      host: smtpHost || "mail.sakshambharti.org",
      port: portNum,
      secure: portNum === 465,
      auth: { user, pass },
      tls: { rejectUnauthorized: false },
      connectionTimeout: 12000,
      greetingTimeout: 12000,
    };
  }

  return {
    service: "gmail",
    auth: { user, pass },
    connectionTimeout: 12000,
    greetingTimeout: 12000,
  };
}

function getMailSetup() {
  const cfg = getStore(FILES.config, {});
  const provider = cfg.emailProvider || "gmail";
  const user = (cfg.gmailUser || process.env.EMAIL_USER || "").trim();
  const senderName = (cfg.senderName || "Saksham Bharti").trim();
  const pass = (cfg.gmailAppPass || process.env.EMAIL_PASS || "")
    .replace(/\s+/g, "")
    .trim();
  const apiKey = (cfg.emailApiKey || "").trim();
  const apiProvider = (cfg.apiProvider || "brevo").trim();

  if (provider === "api_key" && user && apiKey) {
    return {
      transporter: null,
      isApiProvider: true,
      apiProvider,
      apiKey,
      gmailUser: user,
      senderName,
      emailConnected: true,
    };
  }

  if (!user || !pass) {
    resetMailTransporter();
    return {
      transporter: null,
      isApiProvider: false,
      gmailUser: "",
      senderName,
      emailConnected: false,
    };
  }

  const key = `${provider}:${user}:${pass}:${cfg.smtpHost || ""}:${cfg.smtpPort || ""}`;
  if (cachedTransporter && cachedMailKey === key) {
    return {
      transporter: cachedTransporter,
      isApiProvider: false,
      gmailUser: user,
      senderName,
      emailConnected: true,
    };
  }

  resetMailTransporter();
  cachedMailKey = key;
  cachedTransporter = nodemailer.createTransport({
    ...buildTransportConfig({
      provider,
      user,
      pass,
      smtpHost: cfg.smtpHost,
      smtpPort: cfg.smtpPort,
    }),
    pool: true,
    maxConnections: 3,
    maxMessages: 100,
  });

  return {
    transporter: cachedTransporter,
    isApiProvider: false,
    gmailUser: user,
    senderName,
    emailConnected: true,
  };
}

async function sendViaApiProvider({
  apiProvider,
  apiKey,
  fromEmail,
  senderName,
  toEmail,
  subject,
  htmlContent,
}) {
  if (apiProvider === "resend") {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `${senderName} <${fromEmail}>`,
        to: [toEmail],
        subject,
        html: htmlContent,
      }),
    });
    if (!res.ok) throw new Error(`Resend API error: ${await res.text()}`);
    return;
  }

  if (apiProvider === "sendgrid") {
    const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: toEmail }] }],
        from: { email: fromEmail, name: senderName },
        subject,
        content: [{ type: "text/html", value: htmlContent }],
      }),
    });
    if (!res.ok) throw new Error(`SendGrid API error: ${await res.text()}`);
    return;
  }

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: senderName, email: fromEmail },
      to: [{ email: toEmail }],
      subject,
      htmlContent,
    }),
  });
  if (!res.ok) throw new Error(`Brevo API error: ${await res.text()}`);
}

// ==========================================
// 3. CROSS-PLATFORM WHATSAPP CLIENT INITIALIZATION
// ==========================================
function detectSystemBrowser() {
  const platform = process.platform;
  let candidates = [];

  if (platform === "win32") {
    candidates = [
      "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
      "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
      path.join(
        process.env.LOCALAPPDATA || "",
        "Google\\Chrome\\Application\\chrome.exe"
      ),
      "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
      "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    ];
  } else if (platform === "darwin") {
    candidates = [
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    ];
  } else {
    candidates = [
      "/usr/bin/google-chrome",
      "/usr/bin/google-chrome-stable",
      "/usr/bin/chromium",
      "/usr/bin/chromium-browser",
      "/snap/bin/chromium",
    ];
  }

  return candidates.find((p) => p && fs.existsSync(p)) || null;
}

const foundBrowserPath = detectSystemBrowser();
console.log(
  "Browser executable for WhatsApp:",
  foundBrowserPath || "Puppeteer Bundled Chromium"
);

let waClient = null;
let whatsappReady = false;
let latestQrDataUrl = "";
let isInitializingWA = false;

function ensureInitialStorageFiles() {
  const users = getStore(FILES.users, []);
  if (!Array.isArray(users) || users.length === 0) {
    setStore(FILES.users, [
      {
        id: 1,
        fullName: "Saksham Bharti Admin",
        username: "admin",
        email: "admin@sakshambharti.org",
        phone: "",
        center: "Vikas Nagar (VNC)",
        passwordHash: hashPassword("admin123"),
        createdAt: new Date().toISOString(),
      },
    ]);
    console.log("Default admin created -> Username: admin | Password: admin123");
  }

  getStore(FILES.contacts, []);
  getStore(FILES.logs, []);
  getStore(FILES.config, {
    autoReply: true,
    autoPosterWishes: true,
    googleCalendarSync: true,
    autoWishTimeHHMM: "09:00",
    channels: { whatsapp: true, email: true },
  });
  getStore(FILES.occasions, []);
  getStore(FILES.schedules, []);
  getStore(FILES.scheduledJobs, []);
  getStore(FILES.autoWishesSent, {});
}

ensureInitialStorageFiles();

function cleanStaleLocks(clearEntireAuth = false) {
  const authDir = path.join(__dirname, ".wwebjs_auth");
  const cacheDir = path.join(__dirname, ".wwebjs_cache");
  try {
    if (clearEntireAuth) {
      if (fs.existsSync(authDir)) {
        fs.rmSync(authDir, {
          recursive: true,
          force: true,
          maxRetries: 5,
          retryDelay: 300,
        });
      }
      if (fs.existsSync(cacheDir)) {
        fs.rmSync(cacheDir, {
          recursive: true,
          force: true,
          maxRetries: 5,
          retryDelay: 300,
        });
      }
      return;
    }

    const lockNames = ["SingletonLock", "SingletonCookie", "SingletonSocket"];
    const sessionDir = path.join(authDir, "session");
    for (const file of lockNames) {
      const target = path.join(sessionDir, file);
      if (fs.existsSync(target)) {
        fs.unlinkSync(target);
      }
    }
  } catch (err) {
    console.error("Session cleanup warning:", err.message);
  }
}

async function initWhatsAppClient({
  clearSession = false,
  forceBundled = false,
  forceRestart = false,
} = {}) {
  if (isInitializingWA && !forceRestart) return;
  isInitializingWA = true;
  whatsappReady = false;
  latestQrDataUrl = "";

  try {
    if (waClient) {
      try {
        if (clearSession) {
          await waClient.logout().catch(() => {});
        }
        await waClient.destroy();
      } catch {
        // Ignore browser destroy errors
      }
      waClient = null;
    }

    await new Promise((r) => setTimeout(r, 1200));
    cleanStaleLocks(clearSession);

    const execPath = forceBundled ? null : foundBrowserPath;

    waClient = new Client({
      authStrategy: new LocalAuth({
        dataPath: path.join(__dirname, ".wwebjs_auth"),
      }),
      qrMaxRetries: 15,
      puppeteer: {
        headless: true,
        protocolTimeout: 120000,
        ...(execPath ? { executablePath: execPath } : {}),
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
          "--disable-gpu",
          "--disable-extensions",
          "--disable-background-networking",
          "--disable-default-apps",
          "--disable-sync",
          "--no-first-run",
          "--no-default-browser-check",
        ],
      },
    });

    waClient.on("qr", async (qr) => {
      try {
        latestQrDataUrl = await qrcode.toDataURL(qr, {
          width: 260,
          margin: 2,
        });
        whatsappReady = false;
        console.log("New WhatsApp QR generated and ready to scan.");
      } catch (err) {
        console.error("QR generation failed:", err.message);
      }
    });

    waClient.on("authenticated", () => {
      latestQrDataUrl = "";
      console.log("WhatsApp authenticated.");
    });

    waClient.on("ready", () => {
      whatsappReady = true;
      latestQrDataUrl = "";
      console.log("WhatsApp Client Ready!");
    });

    waClient.on("message", async (msg) => {
      try {
        if (!msg.from || msg.from.endsWith("@g.us")) return;
        const cfg = getStore(FILES.config, {});
        if (cfg.autoReply === false) return;

        const text = String(msg.body || "").trim().toUpperCase();
        if (text === "HI" || text === "HELLO") {
          await msg.reply(
            "👋 Welcome to *Saksham Bharti Skill Development Training Center*!\n\nReply with:\n• *COURSES* - Available skill courses\n• *ADDRESS* - Our Delhi training centers"
          );
        } else if (text === "COURSES") {
          await msg.reply(
            "🎓 *Saksham Bharti Courses:*\n• Basic & Advanced Computer / IT\n• Spoken English & Personality Development\n• Tally & Accounting\n• Retail & Office Management"
          );
        } else if (text === "ADDRESS") {
          await msg.reply(
            "📍 *Our Four Delhi Training Centers:*\n1. Vikas Nagar (VNC)\n2. Raghubir Nagar (RNC)\n3. Dwarka (SPK)\n4. Nangloi (NC)"
          );
        }
      } catch (err) {
        console.error("Auto-reply error:", err.message);
      }
    });

    waClient.on("auth_failure", async (msg) => {
      console.error("WhatsApp Authentication Failure:", msg);
      whatsappReady = false;
      latestQrDataUrl = "";
      isInitializingWA = false;
      setTimeout(
        () => initWhatsAppClient({ clearSession: true, forceRestart: true }),
        2000
      );
    });

    waClient.on("disconnected", async (reason) => {
      console.warn("WhatsApp Disconnected:", reason);
      whatsappReady = false;
      latestQrDataUrl = "";
      const shouldClear =
        String(reason || "").toUpperCase().includes("LOGOUT") ||
        String(reason || "").toUpperCase().includes("UNPAIRED");
      isInitializingWA = false;
      setTimeout(
        () => initWhatsAppClient({ clearSession: shouldClear, forceRestart: true }),
        2000
      );
    });

    await waClient.initialize();
  } catch (err) {
    console.error("WhatsApp Initialization Error:", err.message);
    whatsappReady = false;
    isInitializingWA = false;

    if (!forceBundled && foundBrowserPath) {
      console.log("Retrying WhatsApp initialization with bundled Chromium...");
      setTimeout(
        () =>
          initWhatsAppClient({
            clearSession,
            forceBundled: true,
            forceRestart: true,
          }),
        2000
      );
    }
  } finally {
    isInitializingWA = false;
  }
}

initWhatsAppClient({ clearSession: false });

// ==========================================
// 4. FAST CACHED SVG POSTER GENERATOR + REUSED PUPPETEER BROWSER
// ==========================================
function escapeXml(str) {
  return String(str || "")
    .replace(/&/g, "&")
    .replace(/</g, "<")
    .replace(/>/g, ">")
    .replace(/"/g, "");
}

let cachedEventTemplateUri = null;
function getEventTemplateDataUri() {
  if (cachedEventTemplateUri !== null) return cachedEventTemplateUri;

  const candidates = [
    path.join(__dirname, "..", "auto", "public", "event-template.png"),
    path.join(__dirname, "..", "auto", "public", "event-poster.png"),
    path.join(__dirname, "..", "auto", "public", "event-template.jpg"),
    path.join(__dirname, "..", "public", "event-template.png"),
    path.join(__dirname, "public", "event-template.png"),
  ];
  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      const ext =
        path.extname(filePath).toLowerCase() === ".jpg" ? "jpeg" : "png";
      const b64 = fs.readFileSync(filePath).toString("base64");
      cachedEventTemplateUri = `data:image/${ext};base64,${b64}`;
      return cachedEventTemplateUri;
    }
  }
  cachedEventTemplateUri = "";
  return "";
}

function buildAutoWishPosterDataUrl({
  person,
  occasionTitle,
  badgeText,
  line1,
  line2,
  venue = "",
  date = "",
  useEventTemplate = false,
  bgStart = "#312e81",
  bgMid = "#f59e0b",
  bgEnd = "#ea580c",
}) {
  const salutation = buildSalutation(person);
  const eventBg = useEventTemplate ? getEventTemplateDataUri() : "";

  if (eventBg) {
    const eventSvg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1536" viewBox="0 0 1024 1536">
        <image href="${eventBg}" x="0" y="0" width="1024" height="1536" />
        <rect x="520" y="295" width="440" height="44" rx="22" fill="#0b2545" stroke="#f59e0b" stroke-width="2.5" />
        <text x="740" y="323" text-anchor="middle" fill="#fde047" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="800">SPECIAL EVENT • ${escapeXml(badgeText)}</text>

        <text x="740" y="400" text-anchor="middle" fill="#b91c1c" font-family="Georgia, serif" font-size="44" font-weight="900">${escapeXml(occasionTitle)}</text>
        <line x1="590" y1="426" x2="890" y2="426" stroke="#d97706" stroke-width="4" />

        <text x="740" y="472" text-anchor="middle" fill="#0b2545" font-family="Georgia, serif" font-style="italic" font-size="24" font-weight="700">${escapeXml(salutation)},</text>
        <text x="740" y="525" text-anchor="middle" fill="#1e293b" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="600">${escapeXml(line1)}</text>
        <text x="740" y="560" text-anchor="middle" fill="#1e293b" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="600">${escapeXml(line2)}</text>

        ${
          date || venue
            ? `<rect x="515" y="600" width="450" height="84" rx="14" fill="rgba(255,255,255,0.92)" stroke="#1e3a8a" stroke-width="2" />
               <text x="740" y="632" text-anchor="middle" fill="#0b2545" font-family="Segoe UI, Arial, sans-serif" font-size="19" font-weight="700">${date ? `Date: ${escapeXml(date)}` : ""}</text>
               <text x="740" y="665" text-anchor="middle" fill="#0b2545" font-family="Segoe UI, Arial, sans-serif" font-size="19" font-weight="700">${venue ? `Venue: ${escapeXml(venue)}` : ""}</text>`
            : ""
        }

        <rect x="530" y="715" width="420" height="44" rx="12" fill="#facc15" />
        <text x="740" y="743" text-anchor="middle" fill="#061e42" font-family="Georgia, serif" font-style="italic" font-size="20" font-weight="800">With Best Wishes • Team Saksham Bharti</text>
      </svg>
    `.trim();

    return `data:image/svg+xml;base64,${Buffer.from(eventSvg, "utf8").toString("base64")}`;
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="720" viewBox="0 0 1200 720">
      <defs>
        <linearGradient id="sky" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${bgStart}" />
          <stop offset="55%" stop-color="${bgMid}" />
          <stop offset="100%" stop-color="${bgEnd}" />
        </linearGradient>
        <linearGradient id="gold" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fef08a" />
          <stop offset="50%" stop-color="#f59e0b" />
          <stop offset="100%" stop-color="#b45309" />
        </linearGradient>
      </defs>
      <rect width="1200" height="720" fill="url(#sky)" />
      <rect x="30" y="26" width="1140" height="668" rx="22" fill="rgba(255,255,255,0.94)" />
      <rect x="30" y="26" width="1140" height="128" rx="22" fill="#061e42" />
      <text x="600" y="78" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="40" font-weight="900">SAKSHAM BHARTI</text>
      <text x="600" y="116" text-anchor="middle" fill="#fde047" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700">Skill Development Training Center • Empowering Youth</text>

      <text x="75" y="215" fill="#061e42" font-family="Georgia, serif" font-style="italic" font-size="28" font-weight="700">${escapeXml(salutation)},</text>
      <text x="75" y="285" fill="#b91c1c" font-family="Georgia, serif" font-style="italic" font-size="50" font-weight="900">${escapeXml(occasionTitle)}</text>
      <line x1="75" y1="308" x2="540" y2="308" stroke="#eab308" stroke-width="5" />

      <text x="75" y="365" fill="#0f172a" font-family="Segoe UI, Arial, sans-serif" font-size="23" font-weight="600">${escapeXml(line1)}</text>
      <text x="75" y="405" fill="#0f172a" font-family="Segoe UI, Arial, sans-serif" font-size="23" font-weight="600">${escapeXml(line2)}</text>
      ${
        venue
          ? `<text x="75" y="448" fill="#1e3a8a" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800">Venue: ${escapeXml(venue)}</text>`
          : ""
      }

      <rect x="75" y="482" width="380" height="68" rx="14" fill="#facc15" />
      <text x="265" y="510" text-anchor="middle" fill="#061e42" font-family="Georgia, serif" font-style="italic" font-size="19" font-weight="700">With Best Wishes,</text>
      <text x="265" y="538" text-anchor="middle" fill="#061e42" font-family="Georgia, serif" font-style="italic" font-size="24" font-weight="900">Team Saksham Bharti</text>

      <rect x="815" y="210" width="315" height="310" rx="22" fill="#062356" stroke="#facc15" stroke-width="4" />
      <text x="972" y="285" text-anchor="middle" fill="#ffffff" font-family="Georgia, serif" font-style="italic" font-size="30" font-weight="700">Saksham</text>
      <text x="972" y="325" text-anchor="middle" fill="#ffffff" font-family="Georgia, serif" font-style="italic" font-size="30" font-weight="700">Greetings</text>
      <text x="972" y="415" text-anchor="middle" fill="url(#gold)" font-family="Segoe UI, Arial, sans-serif" font-size="56" font-weight="900">${escapeXml(badgeText)}</text>
      <text x="972" y="475" text-anchor="middle" fill="#fde047" font-family="Georgia, serif" font-style="italic" font-size="19" font-weight="700">Learn • Skill • Grow</text>

      <rect x="30" y="586" width="1140" height="108" rx="18" fill="#061e42" />
      <text x="600" y="624" text-anchor="middle" fill="#fde047" font-family="Georgia, serif" font-style="italic" font-size="21" font-weight="700">Our Four Training Centers</text>
      <text x="600" y="662" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="700">Vikas Nagar (VNC)  •  Raghubir Nagar (RNC)  •  Dwarka (SPK)  •  Nangloi (NC)</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;
}

let posterBrowser = null;
async function getPosterBrowser() {
  if (posterBrowser && posterBrowser.isConnected()) return posterBrowser;
  const puppeteer = (await import("puppeteer")).default;
  posterBrowser = await puppeteer.launch({
    headless: true,
    ...(foundBrowserPath ? { executablePath: foundBrowserPath } : {}),
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu"],
  });
  return posterBrowser;
}

async function ensurePngOrJpegDataUrl(dataUrl) {
  if (!dataUrl || typeof dataUrl !== "string") return "";
  if (!dataUrl.startsWith("data:image/svg+xml")) return dataUrl;

  let page = null;
  try {
    const browser = await getPosterBrowser();
    page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 720, deviceScaleFactor: 1.5 });
    await page.setContent(
      `<html><body style="margin:0;padding:0;overflow:hidden;"><img id="p" src="${dataUrl}" style="width:100%;height:auto;display:block;"/></body></html>`,
      { waitUntil: "load" }
    );
    const pngBase64 = await page.screenshot({ type: "png", encoding: "base64" });
    return `data:image/png;base64,${pngBase64}`;
  } catch (err) {
    console.error("SVG -> PNG render error:", err.message);
    return dataUrl;
  } finally {
    if (page) {
      await page.close().catch(() => {});
    }
  }
}

// ==========================================
// 5. DISPATCH & LIGHTWEIGHT DELIVERY LOGGING
// ==========================================
function appendHistoryLog(entry) {
  const history = getStore(FILES.logs, []);
  const list = Array.isArray(history) ? [...history] : [];
  list.unshift({
    id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  });
  setStore(FILES.logs, list.slice(0, 500));
}

async function dispatchToPerson({
  person,
  subject,
  messageText,
  posterBase64,
  channels,
  campaign = "Broadcast",
}) {
  const results = { whatsapp: false, email: false };
  const roleLabel = normalizeRoleKey(person.role);
  const recipientTitle = `${person.name} (${roleLabel})`;

  const normalizedPoster = await ensurePngOrJpegDataUrl(posterBase64);
  const hasValidPoster =
    typeof normalizedPoster === "string" &&
    normalizedPoster.startsWith("data:image/");

  const mimeMatch = hasValidPoster
    ? normalizedPoster.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,/)
    : null;
  const mimeType = mimeMatch ? mimeMatch[1] : "image/png";
  const fileExt = mimeType.includes("png") ? "png" : "jpg";
  const base64Data = hasValidPoster ? normalizedPoster.split(",")[1] : "";

  const tasks = [];

  if (channels?.whatsapp && person.phone) {
    tasks.push(
      (async () => {
        const digits = String(person.phone).replace(/\D/g, "").slice(-10);
        const displayPhone = digits
          ? `+91 ${digits} (WA)`
          : `${person.phone} (WA)`;

        if (whatsappReady && waClient && digits.length === 10) {
          try {
            const chatId = `91${digits}@c.us`;
            if (hasValidPoster) {
              const media = new MessageMedia(
                mimeType,
                base64Data,
                `Saksham-Bharti-Poster.${fileExt}`
              );
              await waClient.sendMessage(chatId, media, { caption: messageText });
            } else {
              await waClient.sendMessage(chatId, messageText);
            }
            results.whatsapp = true;
            console.log(`WA Sent -> ${recipientTitle} [Poster: ${hasValidPoster}]`);
            appendHistoryLog({
              recipientName: recipientTitle,
              phone: displayPhone,
              center: person.center || "Vikas Nagar (VNC)",
              campaign: hasValidPoster ? `${campaign} [Poster]` : campaign,
              message: messageText,
              hasPoster: hasValidPoster,
              status: "Sent",
            });
          } catch (err) {
            console.error(`WA Send Failed (${recipientTitle}):`, err.message);
            appendHistoryLog({
              recipientName: recipientTitle,
              phone: displayPhone,
              center: person.center || "Vikas Nagar (VNC)",
              campaign,
              message: messageText,
              hasPoster: hasValidPoster,
              status: "Failed",
              error: err.message,
            });
          }
        } else {
          appendHistoryLog({
            recipientName: recipientTitle,
            phone: displayPhone,
            center: person.center || "Vikas Nagar (VNC)",
            campaign,
            message: messageText,
            hasPoster: hasValidPoster,
            status: "Failed",
            error: whatsappReady
              ? "Invalid 10-digit mobile number"
              : "WhatsApp is disconnected",
          });
        }
      })()
    );
  }

  if (channels?.email && person.email) {
    tasks.push(
      (async () => {
        const mailSetup = getMailSetup();
        const {
          transporter,
          isApiProvider,
          apiProvider,
          apiKey,
          gmailUser,
          senderName,
        } = mailSetup;
        const displayEmail = `${person.email} (Email)`;
        const finalSubject = subject || "Warm Greetings from Saksham Bharti";

        if (transporter || isApiProvider) {
          try {
            const htmlBody = formatMessageToEmailHtml(messageText);
            const fullHtml = `
              <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 640px; margin: 0 auto; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; overflow: hidden;">
                ${
                  hasValidPoster && !isApiProvider
                    ? `<img src="cid:posterimg" alt="Saksham Bharti Poster" style="width: 100%; display: block;" />`
                    : ""
                }
                <div style="padding: 22px 24px; font-size: 15px;">
                  ${htmlBody}
                </div>
              </div>
            `;

            if (isApiProvider) {
              await sendViaApiProvider({
                apiProvider,
                apiKey,
                fromEmail: gmailUser,
                senderName,
                toEmail: person.email,
                subject: finalSubject,
                htmlContent: fullHtml,
              });
            } else {
              await transporter.sendMail({
                from: `"${senderName}" <${gmailUser}>`,
                to: person.email,
                subject: finalSubject,
                html: fullHtml,
                attachments: hasValidPoster
                  ? [
                      {
                        filename: `Saksham-Bharti-Poster.${fileExt}`,
                        content: base64Data,
                        encoding: "base64",
                        cid: "posterimg",
                      },
                    ]
                  : [],
              });
            }

            results.email = true;
            console.log(`Email Sent -> ${recipientTitle} [Poster: ${hasValidPoster}]`);
            appendHistoryLog({
              recipientName: recipientTitle,
              phone: displayEmail,
              center: person.center || "Vikas Nagar (VNC)",
              campaign: hasValidPoster ? `${campaign} [Poster]` : campaign,
              message: messageText,
              hasPoster: hasValidPoster,
              status: "Sent",
            });
          } catch (err) {
            console.error(`Email Send Failed (${recipientTitle}):`, err.message);
            appendHistoryLog({
              recipientName: recipientTitle,
              phone: displayEmail,
              center: person.center || "Vikas Nagar (VNC)",
              campaign,
              message: messageText,
              hasPoster: hasValidPoster,
              status: "Failed",
              error: err.message,
            });
          }
        } else {
          appendHistoryLog({
            recipientName: recipientTitle,
            phone: displayEmail,
            center: person.center || "Vikas Nagar (VNC)",
            campaign,
            message: messageText,
            hasPoster: hasValidPoster,
            status: "Failed",
            error: "Email is disconnected",
          });
        }
      })()
    );
  }

  await Promise.allSettled(tasks);
  return results;
}

// ==========================================
// 6. GOOGLE CALENDAR SYNC + NGO OCCASIONS + BIRTHDAY AUTO ENGINE
// ==========================================
function parseGoogleCalendarIcs(icsText) {
  const events = [];
  const blocks = String(icsText || "").split("BEGIN:VEVENT");

  for (let i = 1; i < blocks.length; i++) {
    const block = blocks[i].split("END:VEVENT")[0];
    const dtMatch = block.match(/DTSTART(?:;[^:]*)?:(\d{8})/);
    const sumMatch = block.match(/SUMMARY:(.*)/);
    if (!dtMatch || !sumMatch) continue;

    const rawDate = dtMatch[1];
    const fullDate = `${rawDate.slice(0, 4)}-${rawDate.slice(4, 6)}-${rawDate.slice(6, 8)}`;
    const monthDay = `${rawDate.slice(4, 6)}-${rawDate.slice(6, 8)}`;
    const summary = sumMatch[1].replace(/\\,/g, ",").trim();

    events.push({
      id: `gcal_${rawDate}_${summary.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
      source: "Google Calendar",
      date: fullDate,
      monthDay,
      title: summary,
      venue: "",
      badgeText: `${rawDate.slice(6, 8)}/${rawDate.slice(4, 6)}`,
      line1: `Warmest greetings on ${summary} from Saksham Bharti!`,
      line2: "Wishing you and your family joy, harmony and prosperity.",
      subject: `${summary} Greetings from Saksham Bharti!`,
      bgStart: "#1e3a8a",
      bgMid: "#f59e0b",
      bgEnd: "#ea580c",
    });
  }

  return events;
}

async function syncGoogleCalendarEvents(forceRefresh = false) {
  const cache = getStore(FILES.googleCalCache, { fetchedAt: 0, events: [] });
  const twelveHours = 12 * 60 * 60 * 1000;

  if (
    !forceRefresh &&
    Array.isArray(cache.events) &&
    cache.events.length > 0 &&
    Date.now() - Number(cache.fetchedAt || 0) < twelveHours
  ) {
    return cache.events;
  }

  try {
    const res = await fetch(GOOGLE_INDIA_HOLIDAYS_ICS);
    if (res.ok) {
      const icsText = await res.text();
      const parsed = parseGoogleCalendarIcs(icsText);
      if (parsed.length > 0) {
        setStore(FILES.googleCalCache, {
          fetchedAt: Date.now(),
          events: parsed,
        });
        return parsed;
      }
    }
  } catch (err) {
    console.warn("Google Calendar sync fallback to cached events:", err.message);
  }

  return Array.isArray(cache.events) ? cache.events : [];
}

function generateNgoOccasionCopy(name, venue, dateStr) {
  const cleanName = String(name || "Saksham Bharti Event").trim();
  const cleanVenue = String(venue || "Saksham Bharti Center").trim();
  const formattedDate = dateStr || "";

  return {
    line1: `You are cordially invited to ${cleanName} organized by Saksham Bharti.`,
    line2: formattedDate
      ? `Join us on ${formattedDate} for youth empowerment & skill excellence.`
      : "Join us to celebrate youth empowerment, learning and skill excellence.",
    venue: cleanVenue,
    subject: `Invitation: ${cleanName} (${cleanVenue}) - Saksham Bharti`,
  };
}

async function getAllCombinedOccasions(forceCalendarRefresh = false) {
  const cfg = getStore(FILES.config, {});
  const useGoogleCal = cfg.googleCalendarSync !== false;

  const googleEvents = useGoogleCal
    ? await syncGoogleCalendarEvents(forceCalendarRefresh)
    : [];

  const customRaw = getStore(FILES.occasions, []);
  const customList = Array.isArray(customRaw) ? customRaw : [];

  return [...customList, ...googleEvents];
}

function buildBirthdayRoleMessage(person) {
  const roleKey = normalizeRoleKey(person.role);
  const salutation = buildSalutation(person);

  if (roleKey === "Leader") {
    return [
      `🙏 *${salutation}*,`,
      `Warmest birthday wishes from the entire *Saksham Bharti* family! 🎂💐`,
      `May you be blessed with good health, joy, and continued strength to inspire countless lives. 🌟`,
      `Warm Regards,\n*Team Saksham Bharti* ✨`,
    ].join("\n\n");
  }
  if (roleKey === "Teacher") {
    return [
      `🙏 *${salutation}*,`,
      `Wishing you a very *Happy Birthday*! 🎂🎉`,
      `Thank you for being an inspiring mentor to our students. May this year bring you wonderful health, happiness, and success! 📚💐`,
      `Warm Regards,\n*Team Saksham Bharti* ✨`,
    ].join("\n\n");
  }
  if (roleKey === "Staff") {
    return [
      `🙏 *${salutation}*,`,
      `Warmest wishes for a very *Happy Birthday*! 🎂🎈`,
      `May your year ahead be filled with good health, happiness, and prosperity. Thank you for being a valued part of *Saksham Bharti*! 🌟`,
      `Warm Regards,\n*Team Saksham Bharti* ✨`,
    ].join("\n\n");
  }
  return [
    `👋 *${salutation}*,`,
    `Wishing you a super *Happy Birthday*! 🎂🎉🥳`,
    `May this year bring you great learning, confidence, and success in every goal you chase! 🚀✨`,
    `Best Wishes,\n*Team Saksham Bharti* 🎓`,
  ].join("\n\n");
}

function buildOccasionRoleMessage(person, occasion, activeYear) {
  const roleKey = normalizeRoleKey(person.role);
  const salutation = buildSalutation(person);
  const title = String(occasion.title || "Special Occasion").replace(
    /\{year\}/gi,
    String(activeYear)
  );
  const venueLine = occasion.venue ? `\n📍 *Venue:* ${occasion.venue}` : "";
  const dateLine = occasion.date ? `\n📅 *Date:* ${occasion.date}` : "";

  if (roleKey === "Leader") {
    return [
      `🙏 *${salutation}*,`,
      `Warmest greetings from *Saksham Bharti* on the occasion of *${title}*! ✨🌟`,
      `${occasion.line1} ${occasion.line2}${venueLine}${dateLine}`,
      `Your esteemed presence and guidance will inspire all our students and team members.`,
      `Warm Regards,\n*Team Saksham Bharti* 🇮🇳`,
    ].join("\n\n");
  }
  if (roleKey === "Teacher") {
    return [
      `🙏 *${salutation}*,`,
      `Warm greetings on *${title}*! 📚✨`,
      `${occasion.line1}${venueLine}${dateLine}`,
      `Thank you for mentoring our students and making every Saksham Bharti initiative impactful. 🌟`,
      `Warm Regards,\n*Team Saksham Bharti* 🤝`,
    ].join("\n\n");
  }
  if (roleKey === "Staff") {
    return [
      `🙏 *${salutation}*,`,
      `Greetings on *${title}*! 🎊✨`,
      `${occasion.line1}${venueLine}${dateLine}`,
      `Thank you for your dedicated coordination and support across our centers. 💼`,
      `Warm Regards,\n*Team Saksham Bharti* 🙌`,
    ].join("\n\n");
  }
  return [
    `👋 *${salutation}*,`,
    `Exciting update from *Saksham Bharti* — *${title}*! 🎉🚀`,
    `${occasion.line1}${venueLine}${dateLine}`,
    `Be present and make the most of this opportunity to learn, connect, and grow! 💡✨`,
    `Best Wishes,\n*Team Saksham Bharti* 🎓`,
  ].join("\n\n");
}

async function runAutomaticPosterWishes({ forceNow = false } = {}) {
  const cfg = getStore(FILES.config, {});
  if (!forceNow && cfg.autoPosterWishes === false) {
    return { sentCount: 0, skipped: "Auto Poster Wishes is OFF" };
  }

  const ist = getISTParts();
  const targetTime = cfg.autoWishTimeHHMM || "09:00";
  if (!forceNow && ist.timeHHMM < targetTime) {
    return { sentCount: 0, skipped: `Waiting for ${targetTime} IST` };
  }

  const contacts = getAllContacts();
  if (contacts.length === 0) {
    return { sentCount: 0, skipped: "No contacts in directory" };
  }

  const sentLedger = { ...getStore(FILES.autoWishesSent, {}) };
  const channels = cfg.autoWishChannels || { whatsapp: true, email: true };
  let sentCount = 0;

  for (const person of contacts) {
    const dobMonthDay = extractMonthDayFromDob(person.dob);
    if (!dobMonthDay || dobMonthDay !== ist.monthDay) continue;

    const dedupeKey = `bday_${ist.fullDate}_${person.id}`;
    if (sentLedger[dedupeKey]) continue;

    const posterBase64 = buildAutoWishPosterDataUrl({
      person,
      occasionTitle: "Happy Birthday!",
      badgeText: "Wishes",
      line1: "Warmest birthday wishes from the entire Saksham Bharti family!",
      line2: "May this year bring good health, happiness and bright success.",
      useEventTemplate: false,
      bgStart: "#4f46e5",
      bgMid: "#f472b6",
      bgEnd: "#f59e0b",
    });

    await dispatchToPerson({
      person,
      subject: `Warm Birthday Wishes to ${person.name} from Saksham Bharti!`,
      messageText: buildBirthdayRoleMessage(person),
      posterBase64,
      channels,
      campaign: "Auto Birthday Poster Wish",
    });

    sentLedger[dedupeKey] = new Date().toISOString();
    sentCount++;
  }

  const allOccasions = await getAllCombinedOccasions(false);
  const todaysOccasions = allOccasions.filter((o) => {
    if (o.date && o.date === ist.fullDate) return true;
    if (!o.date && o.monthDay === ist.monthDay) return true;
    if (o.repeatYearly && o.monthDay === ist.monthDay) return true;
    return false;
  });

  for (const occ of todaysOccasions) {
    const resolvedTitle = String(occ.title).replace(/\{year\}/gi, String(ist.year));
    const resolvedBadge = String(occ.badgeText || ist.year).replace(
      /\{year\}/gi,
      String(ist.year)
    );
    const resolvedSubject = String(
      occ.subject || `${resolvedTitle} - Saksham Bharti`
    ).replace(/\{year\}/gi, String(ist.year));

    const isEventOrNgoOccasion =
      occ.source === "NGO Planner" ||
      occ.templateType === "event" ||
      /aajeevika|ajivika|mahotsav/i.test(resolvedTitle);

    for (const person of contacts) {
      const dedupeKey = `occ_${ist.fullDate}_${occ.id}_${person.id}`;
      if (sentLedger[dedupeKey]) continue;

      const posterBase64 = buildAutoWishPosterDataUrl({
        person,
        occasionTitle: resolvedTitle,
        badgeText: resolvedBadge,
        line1: occ.line1,
        line2: occ.line2,
        venue: occ.venue || "",
        date: occ.date || ist.fullDate,
        useEventTemplate: isEventOrNgoOccasion,
        bgStart: occ.bgStart || "#1e3a8a",
        bgMid: occ.bgMid || "#f59e0b",
        bgEnd: occ.bgEnd || "#ea580c",
      });

      await dispatchToPerson({
        person,
        subject: resolvedSubject,
        messageText: buildOccasionRoleMessage(person, occ, ist.year),
        posterBase64,
        channels,
        campaign: `Auto Occasion Poster (${resolvedTitle})`,
      });

      sentLedger[dedupeKey] = new Date().toISOString();
      sentCount++;
    }
  }

  if (sentCount > 0) {
    setStore(FILES.autoWishesSent, sentLedger);
  }

  return { sentCount, date: ist.fullDate };
}

// ==========================================
// 7. HEALTH CHECK, AUTHENTICATION, OTP & PASSWORD RESET
// ==========================================
app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    status: "healthy",
    service: "Saksham Bharti Backend API",
    uptimeSeconds: Math.floor(process.uptime()),
    ist: getISTParts(),
  });
});

const otpStore = new Map();

function extractIdentifier(body = {}) {
  const direct =
    body.username ||
    body.email ||
    body.identifier ||
    body.loginId ||
    body.userId ||
    body.login ||
    body.loginInput ||
    body.usernameOrEmail ||
    body.emailOrUsername ||
    body.account;

  if (direct) return String(direct).trim().toLowerCase();

  for (const [key, val] of Object.entries(body)) {
    if (
      typeof val === "string" &&
      val.trim() &&
      !["password", "newpassword", "confirmpassword", "otp", "code"].includes(
        key.toLowerCase()
      )
    ) {
      return val.trim().toLowerCase();
    }
  }
  return "";
}

app.post("/api/auth/login", (req, res) => {
  const identifier = extractIdentifier(req.body);
  const password = String(req.body.password || req.body.pass || "");

  if (!identifier || !password) {
    return res
      .status(400)
      .json({ error: "Username/Email and password are required." });
  }

  const users = getStore(FILES.users, []);
  const hashed = hashPassword(password);

  const found = (Array.isArray(users) ? users : []).find(
    (u) =>
      (String(u.username || "").toLowerCase() === identifier ||
        String(u.email || "").toLowerCase() === identifier ||
        String(u.phone || "") === identifier) &&
      (u.passwordHash === hashed || u.password === password)
  );

  if (!found) {
    return res.status(401).json({ error: "Invalid username/email or password." });
  }

  const { passwordHash, password: plainPass, ...safeUser } = found;
  res.json({ ok: true, success: true, user: safeUser, ...safeUser });
});

app.post("/api/auth/register", (req, res) => {
  const fullName = String(req.body.fullName || req.body.name || "").trim();
  const username = String(req.body.username || "").trim();
  const email = String(req.body.email || "").trim();
  const phone = String(req.body.phone || "").trim();
  const center = String(req.body.center || "Vikas Nagar (VNC)").trim();
  const password = String(req.body.password || "");

  if (!fullName || !username || !password) {
    return res
      .status(400)
      .json({ error: "Full name, username, and password are required." });
  }

  const list = [...(getStore(FILES.users, []) || [])];
  const exists = list.some(
    (u) =>
      String(u.username || "").toLowerCase() === username.toLowerCase() ||
      (email && String(u.email || "").toLowerCase() === email.toLowerCase())
  );

  if (exists) {
    return res
      .status(409)
      .json({ error: "Username or email is already registered." });
  }

  const newUser = {
    id: Date.now(),
    fullName,
    username,
    email,
    phone,
    center,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  list.push(newUser);
  setStore(FILES.users, list);

  const { passwordHash, ...safeUser } = newUser;
  res.json({ ok: true, success: true, user: safeUser, ...safeUser });
});

async function handleForgotOrReset(req, res) {
  const identifier = extractIdentifier(req.body);
  const otp = String(req.body.otp || req.body.code || "").trim();
  const newPassword = String(req.body.newPassword || req.body.password || "");

  if (!identifier) {
    return res
      .status(400)
      .json({ error: "Please enter your registered Username or Email." });
  }

  const list = [...(getStore(FILES.users, []) || [])];
  const userIndex = list.findIndex(
    (u) =>
      String(u.username || "").toLowerCase() === identifier ||
      String(u.email || "").toLowerCase() === identifier ||
      String(u.phone || "") === identifier
  );

  if (userIndex === -1) {
    return res
      .status(404)
      .json({ error: "No admin account found with this Username or Email." });
  }

  const user = list[userIndex];

  if (newPassword) {
    if (otp) {
      const saved = otpStore.get(identifier);
      if (!saved || saved.otp !== otp || Date.now() > saved.expiresAt) {
        return res.status(400).json({ error: "Invalid or expired OTP." });
      }
    }

    list[userIndex].passwordHash = hashPassword(newPassword);
    setStore(FILES.users, list);
    if (user.email) otpStore.delete(String(user.email).toLowerCase());
    if (user.username) otpStore.delete(String(user.username).toLowerCase());

    return res.json({
      ok: true,
      success: true,
      message: "Password updated successfully! Please login.",
    });
  }

  if (otp) {
    const saved = otpStore.get(identifier);
    if (!saved || saved.otp !== otp || Date.now() > saved.expiresAt) {
      return res.status(400).json({ error: "Invalid or expired OTP." });
    }
    saved.verified = true;
    return res.json({ ok: true, success: true, message: "OTP verified." });
  }

  const generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
  const record = { otp: generatedOtp, expiresAt: Date.now() + 10 * 60 * 1000 };

  if (user.email) otpStore.set(String(user.email).toLowerCase(), record);
  if (user.username) otpStore.set(String(user.username).toLowerCase(), record);

  const { transporter, gmailUser } = getMailSetup();
  if (transporter && user.email) {
    try {
      await transporter.sendMail({
        from: `"Saksham Bharti Portal" <${gmailUser}>`,
        to: user.email,
        subject: "Saksham Bharti Admin - Password Reset OTP",
        html: `
          <div style="font-family: Segoe UI, Arial, sans-serif; padding: 20px; border: 1px solid #bfdbfe; border-radius: 10px; max-width: 480px;">
            <h2 style="color: #0b2545; margin-top: 0;">Password Reset Request</h2>
            <p>Hello <strong>${user.fullName || user.username}</strong>,</p>
            <p>Your 6-digit OTP to reset your Saksham Bharti Admin password is:</p>
            <div style="font-size: 26px; font-weight: bold; letter-spacing: 6px; color: #ea580c; padding: 12px 0;">
              ${generatedOtp}
            </div>
            <p style="font-size: 13px; color: #64748b;">This OTP is valid for 10 minutes.</p>
          </div>
        `,
      });
    } catch (err) {
      console.error("OTP email send warning:", err.message);
    }
  }

  res.json({
    ok: true,
    success: true,
    message: `OTP sent to ${user.email || "your registered email"}.`,
    email: user.email,
  });
}

app.post("/api/auth/forgot-password", handleForgotOrReset);
app.post("/api/auth/send-otp", handleForgotOrReset);
app.post("/api/auth/verify-otp", handleForgotOrReset);
app.post("/api/auth/reset-password", handleForgotOrReset);

// ==========================================
// 8. STATUS, EMAIL & WHATSAPP CONNECT / DISCONNECT ROUTES
// ==========================================
app.get("/api/status", (req, res) => {
  const cfg = getStore(FILES.config, {});
  const { emailConnected, gmailUser } = getMailSetup();
  const isWaConnected = Boolean(whatsappReady);
  const isEmailConnected = Boolean(emailConnected && gmailUser);

  res.json({
    whatsappReady: isWaConnected,
    waReady: isWaConnected,
    whatsappStatus: isWaConnected ? "Connected" : "Disconnected",
    qr: isWaConnected ? "" : latestQrDataUrl,
    qrCode: isWaConnected ? "" : latestQrDataUrl,
    qrImage: isWaConnected ? "" : latestQrDataUrl,
    waStatusMessage: isWaConnected ? "Connected" : "Disconnected",
    emailConfigured: isEmailConnected,
    emailConnected: isEmailConnected,
    emailStatus: isEmailConnected ? "Connected" : "Disconnected",
    email: { configured: isEmailConnected, user: gmailUser },
    gmailUser,
    connectedGmail: gmailUser,
    autoReply: cfg.autoReply !== false,
    autoPosterWishes: cfg.autoPosterWishes !== false,
    googleCalendarSync: cfg.googleCalendarSync !== false,
    autoWishTimeHHMM: cfg.autoWishTimeHHMM || "09:00",
    ist: getISTParts(),
  });
});

function handleWhatsAppDisconnect(req, res) {
  console.log("Disconnecting and removing current WhatsApp session...");
  whatsappReady = false;
  latestQrDataUrl = "";
  initWhatsAppClient({ clearSession: true, forceRestart: true });
  return res.json({
    ok: true,
    success: true,
    whatsappReady: false,
    waReady: false,
    whatsappStatus: "Disconnected",
    message: "WhatsApp removed. Generating new QR code...",
  });
}

app.post("/api/whatsapp/reconnect", (req, res) => {
  const resetAuth = req.body?.resetAuth !== false;
  initWhatsAppClient({ clearSession: resetAuth, forceRestart: true });
  res.json({ ok: true, success: true, message: "Generating new QR code..." });
});

app.post("/api/setup/disconnect-whatsapp", handleWhatsAppDisconnect);
app.post("/api/whatsapp/disconnect", handleWhatsAppDisconnect);
app.post("/api/disconnect-whatsapp", handleWhatsAppDisconnect);
app.post("/api/whatsapp/logout", handleWhatsAppDisconnect);
app.post("/api/whatsapp/remove", handleWhatsAppDisconnect);
app.post("/api/remove-whatsapp", handleWhatsAppDisconnect);
app.delete("/api/whatsapp/disconnect", handleWhatsAppDisconnect);
app.delete("/api/whatsapp", handleWhatsAppDisconnect);

async function handleEmailConnect(req, res) {
  try {
    const provider = String(req.body.provider || "gmail").trim();
    const email = String(
      req.body.email || req.body.gmailUser || req.body.gmail || req.body.user || ""
    ).trim();
    const senderName = String(req.body.senderName || "Saksham Bharti").trim();
    const appPassword = String(
      req.body.appPassword ||
        req.body.gmailAppPass ||
        req.body.gmailPass ||
        req.body.password ||
        req.body.pass ||
        ""
    );
    const smtpHost = String(req.body.smtpHost || "mail.sakshambharti.org").trim();
    const smtpPort = Number(req.body.smtpPort) || 465;
    const apiProvider = String(req.body.apiProvider || "brevo").trim();
    const apiKey = String(req.body.apiKey || "").trim();

    if (!email) {
      return res.status(400).json({
        ok: false,
        success: false,
        error: "Email address is required.",
      });
    }

    if (provider === "api_key") {
      if (!apiKey) {
        return res.status(400).json({
          ok: false,
          success: false,
          error: "API Secret Key is required.",
        });
      }

      const cfg = getStore(FILES.config, {});
      setStore(FILES.config, {
        ...cfg,
        emailProvider: "api_key",
        gmailUser: email,
        senderName,
        apiProvider,
        emailApiKey: apiKey,
        emailConnected: true,
      });
      resetMailTransporter();

      return res.status(200).json({
        ok: true,
        success: true,
        gmailUser: email,
        connectedGmail: email,
        emailConnected: true,
        emailStatus: "Connected",
        message: "Domain Email API connected successfully!",
      });
    }

    if (!appPassword) {
      return res.status(400).json({
        ok: false,
        success: false,
        error: "App Password or SMTP Password is required.",
      });
    }

    const cleanPassword =
      provider === "gmail"
        ? appPassword.replace(/\s+/g, "").trim()
        : appPassword.trim();

    const testTransporter = nodemailer.createTransport(
      buildTransportConfig({
        provider,
        user: email,
        pass: cleanPassword,
        smtpHost,
        smtpPort,
      })
    );

    await testTransporter.verify();
    testTransporter.close();

    const cfg = getStore(FILES.config, {});
    setStore(FILES.config, {
      ...cfg,
      emailProvider: provider,
      gmailUser: email,
      senderName,
      gmailAppPass: cleanPassword,
      smtpHost,
      smtpPort,
      emailConnected: true,
    });
    resetMailTransporter();

    console.log(`Email (${provider}) verified and connected:`, email);
    return res.status(200).json({
      ok: true,
      success: true,
      gmailUser: email,
      connectedGmail: email,
      emailConnected: true,
      emailStatus: "Connected",
      message: "Email verified and connected successfully!",
    });
  } catch (error) {
    console.error("Email SMTP Verify Error:", error);
    const isAuthError = error.code === "EAUTH" || error.responseCode === 535;
    const msg = isAuthError
      ? "Authentication failed. For Gmail, use a 16-letter Google App Password (not your normal Gmail password)."
      : `SMTP connection failed: ${error.message}`;

    return res.status(isAuthError ? 401 : 500).json({
      ok: false,
      success: false,
      error: msg,
      message: msg,
    });
  }
}

app.post("/api/settings/email", handleEmailConnect);
app.post("/api/setup/email", handleEmailConnect);
app.post("/api/connect-gmail", handleEmailConnect);
app.post("/api/email/connect", handleEmailConnect);
app.post("/api/email/setup", handleEmailConnect);
app.post("/api/gmail/connect", handleEmailConnect);
app.post("/api/config/email", handleEmailConnect);

function handleEmailDisconnect(req, res) {
  console.log("Disconnecting and removing current Email account...");
  const cfg = getStore(FILES.config, {});
  setStore(FILES.config, {
    ...cfg,
    emailProvider: "gmail",
    gmailUser: "",
    gmailAppPass: "",
    emailApiKey: "",
    emailConnected: false,
  });
  resetMailTransporter();

  return res.json({
    ok: true,
    success: true,
    gmailUser: "",
    connectedGmail: "",
    emailConnected: false,
    emailStatus: "Disconnected",
    message: "Email disconnected successfully!",
  });
}

app.post("/api/settings/disconnect-email", handleEmailDisconnect);
app.post("/api/setup/disconnect-email", handleEmailDisconnect);
app.post("/api/email/disconnect", handleEmailDisconnect);
app.post("/api/disconnect-gmail", handleEmailDisconnect);
app.post("/api/gmail/disconnect", handleEmailDisconnect);
app.post("/api/email/remove", handleEmailDisconnect);
app.post("/api/remove-gmail", handleEmailDisconnect);
app.post("/api/gmail/remove", handleEmailDisconnect);
app.delete("/api/email/disconnect", handleEmailDisconnect);
app.delete("/api/gmail", handleEmailDisconnect);
app.delete("/api/email", handleEmailDisconnect);

app.post(["/api/bot/toggle", "/api/settings/auto-reply"], (req, res) => {
  const cfg = getStore(FILES.config, {});
  const autoReply =
    typeof req.body.enabled === "boolean"
      ? req.body.enabled
      : Boolean(req.body.autoReply);
  setStore(FILES.config, { ...cfg, autoReply });
  res.json({ ok: true, autoReply });
});

app.post(["/api/auto-wishes/toggle", "/api/settings/auto-wishes"], (req, res) => {
  const cfg = getStore(FILES.config, {});
  const autoPosterWishes =
    typeof req.body.enabled === "boolean"
      ? req.body.enabled
      : Boolean(req.body.autoPosterWishes);
  const googleCalendarSync =
    typeof req.body.googleCalendarSync === "boolean"
      ? req.body.googleCalendarSync
      : cfg.googleCalendarSync !== false;
  const autoWishTimeHHMM =
    req.body.autoWishTimeHHMM || cfg.autoWishTimeHHMM || "09:00";

  setStore(FILES.config, {
    ...cfg,
    autoPosterWishes,
    googleCalendarSync,
    autoWishTimeHHMM,
  });
  res.json({ ok: true, autoPosterWishes, googleCalendarSync, autoWishTimeHHMM });
});

app.post("/api/auto-wishes/run-now", async (req, res) => {
  try {
    await syncGoogleCalendarEvents(true);
    const result = await runAutomaticPosterWishes({ forceNow: true });
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 9. NGO OCCASIONS ROUTES
// ==========================================
app.get("/api/occasions", async (req, res) => {
  const all = await getAllCombinedOccasions(false);
  res.json(all);
});

app.post("/api/occasions", (req, res) => {
  const title = String(req.body.title || req.body.name || "").trim();
  const date = String(req.body.date || "").trim();
  const venue = String(req.body.venue || "").trim();
  const repeatYearly = Boolean(req.body.repeatYearly);

  if (!title || !date) {
    return res
      .status(400)
      .json({ error: "Occasion name and date are required." });
  }

  const monthDay = extractMonthDayFromDob(date);
  const generated = generateNgoOccasionCopy(title, venue, date);
  const existing = [...(getStore(FILES.occasions, []) || [])];

  const newOccasion = {
    id: `ngo_${Date.now()}`,
    source: "NGO Planner",
    templateType: "event",
    title,
    date,
    monthDay,
    venue: generated.venue,
    repeatYearly,
    badgeText: monthDay ? monthDay.split("-").reverse().join("/") : "Event",
    line1: generated.line1,
    line2: generated.line2,
    subject: generated.subject,
    bgStart: "#1e2a78",
    bgMid: "#f59e0b",
    bgEnd: "#ea580c",
    createdAt: new Date().toISOString(),
  };

  existing.unshift(newOccasion);
  setStore(FILES.occasions, existing);
  res.json({ ok: true, occasion: newOccasion });
});

app.delete("/api/occasions/:id", (req, res) => {
  const targetId = String(req.params.id);
  const list = getStore(FILES.occasions, []);
  const next = (Array.isArray(list) ? list : []).filter(
    (o) => String(o.id) !== targetId
  );
  setStore(FILES.occasions, next);
  res.json({ ok: true });
});

app.post("/api/occasions/sync", (req, res) => {
  const incoming = req.body.occasions;
  if (Array.isArray(incoming)) {
    setStore(FILES.occasions, incoming);
  }
  res.json({ ok: true, count: (incoming || []).length });
});

// ==========================================
// 10. MEMBER DIRECTORY CRUD ROUTES
// ==========================================
app.get("/api/contacts", (req, res) => {
  res.json(getAllContacts());
});

app.post("/api/contacts", (req, res) => {
  const contacts = getAllContacts();
  const newContact = normalizeContact({
    id: Date.now(),
    name: req.body.name,
    phone: req.body.phone,
    email: req.body.email || "",
    role: req.body.role || "Students",
    gender: req.body.gender || "Male",
    center: req.body.center || "Vikas Nagar (VNC)",
    courseOrDept: req.body.courseOrDept || "",
    dob: req.body.dob || "",
    createdAt: new Date().toISOString(),
  });
  contacts.unshift(newContact);
  setStore(FILES.contacts, contacts);
  res.json(newContact);
});

app.post("/api/contacts/bulk", (req, res) => {
  const incoming = Array.isArray(req.body.contacts) ? req.body.contacts : [];
  const contacts = getAllContacts();
  const formatted = incoming.map((item, idx) =>
    normalizeContact(
      { ...item, id: Date.now() + idx, createdAt: new Date().toISOString() },
      idx
    )
  );
  setStore(FILES.contacts, [...formatted, ...contacts]);
  res.json({ ok: true, count: formatted.length });
});

app.put("/api/contacts/:id", (req, res) => {
  const targetId = String(req.params.id);
  const contacts = getAllContacts();
  let updatedMember = null;

  const next = contacts.map((c) => {
    if (String(c.id) === targetId) {
      updatedMember = normalizeContact({ ...c, ...req.body, id: c.id });
      return updatedMember;
    }
    return c;
  });

  setStore(FILES.contacts, next);
  res.json(updatedMember || req.body);
});

app.delete("/api/contacts/:id", (req, res) => {
  const targetId = String(req.params.id);
  const contacts = getAllContacts().filter((c) => String(c.id) !== targetId);
  setStore(FILES.contacts, contacts);
  res.json({ ok: true });
});

// ==========================================
// 11. NON-BLOCKING BACKGROUND DISPATCH, SCHEDULE & LOGS
// ==========================================
app.post(["/api/send", "/api/send-now"], (req, res) => {
  const {
    recipients = [],
    messageTemplate,
    message,
    roleMessages,
    subject,
    channels,
    campaignName,
    payload = {},
    posterImage,
  } = req.body;

  const activeYear = new Date().getFullYear();
  const resolvedRoleMessages = roleMessages || payload.roleMessages || {};
  const resolvedSubject = subject || payload.subject || "Greetings from Saksham Bharti";
  const resolvedChannels = channels || payload.channels || { whatsapp: true, email: true };
  const resolvedCampaign = campaignName || payload.campaignName || "Manual Broadcast";
  const resolvedTemplate = messageTemplate || message || "";
  const resolvedPoster =
    posterImage ||
    req.body.poster ||
    req.body.image ||
    payload.posterImage ||
    payload.poster ||
    payload.image ||
    "";

  res.json({ ok: true, dispatched: recipients.length, queued: true });

  (async () => {
    for (const person of recipients) {
      const roleKey = normalizeRoleKey(person.role);
      const tpl = resolvedRoleMessages?.[roleKey] || resolvedTemplate;
      const msg = formatMessageForPerson(tpl, person, activeYear);

      await dispatchToPerson({
        person,
        subject: resolvedSubject,
        messageText: msg,
        posterBase64: person.posterImage || person.poster || resolvedPoster,
        channels: resolvedChannels,
        campaign: resolvedCampaign,
      });

      if (recipients.length > 1) {
        await new Promise((r) => setTimeout(r, 200));
      }
    }
  })().catch((err) => console.error("Background dispatch error:", err.message));
});

app.get("/api/schedules", (req, res) => {
  const s1 = getStore(FILES.schedules, []);
  const s2 = getStore(FILES.scheduledJobs, []);
  const combined = [
    ...(Array.isArray(s2) ? s2 : []),
    ...(Array.isArray(s1) ? s1 : []),
  ];
  const lightweight = combined.map(({ posterImage: _ignore, ...rest }) => rest);
  res.json(lightweight);
});

app.post(["/api/schedule", "/api/schedules"], (req, res) => {
  const {
    recipients = [],
    messageTemplate,
    message,
    roleMessages,
    subject,
    channels,
    campaignName,
    sendAt,
    payload = {},
    posterImage,
  } = req.body;

  const list = [...(getStore(FILES.scheduledJobs, []) || [])];
  const resolvedPoster =
    posterImage ||
    req.body.poster ||
    req.body.image ||
    payload.posterImage ||
    payload.poster ||
    payload.image ||
    "";
  const compactRecipients = recipients.map(
    ({ posterImage: _ignore, ...rest }) => rest
  );

  const newJob = {
    id: `job_${Date.now()}`,
    status: "pending",
    sendAt,
    recipients: compactRecipients,
    messageTemplate: messageTemplate || message || "",
    roleMessages: roleMessages || payload.roleMessages || {},
    subject: subject || payload.subject || "Greetings from Saksham Bharti",
    campaignName: campaignName || payload.campaignName || "Scheduled Campaign",
    posterImage: resolvedPoster,
    channels: channels || payload.channels || { whatsapp: true, email: true },
  };
  list.unshift(newJob);
  setStore(FILES.scheduledJobs, list);

  const { posterImage: _ignore, ...safeJob } = newJob;
  res.json({ ok: true, job: safeJob });
});

app.get("/api/logs", (req, res) => {
  const history = getStore(FILES.logs, []);
  res.json(Array.isArray(history) ? history : []);
});

app.delete("/api/logs", (req, res) => {
  setStore(FILES.logs, []);
  res.json({ ok: true });
});

app.post("/api/logs/clear", (req, res) => {
  setStore(FILES.logs, []);
  res.json({ ok: true });
});

// ==========================================
// 12. SCHEDULER LOOP & SINGLE-SERVER FRONTEND HOSTING
// ==========================================
async function processScheduledCampaigns() {
  for (const file of [FILES.scheduledJobs, FILES.schedules]) {
    const jobs = getStore(file, []);
    if (!Array.isArray(jobs) || jobs.length === 0) continue;

    const now = Date.now();
    let updated = false;

    for (const job of jobs) {
      if (job.status === "pending" && new Date(job.sendAt).getTime() <= now) {
        job.status = "processing";
        updated = true;

        for (const person of job.recipients || []) {
          const roleKey = normalizeRoleKey(person.role);
          const tpl =
            job.roleMessages?.[roleKey] || job.messageTemplate || job.message;
          const msg = formatMessageForPerson(tpl, person, new Date().getFullYear());

          await dispatchToPerson({
            person,
            subject: job.subject,
            messageText: msg,
            posterBase64: person.posterImage || job.posterImage || "",
            channels: job.channels || { whatsapp: true, email: true },
            campaign: `${job.campaignName || "Scheduled"} (Auto)`,
          });
        }
        job.status = "sent";
      }
    }

    if (updated) {
      setStore(file, jobs);
    }
  }
}

syncGoogleCalendarEvents(false).catch(() => {});

setInterval(() => {
  processScheduledCampaigns().catch((e) => console.error("Scheduler error:", e));
  runAutomaticPosterWishes({ forceNow: false }).catch((e) =>
    console.error("Auto Poster Wishes error:", e)
  );
}, 60 * 1000);

// JSON 404 Handler for unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({
    ok: false,
    error: `API route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Serve React/Vite Frontend (Single Server Setup)
const frontendDistCandidates = [
  path.join(__dirname, "dist"),
  path.join(__dirname, "..", "dist"),
  path.join(__dirname, "..", "auto", "dist"),
  path.join(__dirname, "..", "frontend", "dist"),
];

const frontendDistPath = frontendDistCandidates.find((p) =>
  fs.existsSync(path.join(p, "index.html"))
);

if (frontendDistPath) {
  console.log("Serving React Frontend from:", frontendDistPath);
  app.use(express.static(frontendDistPath));

  app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(frontendDistPath, "index.html"));
  });
} else {
  console.warn(
    "Frontend dist folder not found! Run `npm run build` in your React project."
  );
  app.get("/", (req, res) => {
    res.json({
      ok: true,
      service: "Saksham Bharti Backend API",
      uptimeSeconds: Math.floor(process.uptime()),
      ist: getISTParts(),
    });
  });
}

// Global Error Handler
app.use((err, req, res, _next) => {
  console.error("Unhandled Server Error:", err);
  res.status(500).json({ ok: false, error: err.message || "Internal Server Error" });
});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`Saksham Bharti Server running on http://localhost:${PORT}`);
});

async function shutdownGracefully(signal) {
  console.log(`\nReceived ${signal}. Flushing data & closing browsers cleanly...`);
  flushAllPendingWritesSync();
  resetMailTransporter();
  if (posterBrowser) {
    await posterBrowser.close().catch(() => {});
  }
  if (waClient) {
    try {
      await waClient.destroy();
    } catch {
      // Ignore
    }
  }
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 4000);
}

process.on("SIGINT", () => shutdownGracefully("SIGINT"));
process.on("SIGTERM", () => shutdownGracefully("SIGTERM"));