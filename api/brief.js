// Vercel serverless function: receives the project brief from /hire/ and
// forwards it to Telegram. Needs two environment variables in Vercel:
//   TELEGRAM_BOT_TOKEN  token from @BotFather
//   TELEGRAM_CHAT_ID    your chat id with that bot
// The message is sent as plain text (no parse_mode) so visitor input can't
// inject formatting or links.

const LIMITS = {
  name: 120,
  email: 200,
  company: 160,
  type: 60,
  budget: 60,
  timeline: 60,
  links: 600,
  message: 4000,
  lang: 5,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Humans take a while to fill in the form; bots post instantly.
const MIN_FILL_MS = 3000;

function clean(value, max) {
  if (typeof value !== "string") return "";
  return value.replace(/\u0000/g, "").trim().slice(0, max);
}

function validate(body) {
  const data = {};
  for (const [key, max] of Object.entries(LIMITS)) data[key] = clean(body[key], max);

  const errors = [];
  if (!data.name) errors.push("name");
  if (!EMAIL_RE.test(data.email)) errors.push("email");
  if (data.message.length < 20) errors.push("message");
  return { data, errors };
}

function format(d) {
  const fields = [
    ["Name", d.name],
    ["Email", d.email],
    ["Company", d.company],
    ["Type", d.type],
    ["Budget", d.budget],
    ["Timeline", d.timeline],
    ["Links", d.links],
    ["Page language", d.lang],
  ]
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`);
  return ["New project brief from salehtz.ir", fields.join("\n"), d.message].join("\n\n");
}

async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "method" });
  }

  const body = typeof req.body === "string" ? safeJson(req.body) : req.body || {};

  // Spam traps: a hidden field real visitors never fill, and a minimum fill time.
  // The browser measures the fill time itself, so the visitor's clock being off
  // can't make a real brief look like spam.
  const elapsed = Number(body.elapsed);
  if (body.website || !(elapsed >= MIN_FILL_MS)) {
    return res.status(200).json({ ok: true });
  }

  const { data, errors } = validate(body);
  if (errors.length) return res.status(400).json({ ok: false, error: "invalid", fields: errors });

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return res.status(500).json({ ok: false, error: "not_configured" });

  try {
    const tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: format(data), disable_web_page_preview: true }),
    });
    if (!tg.ok) return res.status(502).json({ ok: false, error: "delivery" });
  } catch {
    return res.status(502).json({ ok: false, error: "delivery" });
  }

  return res.status(200).json({ ok: true });
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

module.exports = handler;
module.exports._test = { validate, format, clean };
