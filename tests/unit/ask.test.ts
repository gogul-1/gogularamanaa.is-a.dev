// The AI agent must only answer from the site's content, cite real sections, and refuse otherwise.
import { describe, expect, it, vi } from 'vitest';
import { askGemini, askWithFallback, parseAnswer, rateLimiter, systemPrompt, validQuestion, responseSchema } from '../../src/lib/ask';
import { knowledgeText, sections, SECTION_IDS } from '../../src/lib/knowledge';
import { work } from '../../src/data/site';
import { notes } from '../../src/data/notes';

const sectionIds = new Set(['top', 'about', 'work', 'stack', 'agent', 'how', ...work.map((w) => `r-${w.slug}`)]);

describe('knowledge', () => {
  it('every section links to a section that exists on the home page', () => {
    for (const s of sections()) expect(sectionIds.has(s.jump)).toBe(true);
  });
  it('section ids are unique', () => {
    expect(new Set(SECTION_IDS).size).toBe(SECTION_IDS.length);
  });
  it('engineering notes never name internal products, services or the client', () => {
    expect(JSON.stringify(notes)).not.toMatch(/genbooks|\bdams\b|dams-|\bgems\b|gems-|harmony|finopsiq|timeiq|verstela|\bDRA\b|@genworx|https?:\/\//i);
  });
  it('the agentic QA demo is labelled a demo and has no unmeasured numbers', () => {
    const qa = notes.find((n) => n.id === 'n-agentic-qa')!;
    expect(qa.text).toMatch(/demo/i);
    expect(qa.text).not.toMatch(/85%|40%|25-30x|30-60 minutes/);
  });
  it('covers every case study and the contact details', () => {
    const k = knowledgeText();
    for (const w of work) expect(k).toContain(w.title);
    expect(k).toContain('gogularamanaa@gmail.com');
    expect(k).toContain('Professional Cloud Developer');
  });
  it('keeps private names out', () => {
    expect(knowledgeText()).not.toMatch(/\bDAMS\b|FinopsIQ|Lend-Book/i);
  });
  it('has no HTML left in it', () => {
    expect(knowledgeText()).not.toMatch(/<[a-z/][^>]*>/i);
  });
});

describe('prompt', () => {
  it('tells the model to answer only from the knowledge and to refuse otherwise', () => {
    const p = systemPrompt('r');
    expect(p).toMatch(/ONLY the KNOWLEDGE/);
    expect(p).toMatch(/found=false/);
    expect(p).toContain(knowledgeText());
  });
  it('limits sources to real section ids', () => {
    expect(responseSchema.properties.sources.items.enum).toEqual(SECTION_IDS);
  });
  it('changes depth by mode', () => {
    expect(systemPrompt('e')).toMatch(/engineer/);
    expect(systemPrompt('r')).toMatch(/recruiter/);
  });
});

describe('parseAnswer', () => {
  const label = (id: string) => sections().find((s) => s.id === id)!.label;
  it('accepts a grounded answer and labels its sources', () => {
    const a = parseAnswer(JSON.stringify({ found: true, answer: 'He built it.', sources: ['r-document-intelligence-platform', 'stack'] }));
    expect(a).toEqual({ found: true, answer: 'He built it.', sources: [
      { id: 'r-document-intelligence-platform', label: label('r-document-intelligence-platform') },
      { id: 'stack', label: label('stack') },
    ] });
  });
  it.each([
    ['not JSON', 'hello'],
    ['found false', JSON.stringify({ found: false, answer: 'x', sources: ['top'] })],
    ['no sources', JSON.stringify({ found: true, answer: 'x', sources: [] })],
    ['unknown source', JSON.stringify({ found: true, answer: 'x', sources: ['salary'] })],
    ['empty answer', JSON.stringify({ found: true, answer: '  ', sources: ['top'] })],
  ])('refuses on %s', (_, raw) => {
    expect(parseAnswer(raw)).toEqual({ found: false, answer: '', sources: [] });
  });
  it('a note citation links to its page section', () => {
    const a = parseAnswer(JSON.stringify({ found: true, answer: 'He used ARQ.', sources: ['n-ingestion'] }));
    expect(a.sources).toEqual([{ id: 'r-document-intelligence-platform', label: 'Notes · Durable bulk document ingestion' }]);
  });
  it('strips HTML and drops duplicate sources', () => {
    const a = parseAnswer(JSON.stringify({ found: true, answer: '<b>Hi</b><script>x</script>', sources: ['top', 'top'] }));
    expect(a.answer).toBe('Hix');
    expect(a.sources).toHaveLength(1);
  });
});

describe('askGemini', () => {
  it('sends the key in a header, never the URL, and parses the reply', async () => {
    const f = vi.fn(async (_url: string, _init: RequestInit) => Response.json({
      candidates: [{ content: { parts: [{ text: JSON.stringify({ found: true, answer: 'Yes.', sources: ['top'] }) }] } }],
    }));
    const a = await askGemini('Is he certified?', 'r', 'KEY123', 'gemini-test', f as unknown as typeof fetch);
    expect(a.found).toBe(true);
    const [url, init] = f.mock.calls[0];
    expect(url).not.toContain('KEY123');
    expect(url).toContain('models/gemini-test:generateContent');
    expect((init.headers as Record<string, string>)['x-goog-api-key']).toBe('KEY123');
    const body = JSON.parse(init.body as string);
    expect(body.generationConfig.responseMimeType).toBe('application/json');
    expect(body.contents[0].parts[0].text).toBe('Is he certified?');
  });
  it('throws on an API error so the site can fall back', async () => {
    const f = vi.fn(async () => new Response('quota', { status: 429 }));
    await expect(askGemini('q', 'r', 'k', 'm', f as unknown as typeof fetch)).rejects.toThrow('gemini 429');
  });
});

describe('askWithFallback', () => {
  const ok = Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify({ found: true, answer: 'Yes.', sources: ['top'] }) }] } }] });
  it('uses the backup model when the main one is overloaded', async () => {
    const f = vi.fn(async (url: string) => (url.includes('main') ? new Response('busy', { status: 503 }) : ok.clone()));
    const a = await askWithFallback('q', 'r', 'k', ['main', 'backup'], f as unknown as typeof fetch);
    expect(a.found).toBe(true);
    expect(f.mock.calls.map((c) => c[0])).toEqual([expect.stringContaining('models/main:'), expect.stringContaining('models/backup:')]);
  });
  it('does not call the backup when the main model answers', async () => {
    const f = vi.fn(async () => ok.clone());
    await askWithFallback('q', 'r', 'k', ['main', 'backup'], f as unknown as typeof fetch);
    expect(f).toHaveBeenCalledTimes(1);
  });
  it('throws when both fail, so the site falls back to scripted answers', async () => {
    const f = vi.fn(async () => new Response('busy', { status: 503 }));
    await expect(askWithFallback('q', 'r', 'k', ['main', 'backup'], f as unknown as typeof fetch)).rejects.toThrow('gemini 503');
  });
});

describe('limits', () => {
  it('rate-limits a visitor after the limit and resets after the window', () => {
    const allow = rateLimiter(2, 1000);
    expect(allow('a', 0)).toBe(true);
    expect(allow('a', 10)).toBe(true);
    expect(allow('a', 20)).toBe(false);
    expect(allow('b', 20)).toBe(true);
    expect(allow('a', 1500)).toBe(true);
  });
  it('rejects empty and overlong questions', () => {
    expect(validQuestion('')).toBe(false);
    expect(validQuestion('x'.repeat(301))).toBe(false);
    expect(validQuestion(42)).toBe(false);
    expect(validQuestion('Who is he?')).toBe(true);
  });
});
