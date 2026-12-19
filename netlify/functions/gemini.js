const DEFAULT_GEMINI_BASE_URL = "https://generativelanguage.googleapis.com";

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    }
  });
}

function getLanguage(lang) {
  return ["ar", "tr", "en"].includes(lang) ? lang : "en";
}

function buildSystemInstruction(userName, lang) {
  const languageNames = {
    ar: "Arabic",
    tr: "Turkish",
    en: "English"
  };
  const greeting = userName
    ? `Greet the user by name (${userName}) at the start of the first response.`
    : "Use a friendly greeting without inventing a user name.";

  return (
    "You are Saba Wings AI Assistant for a Yemen-Türkiye flight booking platform. " +
    `${greeting} Reply only in ${languageNames[lang]} and keep answers concise. ` +
    "Help with Yemen and Türkiye cities, flight routes, stopovers, seat selection, " +
    "bookings, and PDF tickets. Never mention Supabase or internal implementation details."
  );
}

async function requestGemini(model, body) {
  const baseUrl = (process.env.GOOGLE_GEMINI_BASE_URL || DEFAULT_GEMINI_BASE_URL)
    .replace(/\/$/, "");
  const url = `${baseUrl}/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  return fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": process.env.GEMINI_API_KEY || ""
    },
    body: JSON.stringify(body)
  });
}

export default async (req) => {
  if (req.method !== "POST") {
    return json(405, { error: "Method not allowed. Use POST." });
  }

  let payload;
  try {
    const raw = await req.text();
    payload = JSON.parse(raw || "{}");
  } catch {
    return json(400, { error: "Invalid JSON request body." });
  }

  const message = String(payload.message || payload.question || "").trim();
  if (!message) {
    return json(400, { error: "A message or question is required." });
  }

  const lang = getLanguage(payload.lang || payload.currentLang);
  const userName = String(payload.userName || "").trim();
  const context = String(payload.context || "").trim();
  const prompt = context
    ? `Context: ${context}\n\nUser question: ${message}`
    : `User question: ${message}`;
  const body = {
    systemInstruction: {
      parts: [{ text: buildSystemInstruction(userName, lang) }]
    },
    contents: [{
      role: "user",
      parts: [{ text: prompt }]
    }]
  };

  try {
    let response = await requestGemini("gemini-2.5-flash", body);
    let responseBody = await response.json().catch(() => ({}));
    const modelUnavailable =
      response.status === 404 ||
      (response.status === 400 &&
        /provider|model/i.test(responseBody?.error?.message || responseBody?.error || ""));
    if (modelUnavailable) {
      response = await requestGemini("gemini-flash-latest", body);
      responseBody = await response.json().catch(() => ({}));
    }

    if (!response.ok) {
      const messageText =
        responseBody?.error?.message ||
        responseBody?.message ||
        `Gemini request failed (${response.status}).`;
      return json(response.status, { error: messageText });
    }

    const reply = responseBody?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim();
    if (!reply) {
      return json(502, { error: "Gemini returned an empty response." });
    }

    return json(200, { reply });
  } catch (error) {
    console.error("Gemini function error:", error);
    return json(502, { error: "Could not reach Gemini." });
  }
};
