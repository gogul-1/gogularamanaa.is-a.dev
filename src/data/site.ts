// Single source of truth for the site's content.
// Every fact here comes from the approved portfolio/CONTENT_DRAFT.md. Do not add claims that aren't there.

export const profile = {
  name: 'Gogularamanaa S',
  role: 'Software Engineer',
  focus: 'Agentic AI in production',
  lede: 'I design and build AI agents that run in production: document understanding, retrieval and the backend services around them. I also lead the test automation that keeps them dependable.',
  availability: 'open to roles · India & Gulf',
  location: 'Chennai · Genworx',
  domain: 'gogularamanaa.is-a.dev',
  links: {
    github: 'https://github.com/gogul-1',
    linkedin: 'https://www.linkedin.com/in/gogularamanaa',
    email: 'mailto:gogularamanaa@gmail.com',
    resume: '/Gogularamanaa_S_Resume.pdf',
  },
  cert: { title: 'Google Cloud Certified', name: 'Professional Cloud Developer', valid: 'valid to 2028' },
};

export const now = [
  { k: 'building', v: 'Agentic document-intelligence platform: LangGraph agents, RAG on pgvector, Gemini & Claude' },
  { k: 'leading', v: 'Org-wide test automation framework across Genworx teams' },
  { k: 'shipping', v: 'Production services on Google Cloud: FastAPI, gRPC, Cloud Run' },
];

export const strip: [string, string][] = [
  ['claude', 'Claude'], ['googlegemini', 'Gemini'], ['googlecloud', 'Google Cloud'], ['langchain', 'LangGraph'],
  ['python', 'Python'], ['fastapi', 'FastAPI'], ['postgresql', 'PostgreSQL'], ['playwright', 'Playwright'],
  ['pytest', 'pytest'], ['vitest', 'Vitest'], ['azure', 'Azure AI'], ['grpc', 'gRPC'], ['angular', 'Angular'],
  ['react', 'React Native'], ['githubactions', 'GitHub Actions'],
];

export const about = {
  title: ['Agents, and the engineering ', 'around', ' them'],
  text: "I'm a software engineer at Genworx, where I build <b>agentic AI systems</b> that run in production: LLM agents and retrieval that turn contracts and invoices into structured data. I also <b>led a team of two</b> that built Genworx's org-wide test automation framework. <span class=\"m\">An AI system is only as useful as it is dependable, so I work on both.</span>",
  halves: [
    { kind: 'a', icon: 'claude', title: 'AI engineering', sub: 'agents · retrieval · LLMs',
      items: [['langchain', 'LangGraph agents'], ['postgresql', 'RAG on pgvector'], ['googlegemini', 'Gemini & Claude'], ['azure', 'Document AI']],
      big: '3', bigLabel: 'agents in production' },
    { kind: 'b', icon: 'playwright', title: 'Automation', sub: 'tests · CI · standards',
      items: [['playwright', 'Playwright E2E'], ['pytest', 'pytest'], ['vitest', 'Vitest'], ['', 'Led a team of 3']],
      big: '15+', bigLabel: 'modules automated' },
  ],
};

export type CaseStudy = {
  slug: string;
  run: string;
  org: string;
  tag: string;
  kind: 'a' | 'b' | 'c';
  title: string;
  summary: string;
  visual: 'docs' | 'tests' | 'gateway' | 'ledger';
  tiles: [string, string][];
  logos: [string, string][];
  private?: string;
  role: string;
  stack: string;
  /** Empty until supplied by the owner; the section is hidden when empty. */
  problem: string;
  built: string[];
  architecture: string;
  why?: string;
  /** Lessons in the owner's own words. Empty until supplied; the section is hidden when empty. */
  lessons: string[];
};

export const work: CaseStudy[] = [
  {
    slug: 'document-intelligence-platform', run: '01', org: 'genworx', tag: '✻ AI', kind: 'a',
    title: 'Document Intelligence Platform',
    summary: 'A headless platform that reads contracts, invoices and almost any business document, and returns structured data.',
    visual: 'docs',
    tiles: [['10', 'docs per batch, in parallel'], ['3', 'specialist agents'], ['2', 'LLM providers']],
    logos: [['langchain', 'LangGraph'], ['postgresql', 'pgvector'], ['googlecloud', 'Vertex AI'], ['googlegemini', 'Gemini'], ['claude', 'Claude'], ['azure', 'Azure Doc Intelligence']],
    role: 'Genworx · SDE-1',
    stack: 'Python, LangGraph, PostgreSQL/pgvector, Gemini & Claude on Vertex AI, Azure AI Document Intelligence',
    problem: 'Businesses receive contracts, invoices and many other document types. They need the data inside them, not the PDFs.',
    built: [
      'Parsing with Azure AI Document Intelligence; extraction with Gemini and Claude on Vertex AI.',
      'Summarization, table-processing and image-processing agents orchestrated with LangGraph.',
      'Retrieval-augmented inference over PostgreSQL/pgvector.',
      'Parallel, worker-based batch processing: 10 documents per batch, concurrently, with failed steps retried on their own.',
    ],
    architecture: 'Upload → Parse → Agent graph (summary / tables / images) → RAG over pgvector → Structured output',
    lessons: [],
  },
  {
    slug: 'test-automation-framework', run: '02', org: 'genworx', tag: '✓ AUTOMATION', kind: 'b',
    title: 'Org-wide Test Automation Framework',
    summary: 'I led two engineers to build the framework every Genworx team now uses, with shared Playwright libraries and tagging standards.',
    visual: 'tests',
    tiles: [['15+', 'modules automated'], ['2', 'projects covered'], ['3', 'engineers, I led']],
    logos: [['playwright', 'Playwright'], ['pytest', 'pytest'], ['vitest', 'Vitest'], ['python', 'Python']],
    role: 'Genworx · led a team of 2 engineers',
    stack: 'Vitest, pytest, Playwright',
    problem: '', // TODO(owner): one line on the problem, in your words
    built: [
      'Built the testing framework now used across Genworx: unit (Vitest, pytest) and end-to-end (Playwright).',
      'Shared Playwright libraries and tag-enforcement standards.',
      'Automated E2E testing across 2 projects, covering 15+ modules.',
    ],
    architecture: 'Shared libraries + tag rules → Vitest / pytest / Playwright → CI → Reports',
    lessons: [],
  },
  {
    slug: 'gateway-integration-layer', run: '03', org: 'genworx', tag: '◇ BACKEND', kind: 'c',
    title: 'Gateway & Integration Layer',
    summary: 'A backend-for-frontend that routes every request over gRPC to the right microservice, with authorization in one place.',
    visual: 'gateway',
    tiles: [['4', 'services routed over gRPC'], ['2', 'accounting integrations'], ['1', 'place for authz']],
    logos: [['python', 'Python'], ['grpc', 'gRPC'], ['fastapi', 'REST APIs'], ['quickbooks', 'QuickBooks Online'], ['zoho', 'Zoho Books']],
    role: 'Genworx',
    stack: 'Python, gRPC, REST, Permit.io',
    problem: '', // TODO(owner): one line on the problem, in your words
    built: [
      'Built the connector layer in a backend-for-frontend (BFF) that routes requests over gRPC to downstream microservices (auth, connectors, document platform, invoice automation).',
      'Implemented authorization with Permit.io in the auth service.',
      'Contributed the QuickBooks Online & Zoho Books integrations to the connector service.',
    ],
    architecture: 'Frontend → BFF → gRPC → {Auth, Connectors, Document Platform, Invoice Automation} → QuickBooks Online / Zoho Books',
    lessons: [],
  },
  {
    slug: 'lending-ledger-app', run: '04', org: 'freelance', tag: '◇ CLIENT', kind: 'b',
    title: 'Lending Ledger App',
    summary: 'An Android app for a lending business that records money lent to each customer and tracks interest owed.',
    visual: 'ledger',
    tiles: [['100+', 'customers managed'], ['2', 'weeks to ship'], ['1', 'engineer, end to end']],
    logos: [['react', 'React Native'], ['android', 'Android'], ['fastapi', 'FastAPI'], ['postgresql', 'PostgreSQL'], ['googlecloud', 'Google Cloud']],
    private: 'Built for a private client. Code and app are not public; screens use dummy data.',
    role: 'Freelance · Sep 2026',
    stack: 'React Native (Android), FastAPI, PostgreSQL, Google Cloud',
    problem: '', // TODO(owner): one line on the problem, in your words
    built: [
      'A single-tenant mobile app that records money lent to each customer and tracks interest owed.',
      'Manages 100+ customers.',
      'Designed, built and deployed end to end on Google Cloud, delivered in two weeks.',
    ],
    architecture: 'Android app → FastAPI on Cloud Run → PostgreSQL',
    lessons: [],
  },
];

export const alsoBuilt = [
  { title: 'Invoice Automation for AP/AR', org: 'Genworx', text: 'Real-time invoice processing on top of the document platform; 500 invoices in a single run for one client.' },
  { title: 'RFID door lock', org: 'College project', text: 'Arduino Uno and Embedded C; card and tag authentication.' },
];

type Tool = [icon: string, name: string, usedFor: string, star?: boolean];
export const stack: { kind: 'a' | 'b' | 'c'; mark: string; title: string; tools: Tool[] }[] = [
  { kind: 'a', mark: '✻', title: 'ai engineering', tools: [
    ['langchain', 'LangGraph', 'Agent orchestration in the document platform'], ['langchain', 'LangChain', 'LLM tooling'],
    ['postgresql', 'pgvector', 'RAG retrieval store'], ['googlegemini', 'Gemini', 'Extraction on Vertex AI'],
    ['claude', 'Claude', 'Extraction on Vertex AI'], ['googlecloud', 'Vertex AI', 'Hosting Gemini & Claude'],
    ['azure', 'Azure Doc Intel.', 'Document parsing'], ['', 'RAG', 'Grounded inference'] ] },
  { kind: 'b', mark: '✓', title: 'automation & testing', tools: [
    ['playwright', 'Playwright', 'E2E across 15+ modules'], ['pytest', 'pytest', 'Backend unit tests'],
    ['vitest', 'Vitest', 'Frontend unit tests'], ['', 'E2E', 'Org-wide framework'],
    ['', 'Tagging', 'Tag-enforcement standards'], ['', 'Shared libs', 'Reusable Playwright libraries'] ] },
  { kind: 'b', mark: '✓', title: 'production practices', tools: [
    ['', 'Batch workers', '10 documents per batch, in parallel'], ['', 'Retries', 'Failed steps re-run on their own'],
    ['', 'AuthZ', 'Permit.io in the auth service'], ['grpc', 'gRPC contracts', 'Typed service boundaries'],
    ['playwright', 'E2E gating', 'Tests before release'], ['googlecloud', 'Cloud Run', 'Containerised deployments'] ] },
  { kind: 'c', mark: '◇', title: 'backend', tools: [
    ['python', 'Python', 'Main language'], ['fastapi', 'FastAPI', 'Services & REST APIs'], ['grpc', 'gRPC', 'BFF to microservices'],
    ['', 'Permit.io', 'Authorization in the auth service'], ['', 'Microservices', 'Auth, connectors, docs, invoices'],
    ['nodedotjs', 'Node.js', 'MEAN-stack apps'], ['express', 'Express.js', 'MEAN-stack APIs'], ['', 'REST', 'APIs'] ] },
  { kind: 'c', mark: '◇', title: 'cloud & data', tools: [
    ['googlecloud', 'Google Cloud', 'Certified Professional Cloud Developer'], ['googlecloud', 'Cloud Run', 'Container deployments'],
    ['postgresql', 'PostgreSQL', 'Primary database'], ['mongodb', 'MongoDB', 'MEAN-stack apps'],
    ['mysql', 'MySQL', 'Relational data'], ['googlecloud', 'IAM', 'Access control on GCP'] ] },
  { kind: 'c', mark: '◇', title: 'frontend · mobile · integrations', tools: [
    ['angular', 'Angular', 'Full-stack apps at Genworx'], ['react', 'React', 'Web UIs'], ['react', 'React Native', 'Lending Ledger App'],
    ['quickbooks', 'QuickBooks Online', 'Connector integration'], ['zoho', 'Zoho Books', 'Connector integration'] ] },
];

export const principles = {
  intro: "A demo answers one question well. A production system has to answer the next ten thousand reliably. These are the habits I bring to that work, each one from something I've shipped.",
  items: [
    { t: 'Ground every answer', d: 'Agents answer from retrieved data, not from memory. Retrieval runs over pgvector, and outputs are structured so the next system can check them.', e: 'Document Intelligence Platform', href: '/work/document-intelligence-platform' },
    { t: 'Test before trust', d: "Unit and end-to-end tests are part of the system, not an afterthought. Shared libraries and tag rules keep every team's tests consistent.", e: 'Test Automation Framework', href: '/work/test-automation-framework' },
    { t: 'Design for load and failure', d: "Work runs in parallel batches with workers, so one slow document doesn't hold up the rest, and a failed step can be retried on its own.", e: '10 documents per batch', href: '/work/document-intelligence-platform' },
    { t: 'Clear boundaries', d: 'One gateway, typed gRPC contracts between services, and authorization in a single place, so each service can change without breaking the others.', e: 'Gateway & Integration Layer', href: '/work/gateway-integration-layer' },
    { t: 'Own it end to end', d: "From the data model to deployment on Google Cloud, I'd rather understand the whole path than hand off a piece of it.", e: 'Lending Ledger App, shipped solo', href: '/work/lending-ledger-app' },
  ],
  quote: 'The interesting part of AI engineering starts after the demo works.',
};

/** Hero graph: each loop asks a different question. */
export const scenarios = [
  { q: 'who is this engineer?', retry: true, fail: 'missing: "led a team"', fix: { added: 'led a team of 2' },
    mid: { roles: ['Software Engineer', 'Agentic AI', 'Test Automation'], sources: 3 },
    out: { name: 'Gogularamanaa S', roles: ['Software Engineer', 'Agentic AI', 'Test Automation'] }, label: 'Gogularamanaa S' },
  { q: 'can he ship GenAI to production?', retry: false,
    mid: { agents: ['summary', 'tables', 'images'], store: 'pgvector' },
    out: { answer: 'yes', proof: 'document platform', batch: 10 }, label: '✓ ships GenAI' },
  { q: 'can he lead automation?', retry: true, fail: 'missing: "15+ modules"', fix: { added: '15+ modules, 2 projects' },
    mid: { frameworks: ['Playwright', 'pytest', 'Vitest'], team: 3 },
    out: { answer: 'yes', led: 'org-wide framework', modules: '15+' }, label: '✓ leads automation' },
  { q: 'is he open to Gulf roles?', retry: false,
    mid: { based: 'Tamil Nadu', open: ['India', 'Gulf'] },
    out: { answer: 'yes', regions: ['India', 'Gulf'], contact: 'email' }, label: '✓ open: India & Gulf' },
];

export const graphInfo: Record<string, [string, string, string[]]> = {
  input: ['input', 'A question, a document or a job description.', []],
  parse: ['parse', 'Azure AI Document Intelligence turns PDFs into text, tables and layout.', ['azure']],
  agents: ['agents ×3', 'LangGraph agents for summaries, tables and images, on Gemini and Claude.', ['langchain', 'googlegemini', 'claude']],
  retrieve: ['retrieve', 'RAG over PostgreSQL/pgvector, so answers are grounded.', ['postgresql']],
  tests: ['tests', 'Playwright, pytest and Vitest: the framework I led. Fails trigger a retry.', ['playwright', 'pytest', 'vitest']],
  output: ['output', "Structured, tested output, deployed on Google Cloud. Here, that's me.", ['googlecloud']],
};

/**
 * Portfolio agent knowledge base (scripted until the RAG backend ships).
 * Every answer must be grounded in the content above; `src` points at the section it came from.
 */
export const agentKB = {
  who: { q: "Who is he?", tool: 'search_portfolio', args: '{"query": "about"}',
    src: [['About', 'about'], ['Now', 'top']],
    r: "He's Gogularamanaa S, a software engineer at Genworx who builds agentic AI systems that run in production. He also led the team that built Genworx's org-wide test automation framework.<sup data-s=\"0\">[1]</sup>",
    e: "Gogularamanaa S, software engineer at Genworx. He builds agentic AI for production: LangGraph agents and RAG on pgvector with Gemini and Claude, served by FastAPI and gRPC services on Google Cloud.<sup data-s=\"1\">[2]</sup> He also led two engineers to build Genworx's org-wide test automation framework.<sup data-s=\"0\">[1]</sup>" },
  contact: { q: 'How can I contact him?', tool: 'search_portfolio', args: '{"query": "contact"}',
    src: [['Contact links', 'top']],
    r: 'Email is the quickest: gogularamanaa@gmail.com. He is also on LinkedIn and GitHub; the links are at the top of the page.<sup data-s="0">[1]</sup>',
    e: 'Email is the quickest: gogularamanaa@gmail.com. He is also on LinkedIn and GitHub; the links are at the top of the page.<sup data-s="0">[1]</sup>' },
  cert: { q: 'Is he certified?', tool: 'search_portfolio', args: '{"query": "certification"}',
    src: [['Certification', 'top']],
    r: "Yes. He's a Google Cloud Certified Professional Cloud Developer, valid to 2028.<sup data-s=\"0\">[1]</sup>",
    e: "Yes. He's a Google Cloud Certified Professional Cloud Developer, valid to 2028, and ships his production services on Cloud Run.<sup data-s=\"0\">[1]</sup>" },
  stack: { q: 'What is his tech stack?', tool: 'search_portfolio', args: '{"query": "stack"}',
    src: [['Stack', 'stack']],
    r: 'Mainly Python. For AI: LangGraph, RAG on pgvector, Gemini and Claude on Vertex AI. For testing: Playwright, pytest and Vitest. For services: FastAPI and gRPC on Google Cloud.<sup data-s="0">[1]</sup>',
    e: 'AI: LangGraph, LangChain, RAG on pgvector, Gemini and Claude on Vertex AI, Azure AI Document Intelligence. Testing: Playwright, pytest, Vitest. Backend: Python, FastAPI, gRPC, REST, Permit.io, Node.js. Frontend and mobile: Angular, React, React Native. Data: PostgreSQL, MongoDB, MySQL, all on Google Cloud.<sup data-s="0">[1]</sup>' },
  work: { q: 'What has he worked on?', tool: 'search_portfolio', args: '{"query": "projects"}',
    src: [['Work', 'work']],
    r: 'Four case studies: a Document Intelligence Platform, an org-wide Test Automation Framework and a Gateway & Integration Layer at Genworx, plus a Lending Ledger App for a private client.<sup data-s="0">[1]</sup>',
    e: 'At Genworx: a Document Intelligence Platform (LangGraph agents, 10 documents per batch), the org-wide Test Automation Framework (15+ modules across 2 projects) and a Gateway & Integration Layer (gRPC, Permit.io, QuickBooks Online & Zoho Books). Freelance: a Lending Ledger App for 100+ customers, delivered end to end in two weeks.<sup data-s="0">[1]</sup>' },
  lg: { q: 'What did he build with LangGraph?', tool: 'search_portfolio', args: '{"query": "LangGraph"}',
    src: [['Document Intelligence Platform', 'r-document-intelligence-platform'], ['Stack · AI engineering', 'stack']],
    r: 'At Genworx he built a document-intelligence platform where LangGraph orchestrates three agents (summaries, tables and images) on top of RAG over pgvector.<sup data-s="0">[1]</sup>',
    e: 'At Genworx he orchestrated summarization, table-processing and image-processing agents with LangGraph. Parsing runs on Azure AI Document Intelligence, extraction on Gemini and Claude via Vertex AI, and inference uses RAG over PostgreSQL/pgvector.<sup data-s="0">[1]</sup> Batches of 10 documents are processed in parallel by workers.<sup data-s="0">[1]</sup> His LangGraph and LangChain experience is listed under AI engineering.<sup data-s="1">[2]</sup>' },
  tf: { q: 'How did he lead the test framework?', tool: 'search_portfolio', args: '{"query": "test framework lead"}',
    src: [['Org-wide Test Automation Framework', 'r-test-automation-framework']],
    r: "He led a team of two engineers that built Genworx's org-wide test framework (Vitest, pytest and Playwright), now used across the company.<sup data-s=\"0\">[1]</sup>",
    e: 'He led two engineers to build the org-wide framework: unit tests in Vitest and pytest, end-to-end tests in Playwright, plus shared Playwright libraries and tag-enforcement standards so every team writes tests the same way. It automates E2E testing across 2 projects and 15+ modules.<sup data-s="0">[1]</sup>' },
  gulf: { q: 'Is he open to Gulf roles?', tool: 'search_portfolio', args: '{"query": "location availability"}',
    src: [['About', 'about']],
    r: "Yes. He's based in Tamil Nadu and open to roles in India and the Gulf.<sup data-s=\"0\">[1]</sup>",
    e: "Yes. He's based in Tamil Nadu and open to on-site, hybrid or remote roles in India and the Gulf.<sup data-s=\"0\">[1]</sup> I can draft an email to him if you'd like to talk." },
};
