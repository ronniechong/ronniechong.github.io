import { http, HttpResponse } from 'msw';
import { expect, test } from './fixtures';
import type { Page } from '@playwright/test';

async function runStats(page: Page): Promise<void> {
  await page.locator('.xterm-helper-textarea').focus();
  await page.keyboard.type('stats');
  await page.keyboard.press('Enter');
}

test.describe('stats command (MSW-mocked /data/live.json)', () => {
  test('renders the live data served by the shared MSW handlers', async ({
    page,
  }) => {
    await page.goto('/');
    await runStats(page);

    await expect(page.locator('.xterm-rows')).toContainText('Live stats as of');
    await expect(page.locator('.xterm-rows')).toContainText('Train Tracker');
    await expect(page.locator('.xterm-rows')).toContainText('42 commits');
    await expect(page.locator('.xterm-rows')).toContainText('3 open issues');
    await expect(page.locator('.xterm-rows')).toContainText(
      'ronniechong/train-tracker',
    );
  });

  test('falls back gracefully when the live data endpoint fails', async ({
    page,
    network,
  }) => {
    network.use(
      http.get('/data/live.json', () => HttpResponse.json({}, { status: 500 })),
    );

    await page.goto('/');
    await runStats(page);

    await expect(page.locator('.xterm-rows')).toContainText(
      "stats: live data isn't available right now",
    );
  });
});
