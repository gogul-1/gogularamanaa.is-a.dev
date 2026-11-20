// Content integrity: the site must only make claims that exist in the approved data, and every
// cross-reference (agent sources, principle links, icons) must resolve.
import { describe, expect, it } from 'vitest';
import { work, stack, principles, agentKB, scenarios, graphInfo, about, strip } from '../../src/data/site';
import { ICONS } from '../../src/lib/icons';
import { route } from '../../src/lib/route';

const slugs = new Set(work.map((w) => w.slug));
const sectionIds = new Set(['top', 'about', 'work', 'stack', 'agent', 'how', ...work.map((w) => `r-${w.slug}`)]);

describe('case studies', () => {
  it('have unique slugs and run numbers', () => {
    expect(slugs.size).toBe(work.length);
    expect(new Set(work.map((w) => w.run)).size).toBe(work.length);
  });
  it.each(work.map((w) => [w.slug, w] as const))('%s has the fields a case study page needs', (_, w) => {
    expect(w.title.length).toBeGreaterThan(3);
    expect(w.summary.length).toBeGreaterThan(20);
    expect(w.built.length).toBeGreaterThan(0);
    expect(w.tiles).toHaveLength(3);
    expect(w.architecture).toContain('→');
  });
  it('client work is marked private and never names the client', () => {
    const client = work.find((w) => w.org === 'freelance')!;
    expect(client.private).toMatch(/dummy data/i);
    expect(JSON.stringify(client)).not.toMatch(/lend-book/i);
  });
  it('internal product names stay private', () => {
    const all = JSON.stringify({ work, stack, principles, agentKB, about });
    expect(all).not.toMatch(/\bDAMS\b|FinopsIQ|Lend-Book/);
  });
});

describe('references resolve', () => {
  it('principle links point at real case studies', () => {
    for (const p of principles.items) expect(slugs.has(p.href.replace('/work/', ''))).toBe(true);
  });
  it('agent sources point at real sections', () => {
    for (const item of Object.values(agentKB)) for (const [, id] of item.src) expect(sectionIds.has(id)).toBe(true);
  });
  it('agent citations only cite sources that exist', () => {
    for (const item of Object.values(agentKB)) {
      for (const text of [item.r, item.e]) {
        for (const m of text.matchAll(/data-s="(\d+)"/g)) expect(Number(m[1])).toBeLessThan(item.src.length);
      }
    }
  });
  it('every brand icon used is registered (unregistered names fall back to a monogram on purpose)', () => {
    const used = [
      ...work.flatMap((w) => w.logos.map(([i]) => i)),
      ...Object.values(graphInfo).flatMap(([, , ics]) => ics),
    ];
    const allowedFallbacks = new Set(['grpc']);
    for (const i of used) expect(ICONS[i] || allowedFallbacks.has(i), i).toBeTruthy();
    expect(strip.length).toBeGreaterThan(5);
  });
});

describe('hero graph scenarios', () => {
  it('retry scenarios say what failed and what fixed it', () => {
    for (const s of scenarios.filter((s) => s.retry)) { expect(s.fail).toBeTruthy(); expect(s.fix).toBeTruthy(); }
  });
  it('mix passing-first-time and retry runs', () => {
    expect(scenarios.some((s) => s.retry)).toBe(true);
    expect(scenarios.some((s) => !s.retry)).toBe(true);
  });
});

describe('agent routing', () => {
  it.each([
    ['Can I get his CV?', 'cv'],
    ['What has he built with LangGraph agents?', 'lg'],
    ['Has he led test automation?', 'tf'],
    ['Would he relocate to Dubai?', 'gulf'],
    ['whats his name ?', 'who'],
    ['Who is Gogularamanaa?', 'who'],
    ['How do I contact him?', 'contact'],
    ['What is his email?', 'contact'],
    ['Is he GCP certified?', 'cert'],
    ['What skills does he have?', 'stack'],
    ['What projects has he worked on?', 'work'],
    ["What's his favourite food?", null],
  ])('%s → %s', (q, intent) => expect(route(q)).toBe(intent));
});
