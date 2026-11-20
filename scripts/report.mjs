// Turns Playwright's (and Vitest's) JSON results into src/data/test-report.json, which the footer renders.
import { readFileSync, writeFileSync } from 'node:fs';
const res = JSON.parse(readFileSync('reports/e2e.json', 'utf8'));
const tags = {}; let total = 0, passed = 0;
const walk = (suite) => {
  for (const s of suite.suites ?? []) walk(s);
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests ?? []) {
      total++;
      const ok = t.status === 'expected' || t.status === 'flaky';
      if (ok) passed++;
      for (const tag of spec.title.match(/@[\w-]+/g) ?? []) tags[tag] = (tags[tag] ?? 0) + 1;
    }
  }
};
for (const s of res.suites) walk(s);
try {
  const unit = JSON.parse(readFileSync('reports/unit.json', 'utf8'));
  total += unit.numTotalTests; passed += unit.numPassedTests;
  tags['@unit'] = unit.numTotalTests;
} catch { /* unit results not present */ }
writeFileSync('src/data/test-report.json', JSON.stringify({ total, passed, tags }, null, 2) + '\n');
console.log(`test report: ${passed}/${total}`, tags);
