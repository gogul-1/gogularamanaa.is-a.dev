import { test, expect } from '@playwright/test';

const slugs = ['document-intelligence-platform', 'test-automation-framework', 'gateway-integration-layer', 'lending-ledger-app'];

for (const slug of slugs) {
  test(`case study ${slug} renders @smoke`, async ({ page }) => {
    await page.goto(`/work/${slug}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'What I built' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Architecture' })).toBeVisible();
    await expect(page.locator('.cs-next a')).toHaveAttribute('href', /\/work\//);
  });
}

test('unknown pages show the 404 test failure @smoke', async ({ page }) => {
  const res = await page.goto('/does-not-exist');
  expect(res?.status()).toBe(404);
  await expect(page.getByText('expected page to exist')).toBeVisible();
});
