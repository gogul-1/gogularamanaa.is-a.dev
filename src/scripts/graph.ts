// Hero agent graph: runs one scenario, holds the result, then loops to the next.
// Pauses while hovered, off-screen, in a hidden tab, or when the visitor presses pause.
import { reduceMotion as reduce } from './ui';
import { icon } from './icons';

type Scn = { q: string; retry: boolean; fail?: string; fix?: Record<string, unknown>; mid: Record<string, unknown>; out: Record<string, unknown>; label: string };
const data = JSON.parse(document.getElementById('graph-data')!.textContent!) as { scenarios: Scn[]; info: Record<string, [string, string, string[]]> };

const $ = (s: string) => document.querySelector(s) as HTMLElement;
const N = (id: string) => document.querySelector(`.nd[data-id="${id}"]`)!;
const E = (id: string) => document.getElementById(id) as unknown as SVGPathElement;
const wait = (ms: number) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
const HOLD = 4000;

let runToken = 0, runNo = 1, scnIdx = 0;
let paused = false, visible = true, hovering = false;
let loopTimer: ReturnType<typeof setTimeout> | undefined, countTimer: ReturnType<typeof setInterval> | undefined;
let doneBase: string | null = null;

const esc = (v: unknown) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
function setState(o: Record<string, unknown>) {
  const lines = Object.entries(o).map(([k, v]) => {
    let val: string;
    if (Array.isArray(v)) val = '[' + v.map((x) => `<span class="s">"${esc(x)}"</span>`).join(', ') + ']';
    else if (typeof v === 'number') val = `<span class="n">${v}</span>`;
    else if (String(v).startsWith('✗')) val = `<span class="f">"${esc(v)}"</span>`;
    else val = `<span class="s">"${esc(v)}"</span>`;
    return `  <span class="k">${k}</span>: ${val}`;
  });
  $('#state').innerHTML = '{\n' + lines.join(',\n') + '\n}';
}

function packet(pathId: string, ms: number, tok: number) {
  return new Promise<void>((res) => {
    const p = E(pathId), pk = document.getElementById('pk')!;
    if (reduce || tok !== runToken) { res(); return; }
    const L = p.getTotalLength(), t0 = performance.now();
    const f = (t: number) => {
      if (tok !== runToken) { res(); return; }
      const k = Math.min(1, (t - t0) / ms), pt = p.getPointAtLength(L * k);
      pk.setAttribute('cx', String(pt.x)); pk.setAttribute('cy', String(pt.y));
      if (k < 1) requestAnimationFrame(f); else { pk.setAttribute('cx', '-20'); res(); }
    };
    requestAnimationFrame(f);
  });
}

async function runGraph() {
  clearTimeout(loopTimer); clearInterval(countTimer);
  doneBase = null;
  const tok = ++runToken;
  const sc = data.scenarios[scnIdx]; scnIdx = (scnIdx + 1) % data.scenarios.length;
  document.querySelectorAll('.nd').forEach((n) => n.classList.remove('on', 'ok', 'bad'));
  document.querySelectorAll('.ed').forEach((e) => e.classList.remove('on'));
  $('#otxt').textContent = 'output'; $('#ttxt').textContent = 'tests';
  $('#runid').textContent = 'run #' + String(runNo++).padStart(4, '0');
  $('#lgstat').textContent = '● running';
  const t0 = performance.now();
  const go = async (node: string | string[], state: Record<string, unknown>, edges: string[] = [], ms = 480) => {
    if (tok !== runToken) throw 0;
    edges.forEach((e) => E(e).classList.add('on'));
    await Promise.all(edges.map((e) => packet(e, ms, tok)));
    edges.forEach((e) => E(e).classList.remove('on'));
    if (tok !== runToken) throw 0;
    ([] as string[]).concat(node).forEach((n) => { N(n).classList.remove('ok', 'bad'); N(n).classList.add('on'); });
    setState(state);
    await wait(340);
    ([] as string[]).concat(node).forEach((n) => { N(n).classList.remove('on'); N(n).classList.add('ok'); });
  };
  try {
    await go('input', { step: 'input', query: sc.q });
    await go('parse', { step: 'parse', query: sc.q, intent: 'profile lookup' }, ['e0']);
    await go(['agents', 'retrieve'], { step: 'agents+retrieve', ...sc.mid }, ['e1a', 'e1b']);
    let retries = 0;
    if (sc.retry) {
      E('e2a').classList.add('on'); E('e2b').classList.add('on');
      await Promise.all([packet('e2a', 480, tok), packet('e2b', 480, tok)]);
      E('e2a').classList.remove('on'); E('e2b').classList.remove('on');
      if (tok !== runToken) return;
      N('tests').classList.add('bad'); $('#ttxt').textContent = '✗ 1 failed';
      setState({ step: 'tests', result: '✗ ' + sc.fail, retries: 0 });
      await wait(650);
      E('er').classList.add('on'); await packet('er', 600, tok); E('er').classList.remove('on');
      if (tok !== runToken) return;
      N('tests').classList.remove('bad'); $('#ttxt').textContent = 'tests';
      retries = 1;
      await go('agents', { step: 'agents (retry)', ...sc.fix, retries });
      await go('tests', { step: 'tests', result: 'passed', retries }, ['e2a']);
    } else {
      await go('tests', { step: 'tests', result: 'passed', retries }, ['e2a', 'e2b']);
    }
    $('#ttxt').textContent = '✓ passed';
    await go('output', { step: 'output', ...sc.out, status: 'passed' }, ['e3']);
    $('#otxt').textContent = sc.label;
    const secs = ((performance.now() - t0) / 1000).toFixed(1);
    scheduleNext(`✓ passed · ${secs}s · ${retries ? '1 retry' : 'no retries'}`);
  } catch { /* superseded by a newer run */ }
}

function scheduleNext(base?: string) {
  if (base) doneBase = base;
  clearTimeout(loopTimer); clearInterval(countTimer);
  if (doneBase === null) return;
  const head = `<span style="color:var(--sage)">${doneBase}</span>`;
  if (reduce) { $('#lgstat').innerHTML = head; return; }
  if (paused || !visible || hovering) { $('#lgstat').innerHTML = head + ' <span style="opacity:.7">· paused</span>'; return; }
  let left = Math.round(HOLD / 1000);
  const show = () => { $('#lgstat').innerHTML = head + ` <span style="opacity:.7">· next in ${left}s</span>`; };
  show();
  countTimer = setInterval(() => { left--; if (left > 0) show(); }, 1000);
  loopTimer = setTimeout(() => { clearInterval(countTimer); runGraph(); }, HOLD);
}

function finalGraph() {
  const sc = data.scenarios[0];
  document.querySelectorAll('.nd').forEach((n) => n.classList.add('ok'));
  $('#otxt').textContent = sc.label; $('#ttxt').textContent = '✓ passed';
  setState({ step: 'output', ...sc.out, status: 'passed' });
  $('#lgstat').innerHTML = '<span style="color:var(--sage)">✓ passed · 1 retry</span>';
  $('#replay').style.display = 'none';
}

/* node details */
function showNode(n: Element) {
  document.querySelectorAll('.nd').forEach((x) => x.classList.remove('sel'));
  n.classList.add('sel');
  const [t, d, ics] = data.info[(n as HTMLElement).dataset.id!];
  $('#lgf').innerHTML = `<span><b>${t}</b> · ${d}</span><span class="icons">${ics.map(icon).join('')}</span>`;
}
document.querySelectorAll('.nd').forEach((n) => {
  n.addEventListener('click', () => showNode(n));
  n.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') { e.preventDefault(); showNode(n); } });
});

/* controls & auto-pause */
const lg = document.getElementById('lg')!;
const btn = $('#replay');
btn.addEventListener('click', () => {
  paused = !paused;
  btn.textContent = paused ? '▶ play' : '❚❚ pause';
  btn.setAttribute('aria-pressed', String(paused));
  scheduleNext();
});
new IntersectionObserver((es) => { visible = es[0].isIntersecting && !document.hidden; scheduleNext(); }, { threshold: 0.3 }).observe(lg);
document.addEventListener('visibilitychange', () => { visible = !document.hidden; scheduleNext(); });
lg.addEventListener('mouseenter', () => { hovering = true; scheduleNext(); });
lg.addEventListener('mouseleave', () => { hovering = false; scheduleNext(); });
lg.addEventListener('focusin', () => { hovering = true; scheduleNext(); });
lg.addEventListener('focusout', () => { hovering = false; scheduleNext(); });
addEventListener('graph:run', () => { paused = false; btn.textContent = '❚❚ pause'; runGraph(); });

if (reduce) finalGraph(); else runGraph();
