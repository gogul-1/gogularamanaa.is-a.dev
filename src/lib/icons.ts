import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Read at build time only; icons are inlined into the HTML, so no runtime requests.
const NM = join(process.cwd(), 'node_modules');
const SI_DIR = join(NM, 'simple-icons', 'icons');
const DV_DIR = join(NM, 'devicon', 'icons');

/** Brand icons: 'si' = Simple Icons (monochrome, coloured with `color`), 'dv' = Devicon (full colour). */
export const ICONS: Record<string, { src: 'si' | 'dv'; file: string; color?: string; label: string }> = {
  claude: { src: 'si', file: 'claude', color: '#D97757', label: 'Claude' },
  googlegemini: { src: 'si', file: 'googlegemini', color: '#8E75B2', label: 'Gemini' },
  langchain: { src: 'si', file: 'langchain', label: 'LangChain' },
  fastapi: { src: 'si', file: 'fastapi', color: '#009688', label: 'FastAPI' },
  express: { src: 'si', file: 'express', label: 'Express' },
  github: { src: 'si', file: 'github', label: 'GitHub' },
  vercel: { src: 'si', file: 'vercel', label: 'Vercel' },
  quickbooks: { src: 'si', file: 'quickbooks', color: '#2CA01C', label: 'QuickBooks' },
  zoho: { src: 'si', file: 'zoho', color: '#E42527', label: 'Zoho' },
  gmail: { src: 'si', file: 'gmail', color: '#EA4335', label: 'Gmail' },
  nodedotjs: { src: 'si', file: 'nodedotjs', color: '#5FA04E', label: 'Node.js' },
  mongodb: { src: 'si', file: 'mongodb', color: '#47A248', label: 'MongoDB' },
  mysql: { src: 'si', file: 'mysql', color: '#4479A1', label: 'MySQL' },
  googlecloud: { src: 'dv', file: 'googlecloud/googlecloud-original', label: 'Google Cloud' },
  python: { src: 'dv', file: 'python/python-original', label: 'Python' },
  postgresql: { src: 'dv', file: 'postgresql/postgresql-original', label: 'PostgreSQL' },
  angular: { src: 'dv', file: 'angular/angular-original', label: 'Angular' },
  react: { src: 'dv', file: 'react/react-original', label: 'React' },
  pytest: { src: 'dv', file: 'pytest/pytest-original', label: 'pytest' },
  vitest: { src: 'dv', file: 'vitest/vitest-original', label: 'Vitest' },
  playwright: { src: 'dv', file: 'playwright/playwright-original', label: 'Playwright' },
  githubactions: { src: 'dv', file: 'githubactions/githubactions-original', label: 'GitHub Actions' },
  azure: { src: 'dv', file: 'azure/azure-original', label: 'Azure' },
  android: { src: 'dv', file: 'android/android-original', label: 'Android' },
  linkedin: { src: 'dv', file: 'linkedin/linkedin-original', label: 'LinkedIn' },
};

const cache = new Map<string, string>();
let uid = 0;

/** Returns inline SVG markup for an icon, or null if unknown. Gradient ids are made unique per use. */
export function iconSvg(name: string): string | null {
  const def = ICONS[name];
  if (!def) return null;
  let raw = cache.get(name);
  if (!raw) {
    const path = def.src === 'si' ? join(SI_DIR, `${def.file}.svg`) : join(DV_DIR, `${def.file}.svg`);
    raw = readFileSync(path, 'utf8').replace(/<title>.*?<\/title>/s, '');
    if (def.src === 'si') raw = raw.replace('<svg ', '<svg fill="currentColor" ');
    cache.set(name, raw);
  }
  const n = ++uid;
  // de-duplicate gradient/clip ids so several copies on one page don't clash
  return raw
    .replace(/id="([^"]+)"/g, (_, id) => `id="${id}-${n}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${id}-${n})`)
    .replace(/(xlink:)?href="#([^"]+)"/g, (_, x = '', id) => `${x}href="#${id}-${n}"`)
    .replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
}

export function monogram(label: string): string {
  return label.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || '··';
}
