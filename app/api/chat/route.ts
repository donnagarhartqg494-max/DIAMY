import { NextRequest } from "next/server";

export const runtime = "nodejs";

const GROQ_URL = "https://api.groq.com/openai/v1";
const DEFAULT_MODEL = "openai/gpt-oss-120b";
const FALLBACK_MODEL = "openai/gpt-oss-20b";
const ALLOWED_MODELS = new Set([DEFAULT_MODEL, FALLBACK_MODEL]);

async function requestGroq(apiKey: string, model: string, messages: unknown[]) {
  return fetch(`${GROQ_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      stream: true,
      messages: [
        { role: "system", content: "Ты DIAMY — дружелюбный русскоязычный ИИ-помощник DIAMOND AI. Отвечай ясно и полезно." },
        ...messages,
      ],
    }),
  });
}

export async function POST(req: NextRequest) {
  try {
    const { provider = "groq", model, messages } = await req.json();

    if (provider !== "groq") {
      return Response.json({ error: "Сейчас доступен только Groq." }, { status: 400 });
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return Response.json({ error: "Не задан GROQ_API_KEY в Vercel → Settings → Environment Variables." }, { status: 503 });
    }

    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 80) {
      return Response.json({ error: "Некорректная история сообщений." }, { status: 400 });
    }

    const requested = typeof model === "string" ? model : DEFAULT_MODEL;
    const selected = ALLOWED_MODELS.has(requested) ? requested : DEFAULT_MODEL;

    let upstream = await requestGroq(apiKey, selected, messages);

    // If the account cannot access the selected model, retry once with the
    // smaller supported GPT-OSS model instead of returning model_not_found.
    if (!upstream.ok && (upstream.status === 400 || upstream.status === 404)) {
      const errorText = await upstream.clone().text();
      if (errorText.includes("model_not_found") || errorText.includes("does not exist") || errorText.includes("do not have access")) {
        const fallback = selected === FALLBACK_MODEL ? DEFAULT_MODEL : FALLBACK_MODEL;
        upstream = await requestGroq(apiKey, fallback, messages);
      }
    }

    if (!upstream.ok) {
      const details = await upstream.text();
      return Response.json({ error: "Groq API: " + details.slice(0, 500) }, { status: upstream.status });
    }

    return new Response(upstream.body, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Внутренняя ошибка сервера." },
      { status: 500 },
    );
  }
}