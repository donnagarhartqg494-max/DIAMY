import { NextRequest } from "next/server";

export const runtime = "nodejs";

const GROQ_URL = "https://api.groq.com/openai/v1";
const DEFAULT_MODEL = "openai/gpt-oss-120b";
const ALLOWED_MODELS = new Set(["openai/gpt-oss-120b", "openai/gpt-oss-20b"]);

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

    // Old deployed browser tabs may still send the retired Llama model ID.
    // Normalize it server-side so they cannot trigger model_not_found.
    const requestedModel = typeof model === "string" ? model : DEFAULT_MODEL;
    const selectedModel = ALLOWED_MODELS.has(requestedModel)
      ? requestedModel
      : DEFAULT_MODEL;

    const upstream = await fetch(`${GROQ_URL}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: selectedModel,
        stream: true,
        messages: [
          { role: "system", content: "Ты DIAMY — дружелюбный русскоязычный ИИ-помощник DIAMOND AI. Отвечай ясно и полезно." },
          ...messages,
        ],
      }),
    });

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