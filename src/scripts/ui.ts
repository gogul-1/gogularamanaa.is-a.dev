// Shared page behaviour: theme, section nav, reveal-on-scroll, command palette, test matrix.
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector(s) as T | null;
export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* theme */
function toggleTheme() {
  const r = document.documentElement;
  const dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  r.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('theme', r.dataset.theme); } catch {}
}
$('#theme')?.addEventListener('click', toggleTheme);

/* jump to a section on this page, or go home first */
export function jump(id: string) {
  const t = document.getElementById(id);
  if (!t) { location.href = `/#${id}`; return; }
  t.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: t.classList.contains('run') ? 'center' : 'start' });
  if (t.classList.contains('run')) { t.classList.add('hl'); setTimeout(() => t.classList.remove('hl'), 1800); }
}

/* active graph-node in the header nav */
const links = [...document.querySelectorAll<HTMLAnchorElement>('#gnav a')];
const secs = ['top', 'about', 'work', 'stack', 'agent', 'how'].map((id) => document.getElementById(id));
if (secs.every(Boolean)) {
  addEventListener('scroll', () => {
    let cur = 0;
    secs.forEach((s, i) => { if (s!.getBoundingClientRect().top < 140) cur = i; });
    links.forEach((l, i) => l.classList.toggle('active', i === cur));
  }, { passive: true });
} else {
  links.forEach((l) => l.classList.remove('active'));
}

/* reveal sections */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.08 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

/* test matrix fills when visible */
document.querySelectorAll<HTMLElement>('[data-matrix]').forEach((m) => {
  const cells = [...m.querySelectorAll('.cell')];
  new IntersectionObserver((es, o) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    cells.forEach((c, i) => setTimeout(() => c.classList.add('on'), reduceMotion ? 0 : i * 45));
  }), { threshold: 0.4 }).observe(m);
});

/* command palette */
type Cmd = [string, string, () => void];
const cmds: Cmd[] = [
  ['/work', 'Jump to selected work', () => jump('work')],
  ['/ask', 'Ask my agent', () => { jump('agent'); setTimeout(() => $<HTMLInputElement>('#askin')?.focus(), 400); }],
  ['/resume', 'Get my resume', () => { const a = document.createElement('a'); a.href = '/Gogularamanaa_S_Resume.pdf'; a.download = ''; a.click(); }],
  ['/stack', 'See my stack', () => jump('stack')],
  ['/principles', 'How I build AI systems', () => jump('how')],
  ['/replay', 'Run the hero graph now', () => { if (!document.getElementById('lg')) { location.href = '/'; return; } scrollTo({ top: 0 }); dispatchEvent(new CustomEvent('graph:run')); }],
  ['/theme', 'Toggle light / dark', toggleTheme],
  ['/contact', 'Email me', () => { location.href = 'mailto:gogularamanaa@gmail.com'; }],
];
const bg = $('#palbg'), input = $<HTMLInputElement>('#palin'), list = $('#pallist');
let sel = 0;
function filtered() {
  const q = (input?.value || '').toLowerCase().replace(/^\//, '');
  return cmds.filter((c) => (c[0] + c[1]).toLowerCase().includes(q));
}
function render() {
  const f = filtered();
  sel = Math.min(sel, Math.max(0, f.length - 1));
  list!.innerHTML = f.map((c, i) => `<li role="option" aria-selected="${i === sel}" class="${i === sel ? 'sel' : ''}" data-i="${cmds.indexOf(c)}"><b>${c[0]}</b><span>${c[1]}</span></li>`).join('') || '<li><span>No command</span></li>';
  list!.querySelectorAll<HTMLElement>('li[data-i]').forEach((li) => li.addEventListener('click', () => run(+li.dataset.i!)));
  return f;
}
let lastFocus: Element | null = null;
function open() { lastFocus = document.activeElement; bg?.classList.add('show'); input!.value = ''; sel = 0; render(); input?.focus(); }
function close() { bg?.classList.remove('show'); (lastFocus as HTMLElement | null)?.focus?.(); }
function run(i: number) { close(); cmds[i][2](); }
$('#openPal')?.addEventListener('click', open);
bg?.addEventListener('click', (e) => { if ((e.target as HTMLElement).id === 'palbg') close(); });
input?.addEventListener('input', () => { sel = 0; render(); });
input?.addEventListener('keydown', (e) => {
  const f = render();
  if (e.key === 'ArrowDown' && f.length) { sel = (sel + 1) % f.length; render(); e.preventDefault(); }
  if (e.key === 'ArrowUp' && f.length) { sel = (sel - 1 + f.length) % f.length; render(); e.preventDefault(); }
  if (e.key === 'Enter' && f[sel]) run(cmds.indexOf(f[sel]));
  if (e.key === 'Escape') close();
});
addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
  else if (e.key === '/' && !/input|textarea/i.test((document.activeElement as HTMLElement)?.tagName || '')) { e.preventDefault(); open(); }
});

console.log('%c✻ you opened the console. you\'re my kind of person.', 'color:#D97757;font:600 13px monospace');
console.log('%cpress ⌘K (or /) for commands · this site is tested with Playwright on every push', 'color:#5E8C61;font:12px monospace');
