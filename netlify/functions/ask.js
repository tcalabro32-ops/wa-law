// Netlify function: the only place the Venice API key lives.
// Requires VENICE_KEY in the environment (Netlify env vars, or a local .env).
// Optional ALLOWED_ORIGINS: comma-separated origins. Unset = any origin allowed.

const VENICE_URL = "https://api.venice.ai/api/v1/chat/completions";
const MODEL = "venice-uncensored";
const TEMPERATURE = 0.2;

const MAX_QUESTION = 600;
const MAX_CONTEXT = 60000;
const RATE_LIMIT = 20; // requests per window per client
const RATE_WINDOW_MS = 60_000;

// Best effort only: unset between cold starts, and per instance, not global.
const hits = new Map();

const SYSTEM =
  "You answer questions about Western Australian law using only the quoted provisions supplied. " +
  "Name the section for every point. Plain English. Say when the provisions do not cover it. " +
  "End with one practical next step. General information, not legal advice.";

const fail = (status, error) => ({
  statusCode: status,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ error }),
});

const LOCAL = ["localhost", "127.0.0.1"];

const originAllowed = (event) => {
  const allow = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (allow.length === 0) return true;

  const origin = event.headers.origin || event.headers.Origin;
  if (origin) {
    if (allow.includes(origin)) return true;
    return LOCAL.some((h) => origin.includes(h));
  }

  // curl and other non-browser callers send no Origin. Fall back to Referer.
  const referer = event.headers.referer || event.headers.Referer || "";
  if (!referer) return true;
  return allow.some((o) => referer.startsWith(o)) || LOCAL.some((h) => referer.includes(h));
};

const rateLimited = (event) => {
  const ip = event.headers["x-nf-client-connection-ip"] || "unknown";
  const now = Date.now();
  const entry = hits.get(ip);

  if (!entry || now > entry.reset) {
    hits.set(ip, { count: 1, reset: now + RATE_WINDOW_MS });
    if (hits.size > 5000) {
      for (const [k, v] of hits) if (now > v.reset) hits.delete(k);
    }
    return false;
  }

  entry.count += 1;
  return entry.count > RATE_LIMIT;
};

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: { "Content-Type": "application/json", Allow: "POST" },
      body: JSON.stringify({ error: "Method not allowed" }),
    };
  }

  if (!originAllowed(event)) return fail(403, "Origin not allowed");

  if (rateLimited(event)) {
    return {
      statusCode: 429,
      headers: { "Content-Type": "application/json", "Retry-After": "60" },
      body: JSON.stringify({ error: "Too many requests, wait a minute" }),
    };
  }

  const key = process.env.VENICE_KEY;
  if (!key) return fail(500, "VENICE_KEY is not configured");

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch {
    return fail(400, "Invalid JSON body");
  }

  let messages;

  // Preferred shape: {question, context}. The pane sends both, the prompt lives here.
  if (typeof payload.question === "string" && payload.question.trim()) {
    const question = payload.question.trim();
    if (question.length > MAX_QUESTION) return fail(400, "Question too long");

    const context = typeof payload.context === "string" ? payload.context : "";
    if (context.length > MAX_CONTEXT) return fail(400, "Context too long");

    messages = [
      { role: "system", content: SYSTEM },
      { role: "user", content: "Provisions:\n" + context + "\n\nQuestion: " + question },
    ];
  } else if (Array.isArray(payload.messages) && payload.messages.length) {
    messages = payload.messages;
  } else if (typeof payload.prompt === "string" && payload.prompt.trim()) {
    messages = [
      { role: "system", content: SYSTEM },
      { role: "user", content: payload.prompt.trim() },
    ];
  } else {
    return fail(400, "Provide question + context, messages[], or prompt");
  }

  try {
    const res = await fetch(VENICE_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model: MODEL, messages, temperature: TEMPERATURE }),
    });

    return {
      statusCode: res.status,
      headers: { "Content-Type": "application/json" },
      body: await res.text(),
    };
  } catch (err) {
    return fail(502, "Upstream request failed: " + err.message);
  }
};
