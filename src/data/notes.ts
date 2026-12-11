// Engineering notes: extra knowledge for the AI agent only (not rendered as pages).
// Approved from portfolio/knowleadge/KNOWLEDGE_DRAFT.md v2 on 2026-12-11. Internal product, service,
// client and colleague names are deliberately left out; keep it that way.
// `jump` is the page section a citation links to.

export type Note = { id: string; label: string; jump: string; text: string };

export const notes: Note[] = [
  {
    id: 'n-ingestion', label: 'Notes · Durable bulk document ingestion', jump: 'r-document-intelligence-platform',
    text: `Shipped at Genworx (2026). He diagnosed why bulk uploads to the document platform failed in production and fixed it. Four root causes: (1) some extraction agents called Gemini through the shared Developer API instead of Vertex AI, although the config said Vertex AI, so under load the shared quota ran out and calls failed with 503 errors; (2) LLM calls had a single 120-second timeout and no retry, so one slow response failed a document permanently; (3) extraction ran as in-memory background tasks, so a pod restart left documents stuck in "processing"; (4) the ingestion service had no global concurrency limit, so scaling out the caller could run too many large files at once and crash it out of memory.
The fix: every agent moved to Vertex AI; transient LLM errors are retried with backoff while permanent ones (auth errors, safety blocks) are not; a durable job queue on Redis with ARQ workers lets jobs survive restarts and sends failed jobs to a dead-letter state; and a global cap limits how many files are processed at once.
He has built job queues on Redis with both Celery and ARQ. For this fully async Python codebase he chose ARQ, because its workers are plain async functions, while Celery's synchronous workers would have needed wrappers that break async database sessions.`,
  },
  {
    id: 'n-decoupling', label: 'Notes · Separating two services’ data', jump: 'r-gateway-integration-layer',
    text: `Shipped at Genworx. He led the strategy and migration to decouple an accounts-payable product from the shared document platform. The product now owns its own invoice, purchase-order, vendor and customer data instead of fetching it at runtime over gRPC. Changes from QuickBooks Online and Zoho Books arrive as asynchronous events, and the document platform keeps only shared services (document parsing and contract chat/RAG). The migration covered 15 APIs.`,
  },
  {
    id: 'n-agentic-qa', label: 'Notes · Agentic QA testing (demo)', jump: 'r-test-automation-framework',
    text: `A demo he built and presented at Genworx (2026), not a production system. A team member types a request in Discord; an agent orchestration platform (OpenClaw) runs Claude with Playwright through MCP to test the app in a real browser and reports back with evidence. Test behaviour is defined in a SKILL.md file instead of code, it runs locally with a queue of up to 5 runs, retries and full logs. No measured results are published for it.`,
  },
  {
    id: 'n-playwright-agents', label: 'Notes · Playwright Agents for test generation', jump: 'r-test-automation-framework',
    text: `In use at Genworx. He wrote the team guide for Playwright's agents: a planner explores the app and writes a test plan, a generator turns the plan into Playwright tests, and a healer runs failing tests, finds the cause and repairs them. A shared seed file and saved login sessions for admin and normal users give every test the same starting point, and locators follow a fixed priority (role and label first) so tests stay stable.`,
  },
  {
    id: 'n-test-framework', label: 'Notes · Test Automation Framework detail', jump: 'r-test-automation-framework',
    text: `Shipped at Genworx. On the first product the framework covers unit and integration tests for frontend and backend, API tests, Playwright end-to-end tests, reusable authentication and role-based access (RBAC) test flows, GitHub Actions runs with code coverage, and security scanning with Gitleaks and OSV-Scanner. He then designed and rolled out a hybrid model for every product: a shared core (Playwright setup, auth and RBAC helpers, reporting, CI templates, standards) while each product team owns its business tests.`,
  },
  {
    id: 'n-realtime', label: 'Notes · Real-time updates with SSE and Redis', jump: 'stack',
    text: `Shipped at Genworx (client portal, 2026). He built a shared real-time channel: one Server-Sent Events (SSE) connection per open browser tab, fed by Redis Pub/Sub, carrying small "something changed" signals while all data stays in Postgres. It replaced 3-second polling for sync progress, live nudges and shared dashboards, and lets an admin sign a user out of every open tab at once. He chose SSE over WebSockets because all updates go one way, server to browser, and SSE works over plain HTTP with existing cookies.`,
  },
  {
    id: 'n-permit-nav', label: 'Notes · Permission-driven navigation', jump: 'r-gateway-integration-layer',
    text: `Shipped at Genworx (2025). He built Angular navigation driven entirely by permissions in Permit.io: the backend returns each user's menu tree, route guards block pages the user can't access, and an SSE stream refreshes the menus instantly when permissions change, with no page reload.`,
  },
  {
    id: 'n-ar-aging', label: 'Notes · Accounts-receivable aging', jump: 'work',
    text: `Shipped at Genworx (2026). He designed and built classification of unpaid invoices into aging buckets (1–30, 31–60, 61–90 and 90+ days overdue) to support collections. Dates are normalized to UTC, a missing due date is derived from payment terms, only open or partially paid invoices are aged, and results feed collection flags and customer risk segments.`,
  },
  {
    id: 'n-url-processor', label: 'Notes · URL Processor proof of concept', jump: 'work',
    text: `Shipped at Genworx (2025). A proof of concept with an Angular frontend and a FastAPI backend: given a URL, it fetches the page and saves linked PDFs to Google Cloud Storage, or converts the page text to a Word document when there are no PDFs. Status updates stream live over SSE.`,
  },
  {
    id: 'n-code-auditor', label: 'Notes · MCP Code Auditor (personal project)', jump: 'stack',
    text: `A personal project he built for his own use; the code is not public. An MCP server that audits Python codebases from any MCP client (Claude Desktop, Cursor, Gemini CLI, Windsurf), in three modes: static (pylint, bandit, flake8, mypy, radon), LLM (Gemini or Claude), and hybrid, where the LLM checks the static findings. It checks code against rules written in Markdown, grades it A to F on security, quality and architecture, proposes fixes with a dry run, and runs in Docker.`,
  },
  {
    id: 'n-image-gate', label: 'Notes · Image quality gate before AI calls', jump: 'r-document-intelligence-platform',
    text: `Shipped at Genworx. In an image pipeline every image must pass checks before any OCR or LLM call: resolution, blur (Laplacian variance), lighting and file integrity. Failures are rejected with a clear message and logged, which protects accuracy and cost. Later steps redact faces, number plates and signatures, and each result carries a confidence level (high, medium or low).`,
  },
  {
    id: 'n-code-quality', label: 'Notes · Code quality work', jump: 'stack',
    text: `At Genworx he fixes SonarQube issues, analyses dead code, and reviews agent code for naming and logic problems.`,
  },
];
