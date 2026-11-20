# gogularamanaa.is-a.dev

Personal portfolio of Gogularamanaa S: software engineer building agentic AI systems for production.

Static site built with [Astro](https://astro.build). No client framework; three small scripts handle the hero graph, the portfolio agent and the command palette.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server on http://localhost:4321 |
| `npm test` | Unit tests (Vitest): content integrity, references, agent routing |
| `npm run build` | Static build to `dist/` |
| `npm run test:e2e` | End-to-end tests (Playwright, desktop + mobile, axe accessibility) against the built site |
| `npm run check` | All of the above, then writes the footer's test counts and copies the Playwright report to `/report` |

Run `npm run check` before every push so the footer's test report matches the code.

## Where things live

- `src/data/site.ts`: **all content**. Every claim comes from the approved `../CONTENT_DRAFT.md`.
- `src/components/`: one component per section; `vis/` holds the mini visuals inside each project card.
- `src/scripts/`: `graph.ts` (looping hero graph), `agent.ts` (portfolio agent UI), `ui.ts` (theme, nav, palette).
- `src/lib/icons.ts`: brand icons, inlined from `simple-icons` and `devicon` at build time (no runtime requests).
- `tests/unit`, `tests/e2e`: Vitest and Playwright. Tags: `@smoke`, `@a11y`, `@agent`, `@graph`, `@mobile`.

## Open items

- `TODO(owner)` in `src/data/site.ts`: the one-line problem statement for three case studies, and "what I learned" for all four. Sections stay hidden until filled.
- The portfolio agent answers from a scripted knowledge base (`agentKB`). The RAG backend (FastAPI on Cloud Run + pgvector) replaces it with the same UI contract.
