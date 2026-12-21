# DIAMOND AI WEB — DIAMY

Next.js 15 multi-provider AI chat starter for Vercel. Dark/cyan responsive UI, DIAMY mascot emotion, streaming chat and provider/model selector.

Providers: OpenAI, Groq, DeepSeek, OpenRouter and Together AI. Add API keys as server-only Vercel Environment Variables. Never use NEXT_PUBLIC_ for secrets.

Run locally: npm install; copy .env.example to .env.local; add provider keys; npm run dev.

Deploy: import this private GitHub repository at https://vercel.com/new, select Next.js, add API keys and deploy. Cloud DIAMOND ID, cloud chat history, file analysis, image generation and voice features are not yet wired in this starter. API usage is billed separately by each provider.