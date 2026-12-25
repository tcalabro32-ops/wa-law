// Netlify function: the only place the Venice API key lives.
// Requires VENICE_KEY in the environment (Netlify env vars, or a local .env).

const VENICE_URL = "https://api.venice.ai/api/v1/chat/completions";
const MODEL = "venice-uncensored";
const TEMPERATURE = 0.2;

const SYSTEM =
  "You answer questions about Western Australian law using only the quoted provisions supplied. " +
  "Name the section for every point. Plain English. Say when the provisions do not cover it. " +
  "End with one practical next step. General information, not legal advice.";

const fail = (status, error) => ({
  statusCode: status,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ error }),
});

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: { "Content-Type": "application/json", Allow: "POST" },
      body: JSON.stringify({ error: "Method not allowed" }),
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
    const context = typeof payload.context === "string" ? payload.context : "";
    messages = [
      { role: "system", content: SYSTEM },
      {
        role: "user",
        content: "Provisions:\n" + context + "\n\nQuestion: " + payload.question.trim(),
      },
    ];
  } else if (Array.isArray(payload.messages) && payload.messages.length) {
    messages = payload.messages;
  } else if (typeof payload.prompt === "string" && payload.prompt.trim()) {
    messages = [
      { role: "system", content: SYSTEM },
      { role: "user", content: payload.prompt },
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
