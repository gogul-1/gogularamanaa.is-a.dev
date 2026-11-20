import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('home', () => {
  test('renders the positioning and key links @smoke', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gogularamanaa S');
    await expect(page.getByText('Agentic AI in production')).toBeVisible();
    await expect(page.locator('a[href="/Gogularamanaa_S_Resume.pdf"]').first()).toBeVisible();
    for (const id of ['about', 'work', 'stack', 'agent', 'how']) await expect(page.locator(`#${id}`)).toHaveCount(1);
  });

  test('shows four case studies, each linking to its page @smoke', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('#work article.run');
    await expect(cards).toHaveCount(4);
    for (const href of await cards.locator('a:has-text("case study")').evaluateAll((as) => as.map((a) => a.getAttribute('href')))) {
      const res = await page.request.get(href!);
      expect(res.status(), href!).toBe(200);
    }
  });

  test('has no horizontal scroll @mobile', async ({ page }) => {
    await page.goto('/');
    const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(sw).toBeLessThanOrEqual(cw);
  });

  test('client work never shows real data @smoke', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#r-lending-ledger-app .wm')).toHaveText('DUMMY DATA');
  });

  test('has no serious accessibility violations @a11y', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).disableRules(['color-contrast']).analyze();
    const serious = r.violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? ''));
    expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });

  test('theme toggle persists @smoke', async ({ page }) => {
    await page.goto('/');
    const before = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await page.locator('#theme').click();
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe(before);
    await page.reload();
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe(before);
  });
});

test.describe('hero graph', () => {
  test('runs, passes and loops to the next question @graph', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#lgstat')).toContainText('passed', { timeout: 15_000 });
    await expect(page.locator('#runid')).toHaveText('run #0001');
    await page.mouse.move(0, 0);
    await expect(page.locator('#runid')).toHaveText('run #0002', { timeout: 15_000 });
  });

  test('pause holds the loop @graph', async ({ page }) => {
    await page.goto('/');
    await page.locator('#replay').click();
    await expect(page.locator('#replay')).toHaveText('▶ play');
    await expect(page.locator('#lgstat')).toContainText('paused', { timeout: 15_000 });
    await page.mouse.move(0, 0);
    await page.waitForTimeout(5000);
    await expect(page.locator('#runid')).toHaveText('run #0001');
  });

  test('clicking a node explains it @graph', async ({ page }) => {
    await page.goto('/');
    await page.locator('.nd[data-id="tests"]').click();
    await expect(page.locator('#lgf')).toContainText('the framework I led');
  });

  test('reduced motion shows the finished graph without looping @a11y', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('#otxt')).toHaveText('Gogularamanaa S');
    await expect(page.locator('#replay')).toBeHidden();
  });
});

test.describe('command palette', () => {
  test('opens with the keyboard and runs a command @smoke', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('ControlOrMeta+k');
    await expect(page.locator('#palbg')).toHaveClass(/show/);
    await page.locator('#palin').fill('stack');
    await page.keyboard.press('Enter');
    await expect(page.locator('#palbg')).not.toHaveClass(/show/);
    await expect(page.locator('#stack')).toBeInViewport();
  });
});
