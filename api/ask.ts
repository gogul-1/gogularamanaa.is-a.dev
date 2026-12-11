// Vercel Function: POST /api/ask {q, mode} → {found, answer, sources}.
// Needs GEMINI_API_KEY in the Vercel project's environment variables (optional GEMINI_MODEL, GEMINI_FALLBACK_MODEL).
// The site falls back to its scripted answers whenever this returns an error.
import { askWithFallback, rateLimiter, validQuestion, DEFAULT_MODEL, FALLBACK_MODEL, type Mode } from '../src/lib/ask.js';

declare const process: { env: Record<string, string | undefined> };
const allow = rateLimiter();
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export default {
  async fetch(request: Request) {
    if (request.method !== 'POST') return json({ error: 'method' }, 405);
    const key = process.env.GEMINI_API_KEY;
    if (!key) return json({ error: 'not configured' }, 503);

    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anon';
    if (!allow(ip)) return json({ error: 'rate limited' }, 429);

    let body: { q?: unknown; mode?: unknown };
    try { body = await request.json(); } catch { return json({ error: 'bad request' }, 400); }
    if (!validQuestion(body.q)) return json({ error: 'bad question' }, 400);
    const mode: Mode = body.mode === 'e' ? 'e' : 'r';

    try {
      return json(await askWithFallback(body.q.trim(), mode, key, [process.env.GEMINI_MODEL || DEFAULT_MODEL, process.env.GEMINI_FALLBACK_MODEL || FALLBACK_MODEL]));
    } catch (e) {
      console.error('ask failed', e instanceof Error ? e.message : e);
      return json({ error: 'upstream' }, 502);
    }
  },
};
