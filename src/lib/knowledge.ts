// Knowledge for the AI portfolio agent. Built only from data/site.ts (the approved content), so the
// model can never be fed a fact that isn't already on the site. Each block carries the id of the page
// section it came from; the model cites those ids and the UI turns them into clickable sources.
import { profile, now, about, work, alsoBuilt, stack, principles } from '../data/site.js';
import { notes } from '../data/notes.js';

/** id: what the model cites. jump: the page section a citation links to (same as id for site sections). */
export type Section = { id: string; label: string; jump: string; text: string };

const strip = (html: string) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

export function sections(): Section[] {
  const out: Omit<Section, 'jump'>[] = [
    {
      id: 'top', label: 'Profile & contact',
      text: [
        `Name: ${profile.name}. Role: ${profile.role}, focus: ${profile.focus}.`,
        profile.lede,
        `Works at Genworx in Chennai, Tamil Nadu, India. Availability: open to roles in India and the Gulf (on-site, hybrid or remote).`,
        `Certification: ${profile.cert.title} ${profile.cert.name}, ${profile.cert.valid}.`,
        `Contact: email gogularamanaa@gmail.com; GitHub ${profile.links.github}; LinkedIn ${profile.links.linkedin}. Resume PDF: ${profile.links.resume}.`,
        `Currently: ${now.map((n) => `${n.k} ${n.v}`).join('; ')}.`,
      ].join('\n'),
    },
    {
      id: 'about', label: 'About',
      text: [
        strip(about.text),
        ...about.halves.map((h) => `${h.title} (${h.sub}): ${h.items.map((i) => i[1]).join(', ')}. ${h.big} ${h.bigLabel}.`),
      ].join('\n'),
    },
    {
      id: 'work', label: 'Work',
      text: [
        `Case studies: ${work.map((w) => w.title).join('; ')}.`,
        ...alsoBuilt.map((a) => `Also built: ${a.title} (${a.org}): ${a.text}`),
      ].join('\n'),
    },
    ...work.map((w) => ({
      id: `r-${w.slug}`, label: w.title,
      text: [
        `${w.title} (${w.org === 'freelance' ? 'freelance' : 'Genworx'}). Role: ${w.role}. Stack: ${w.stack}.`,
        w.summary,
        w.problem && `Problem: ${w.problem}`,
        ...w.built.map((b) => `- ${b}`),
        `Key numbers: ${w.tiles.map(([n, l]) => `${n} ${l}`).join('; ')}.`,
        `Architecture: ${w.architecture}`,
        w.private ?? '',
      ].filter(Boolean).join('\n'),
    })),
    {
      id: 'stack', label: 'Stack',
      text: stack.map((g) => `${g.title}: ${g.tools.map(([, n, u]) => `${n} (${u})`).join(', ')}.`).join('\n'),
    },
    {
      id: 'how', label: 'How I work',
      text: [principles.intro, ...principles.items.map((p) => `${p.t}: ${p.d} Example: ${p.e}.`)].join('\n'),
    },
  ];
  return [...out.map((x) => ({ ...x, jump: x.id })), ...notes];
}

export const SECTION_IDS = sections().map((s) => s.id);

export function knowledgeText(): string {
  return sections().map((s) => `### [${s.id}] ${s.label}\n${s.text}`).join('\n\n');
}
