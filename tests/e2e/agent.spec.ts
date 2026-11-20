import { test, expect } from '@playwright/test';

test.describe('portfolio agent', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#agent');
  });

  test('answers with a tool call, sources and a citation @agent', async ({ page }) => {
    await page.getByRole('button', { name: 'What did he build with LangGraph?' }).click();
    const chat = page.locator('#cb');
    await expect(chat.locator('.tool-h')).toContainText('search_portfolio');
    await expect(chat.locator('.src')).toHaveCount(2);
    await expect(chat.locator('.am')).toContainText('LangGraph');
    await expect(chat.locator('.meta')).toContainText('grounded');
  });

  test('engineer mode gives the deeper answer @agent', async ({ page }) => {
    await page.getByRole('button', { name: 'engineer' }).click();
    await page.getByRole('button', { name: 'What did he build with LangGraph?' }).click();
    await expect(page.locator('#cb .am')).toContainText('Azure AI Document Intelligence');
  });

  test('a citation jumps to its case study @agent', async ({ page }) => {
    await page.getByRole('button', { name: 'How did he lead the test framework?' }).click();
    await page.locator('#cb .src').first().click();
    await expect(page.locator('#r-test-automation-framework')).toBeInViewport();
  });

  test('refuses to guess and offers an email @agent', async ({ page }) => {
    await page.getByLabel('Ask a question').fill("What's his favourite food?");
    await page.getByLabel('Send').click();
    await expect(page.locator('#cb .am')).toContainText("won't guess");
    await expect(page.locator('#cb a[href^="mailto:"]')).toBeVisible();
  });

  test('hands over the resume @agent', async ({ page }) => {
    await page.getByRole('button', { name: 'Send me his resume' }).click();
    await expect(page.locator('#cb a[download]')).toHaveAttribute('href', '/Gogularamanaa_S_Resume.pdf');
  });

  test('answers who he is from free text @agent', async ({ page }) => {
    await page.getByLabel('Ask a question').fill('whats his name ?');
    await page.getByLabel('Send').click();
    await expect(page.locator('#cb .am')).toContainText('Gogularamanaa S');
    await expect(page.locator('#cb .meta')).toContainText('grounded');
  });

  test('contact answer shows a copyable email @agent', async ({ page, context, browserName }) => {
    if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.getByLabel('Ask a question').fill('How can I contact him?');
    await page.getByLabel('Send').click();
    await expect(page.locator('#cb a[href^="mailto:gogularamanaa@gmail.com"]')).toBeVisible();
    await page.locator('#cb .copy').click();
    await expect(page.locator('#cb .copy')).toHaveText(/Copied|Select/);
  });
});
