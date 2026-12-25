// Netlify function: the only place the Venice API key lives.
// Requires VENICE_KEY in the environment (Netlify env vars, or a local .env).
// Optional ALLOWED_ORIGINS: comma-separated origins. Unset = any origin allowed.

import { getDatabase } from "@netlify/database";

const VENICE_URL = "https://api.venice.ai/api/v1/chat/completions";
const MODEL = "venice-uncensored";
const TEMPERATURE = 0.2;

const MAX_QUESTION = 600;
const MAX_CONTEXT = 60000;
const RATE_LIMIT = 20; // requests per window per client, window is 60 seconds in the SQL below

const db = getDatabase();

// Only used when the database is unreachable, so Ask still answers. Not shared between instances.
const fallbackHits = new Map();

const SYSTEM =
  "You answer questions about Western Australian law using only the quoted provisions supplied. " +
  "Name the section for every point. Plain English. Say when the provisions do not cover it. " +
  "End with one practical next step. General information, not legal advice.";

const fail = (status, error, extra = {}) => Response.json({ error }, { status, headers: extra });

const LOCAL = ["localhost", "127.0.0.1"];

const originAllowed = (req) => {
  const allow = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (allow.length === 0) return true;

  const origin = req.headers.get("origin");
  if (origin) return allow.includes(origin) || LOCAL.some((h) => origin.includes(h));

  // curl and other non-browser callers send no Origin. Fall back to Referer.
  const referer = req.headers.get("referer") || "";
  if (!referer) return true;
  return allow.some((o) => referer.startsWith(o)) || LOCAL.some((h) => referer.includes(h));
};

const countFallback = (key) => {
  const now = Date.now();
  const entry = fallbackHits.get(key);
  if (!entry || now > entry.reset) {
    fallbackHits.set(key, { count: 1, reset: now + 60_000 });
    return 1;
  }
  entry.count += 1;
  return entry.count;
};

// One atomic statement: increment, or restart the window if it has expired.
const countHit = async (key) => {
  try {
    const [row] = await db.sql`
      INSERT INTO rate_limit (client_key) VALUES (${key})
      ON CONFLICT (client_key) DO UPDATE SET
        count = CASE
          WHEN rate_limit.window_start < now() - interval '60 seconds' THEN 1
          ELSE rate_limit.count + 1
        END,
        window_start = CASE
          WHEN rate_limit.window_start < now() - interval '60 seconds' THEN now()
          ELSE rate_limit.window_start
        END
      RETURNING count`;

    const hit = Number(row.count);

    // Cheap housekeeping: once per new window, drop rows nobody has touched for a day.
    if (hit === 1) {
      Promise.resolve(
        db.sql`DELETE FROM rate_limit WHERE window_start < now() - interval '1 day'`,
      ).catch(() => {});
    }

    return hit;
  } catch (err) {
    console.error("rate limit db failed, using fallback:", err.stack || err.message);
    return countFallback(key);
  }
};

export default async (req) => {
  if (req.method !== "POST") return fail(405, "Method not allowed", { Allow: "POST" });

  if (!originAllowed(req)) return fail(403, "Origin not allowed");

  const client =
    req.headers.get("x-nf-client-connection-ip") ||
    (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    "unknown";

  const hits = await countHit(client);
  if (hits > RATE_LIMIT) return fail(429, "Too many requests, wait a minute", { "Retry-After": "60" });

  const key = process.env.VENICE_KEY;
  if (!key) return fail(500, "VENICE_KEY is not configured");

  let payload;
  try {
    payload = await req.json();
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

    return new Response(await res.text(), {
      status: res.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return fail(502, "Upstream request failed: " + err.message);
  }
};
