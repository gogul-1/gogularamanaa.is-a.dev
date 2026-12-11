// Portfolio agent UI. Free-text questions go to the AI agent (/api/ask: Gemini, answering only from
// the site's own content). Suggestions, the resume action and any AI failure use the scripted answers
// in data/site.ts (agentKB), so the agent always works.
import { reduceMotion as reduce, jump } from './ui';
import { icon } from './icons';
import { route } from '../lib/route';

type Item = { q: string; tool: string; args: string; src: [string, string][]; r: string; e: string };
const KB = JSON.parse(document.getElementById('agent-data')!.textContent!) as Record<string, Item>;
const $ = (s: string) => document.querySelector(s) as HTMLElement;
const wait = (ms: number) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
const cb = $('#cb');
let mode: 'r' | 'e' = 'r';
let busy = false;

document.querySelectorAll<HTMLButtonElement>('#seg button').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll<HTMLButtonElement>('#seg button').forEach((x) => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
  b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); mode = b.dataset.m as 'r' | 'e';
}));

function add(html: string, cls?: string) {
  const d = document.createElement('div');
  if (cls) d.className = cls;
  d.innerHTML = html; cb.appendChild(d); cb.scrollTop = cb.scrollHeight;
  return d;
}
async function stream(el: HTMLElement, html: string) {
  if (reduce) { el.innerHTML = html; return; }
  let out = '';
  for (const p of html.split(/(<sup[^>]*>.*?<\/sup>)/)) {
    if (p.startsWith('<sup')) { out += p; el.innerHTML = out; continue; }
    for (const w of p.split(/(\s+)/)) { out += w; el.innerHTML = out + '<span style="color:var(--clay)">▍</span>'; cb.scrollTop = cb.scrollHeight; await wait(22); }
  }
  el.innerHTML = out;
}
const AV = () => `<span class="av">${icon('claude')}</span>`;
const secs = (t0: number) => ((performance.now() - t0) / 1000).toFixed(1) + 's';
const EMAIL = 'gogularamanaa@gmail.com';

/** Draft-email card. mailto only works where a mail app is set up, so the address is shown and copyable too. */
function emailCard(question?: string) {
  const subject = encodeURIComponent('Question from your portfolio');
  const body = encodeURIComponent(question || '');
  const c = add(`${icon('gmail')}<div><b>Draft an email to Gogularamanaa</b><div style="font-size:12px;color:var(--muted)">${EMAIL}</div></div><span class="acts"><button class="btn copy" type="button">Copy</button><a class="btn" href="mailto:${EMAIL}?subject=${subject}&body=${body}">Draft</a></span>`, 'card-act');
  const b = c.querySelector('.copy') as HTMLButtonElement;
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(EMAIL); b.textContent = 'Copied ✓'; }
    catch { b.textContent = 'Select the address above'; }
  });
}

export async function ask(key: string | null, freeText?: string) {
  if (busy) return; busy = true;
  const t0 = performance.now();
  cb.querySelector('.empty')?.remove();
  const item = key ? KB[key] : undefined;
  add('', 'um').textContent = freeText || (item ? item.q : 'Send me his resume');
  const th = add('<span class="spark spin">✻</span> Thinking…', 'think');
  await wait(700);
  th.innerHTML = '<span class="spark">✻</span> Thought for 0.7s';

  if (key === 'cv') {
    add('<div class="tool-h"><span>⚙ <b>get_resume</b>({"region": "india"})</span><span style="color:var(--sage)">✓</span></div>', 'tool');
    await wait(300);
    add('<span class="mg" style="width:34px;height:34px;font-size:11px">PDF</span><div><b>Gogularamanaa_S_Resume.pdf</b><div style="font-size:12px;color:var(--muted)">1 page</div></div><a class="btn" href="/Gogularamanaa_S_Resume.pdf" download>Download</a>', 'card-act');
    add(`<span class="ok">✓ action</span><span>1 tool call</span><span>${secs(t0)}</span>`, 'meta');
    busy = false; return;
  }
  if (!item) {
    add('<div class="tool-h"><span>⚙ <b>search_portfolio</b>({"query": "…"})</span><span>0 results</span></div>', 'tool');
    const a = add(AV() + '<span class="tx"></span>', 'am');
    await stream(a.querySelector('.tx') as HTMLElement, "I couldn't find that on this site, so I won't guess. You can ask him directly; want me to draft an email?");
    emailCard(freeText);
    add(`<span class="ok">✓ grounded · refused to guess</span><span>${secs(t0)}</span>`, 'meta');
    busy = false; return;
  }
  const tool = add(`<div class="tool-h"><span>⚙ <b>${item.tool}</b>(${item.args})</span><span class="tm">running…</span></div><div class="tool-b"></div>`, 'tool');
  await wait(550);
  tool.querySelector('.tm')!.innerHTML = `<span style="color:var(--sage)">✓ ${item.src.length} source${item.src.length > 1 ? 's' : ''}</span>`;
  item.src.forEach(([label, id], i) => {
    const s = document.createElement('button'); s.className = 'src'; s.type = 'button'; s.textContent = `[${i + 1}] ${label}`;
    s.addEventListener('click', () => jump(id));
    tool.querySelector('.tool-b')!.appendChild(s);
  });
  const a = add(AV() + '<span class="tx"></span>', 'am');
  const tx = a.querySelector('.tx') as HTMLElement;
  await stream(tx, mode === 'e' ? item.e : item.r);
  tx.querySelectorAll<HTMLElement>('sup').forEach((s) => s.addEventListener('click', () => jump(item.src[+s.dataset.s!][1])));
  if (key === 'contact') emailCard(freeText);
  add(`<span class="ok">✓ grounded</span><span>${item.src.length} source${item.src.length > 1 ? 's' : ''}</span><span>${mode === 'e' ? 'engineer' : 'recruiter'} mode</span><span>${secs(t0)}</span>`, 'meta');
  busy = false;
}

type AI = { found: boolean; answer: string; sources: { id: string; label: string }[] };
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Ask the AI agent. Returns false (nothing rendered) if it's unavailable, so the caller can fall back. */
async function askAI(q: string, key: string | null): Promise<boolean> {
  if (busy) return true;
  busy = true;
  const t0 = performance.now();
  cb.querySelector('.empty')?.remove();
  const um = add('', 'um'); um.textContent = q;
  const th = add('<span class="spark spin">✻</span> Thinking…', 'think');
  let data: AI | null = null;
  try {
    const res = await fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q, mode }), signal: AbortSignal.timeout(20_000) });
    if (res.ok) { const j = await res.json(); if (typeof j?.found === 'boolean' && Array.isArray(j.sources)) data = j; }
  } catch { /* fall through to the scripted agent */ }
  if (!data) { um.remove(); th.remove(); busy = false; return false; }
  th.innerHTML = `<span class="spark">✻</span> Thought for ${secs(t0)}`;

  if (!data.found) {
    add('<div class="tool-h"><span>⚙ <b>search_portfolio</b>({"query": "…"})</span><span>0 results</span></div>', 'tool');
    const a = add(AV() + '<span class="tx"></span>', 'am');
    await stream(a.querySelector('.tx') as HTMLElement, "That isn't covered on this site, so I won't guess. You can ask him directly; want me to draft an email?");
    emailCard(q);
    add('<span class="ok">✓ grounded · refused to guess</span><span>Gemini</span>', 'meta');
    busy = false; return true;
  }
  const src = data.sources;
  const n = src.length;
  const tool = add(`<div class="tool-h"><span>⚙ <b>search_portfolio</b>({"query": "${esc(q.slice(0, 40))}"})</span><span style="color:var(--sage)">✓ ${n} source${n > 1 ? 's' : ''}</span></div><div class="tool-b"></div>`, 'tool');
  src.forEach(({ id, label }, i) => {
    const s = document.createElement('button'); s.className = 'src'; s.type = 'button'; s.textContent = `[${i + 1}] ${label}`;
    s.addEventListener('click', () => jump(id));
    tool.querySelector('.tool-b')!.appendChild(s);
  });
  const a = add(AV() + '<span class="tx"></span>', 'am');
  const tx = a.querySelector('.tx') as HTMLElement;
  await stream(tx, esc(data.answer) + src.map((_, i) => `<sup data-s="${i}">[${i + 1}]</sup>`).join(''));
  tx.querySelectorAll<HTMLElement>('sup').forEach((s) => s.addEventListener('click', () => jump(src[+s.dataset.s!].id)));
  if (key === 'contact') emailCard(q);
  add(`<span class="ok">✓ grounded</span><span>${n} source${n > 1 ? 's' : ''}</span><span>Gemini · ${mode === 'e' ? 'engineer' : 'recruiter'} mode</span><span>${secs(t0)}</span>`, 'meta');
  busy = false; return true;
}

document.querySelectorAll<HTMLButtonElement>('#sugg button').forEach((b) => b.addEventListener('click', () => ask(b.dataset.k!)));
$('#askf').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (busy) return;
  const inp = $('#askin') as HTMLInputElement;
  const v = inp.value.trim().slice(0, 300); if (!v) return; inp.value = '';
  const key = route(v);
  if (key === 'cv') { ask(key, v); return; }
  if (!(await askAI(v, key))) ask(key, v);
});
